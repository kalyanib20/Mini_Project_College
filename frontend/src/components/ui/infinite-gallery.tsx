"use client";

import { useEffect, useRef, useState } from "react";

/* ---- gl.ts ---- */

export type GL = WebGL2RenderingContext;

export type Program = {
  program: WebGLProgram;
  u: (name: string) => WebGLUniformLocation | null;
};

export type Photo = { tex: WebGLTexture; w: number; h: number; ready: boolean; img: HTMLImageElement };

export function getGL(canvas: HTMLCanvasElement): GL | null {
  return canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function compile(gl: GL, vertex: string, fragment: string): Program {
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.error(gl.getShaderInfoLog(s));
    }
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    console.error(gl.getProgramInfoLog(program));
  }
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    u: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
      return cache.get(name)!;
    },
  };
}

export function planeVertices(columns = 1, rows = columns) {
  const out: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const [x0, y0, x1, y1] = [x / columns, y / rows, (x + 1) / columns, (y + 1) / rows];
      out.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  return new Float32Array(out);
}

export function loadPhoto(gl: GL, src: string, onReady: () => void): Photo {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const photo: Photo = { tex, w: 1, h: 1, ready: false, img: new Image() };
  photo.img.crossOrigin = "anonymous";
  photo.img.decoding = "async";
  photo.img.onload = async () => {
    await photo.img.decode().catch(() => {});
    if (gl.isContextLost() || !photo.img.onload) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo.img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    Object.assign(photo, { w: photo.img.naturalWidth, h: photo.img.naturalHeight, ready: true });
    onReady();
  };
  photo.img.src = src;
  return photo;
}

export function disposePhoto(gl: GL, photo: Photo) {
  photo.img.onload = null;
  gl.deleteTexture(photo.tex);
}

export function fitCanvas(canvas: HTMLCanvasElement, maxDpr = 2) {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w;
  canvas.height = h;
  return true;
}

export function frameLoop(el: Element, frame: (dt: number, now: number) => boolean) {
  let raf = 0;
  let last = 0;
  let onScreen = true;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    raf = frame(dt, now) && onScreen && !document.hidden ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  const wake = () => {
    if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    wake();
  });
  io.observe(el);
  document.addEventListener("visibilitychange", wake);
  return {
    wake,
    stop: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
    },
  };
}

export function watchContext(canvas: HTMLCanvasElement, onRestore: () => void) {
  const lost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", onRestore);
  return () => {
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", onRestore);
  };
}

export const coverGLSL = `
vec2 cover(vec2 uv, vec2 box, vec2 img) {
  float rb = box.x / box.y;
  float ri = img.x / img.y;
  vec2 s = rb > ri ? vec2(1.0, ri / rb) : vec2(rb / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}`;

export const noiseGLSL = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.03 + 7.1) * 0.3 + noise(p * 4.1 + 3.7) * 0.2; }`;

/* ---- infinite-gallery ---- */

export type GalleryItem = { src: string; alt: string; title?: string; caption?: string; href?: string; brandSlug?: string };

export type InfiniteGalleryProps = {
  items: GalleryItem[];
  tile?: number;
  gap?: number;
  bend?: number;
  radius?: number;
  className?: string;
  actionLabel?: string;
  onItemAction?: (item: GalleryItem, index: number) => void;
};

const MAX = 32;
const LAYER = { w: 640, h: 800 };
const SEGMENTS = 16;

const gridVertex = `#version 300 es
in vec2 aPos;
in vec2 aCenter;
in float aLayer;
uniform vec2 uView;
uniform vec2 uTile;
uniform float uScale;
uniform float uBend;
uniform vec2 uHover;
uniform float uHoverMix;
uniform vec2 uHidden;
out vec2 vUv;
out vec2 vLocal;
flat out float vLayer;
flat out float vHover;
flat out float vHidden;
void main() {
  vec2 local = (aPos - 0.5) * uTile;
  vec2 p = (aCenter + local) * uScale;
  vec2 ndc = p / (uView * 0.5);
  ndc *= 1.0 + uBend * dot(ndc, ndc) * 0.5;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  vUv = aPos;
  vLocal = local;
  vLayer = aLayer;
  vHover = distance(aCenter, uHover) < 1.0 ? uHoverMix : 0.0;
  vHidden = distance(aCenter, uHidden) < 1.0 ? 1.0 : 0.0;
}`;

const gridFragment = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 vUv;
in vec2 vLocal;
flat in float vLayer;
flat in float vHover;
flat in float vHidden;
uniform sampler2DArray uImages;
uniform vec2 uTile;
uniform float uRadius;
uniform float uPx;
uniform vec2 uSplit;
uniform float uFade;
uniform float uReady[${MAX}];
out vec4 outColor;
void main() {
  vec2 uv = (vUv - 0.5) * (1.0 - 0.07 * vHover) + 0.5;
  float r = texture(uImages, vec3(uv + uSplit, vLayer)).r;
  vec2 ga = texture(uImages, vec3(uv, vLayer)).ga;
  float b = texture(uImages, vec3(uv - uSplit, vLayer)).b;
  vec2 q = abs(vLocal) - (uTile * 0.5 - uRadius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float a = clamp(0.5 - d * uPx, 0.0, 1.0) * uReady[int(vLayer + 0.5)] * uFade * (1.0 - vHidden);
  outColor = vec4(vec3(r, ga.x, b) * a, a);
}`;

const focusVertex = `#version 300 es
in vec2 aPos;
uniform vec4 uRect;
uniform vec2 uView;
out vec2 vUv;
out vec2 vLocal;
void main() {
  vec2 local = (aPos - 0.5) * uRect.zw;
  vec2 ndc = (uRect.xy + local) / (uView * 0.5);
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  vUv = aPos;
  vLocal = local;
}`;

const focusFragment = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vLocal;
uniform sampler2D uImage;
uniform vec4 uRect;
uniform vec2 uImageSize;
uniform float uRadius;
uniform float uPx;
out vec4 outColor;
${coverGLSL}
void main() {
  vec4 c = texture(uImage, cover(vUv, uRect.zw, uImageSize));
  vec2 q = abs(vLocal) - (uRect.zw * 0.5 - uRadius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float a = clamp(0.5 - d * uPx, 0.0, 1.0);
  outColor = vec4(c.rgb * a, a);
}`;

const easeInOutExpo = (t: number) =>
  t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2;
const mod = (n: number, m: number) => ((n % m) + m) % m;

type Engine = { open: (index: number) => void; close: () => void };

export function InfiniteGallery({
  items,
  tile = 300,
  gap = 28,
  bend = 0.6,
  radius = 6,
  className = "",
  actionLabel = "Shop Collection →",
  onItemAction,
}: InfiniteGalleryProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [plain, setPlain] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [restored, setRestored] = useState(0);
  const wakeRef = useRef<(() => void) | null>(null);
  const settings = useRef({ tile, gap, bend, radius });
  useEffect(() => {
    settings.current = { tile, gap, bend, radius };
    wakeRef.current?.();
  }, [tile, gap, bend, radius]);

  useEffect(() => {
    const el = canvas.current;
    const host = box.current;
    if (!el || !host) return;
    const gl = getGL(el);
    if (!gl || prefersReducedMotion()) {
      setPlain(true);
      return;
    }
    const unwatch = watchContext(el, () => setRestored((n) => n + 1));
    const photos = items.slice(0, MAX);
    const n = photos.length;

    const plane = planeVertices(SEGMENTS);
    const planeBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, planeBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, plane, gl.STATIC_DRAW);

    const grid = compile(gl, gridVertex, gridFragment);
    const focus = compile(gl, focusVertex, focusFragment);

    const gridVao = gl.createVertexArray();
    gl.bindVertexArray(gridVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, planeBuffer);
    const aPos = gl.getAttribLocation(grid.program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const instanceBuffer = gl.createBuffer();
    let instances = new Float32Array(3 * 512);
    gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, instances.byteLength, gl.DYNAMIC_DRAW);
    const aCenter = gl.getAttribLocation(grid.program, "aCenter");
    const aLayer = gl.getAttribLocation(grid.program, "aLayer");
    gl.enableVertexAttribArray(aCenter);
    gl.vertexAttribPointer(aCenter, 2, gl.FLOAT, false, 12, 0);
    gl.vertexAttribDivisor(aCenter, 1);
    gl.enableVertexAttribArray(aLayer);
    gl.vertexAttribPointer(aLayer, 1, gl.FLOAT, false, 12, 8);
    gl.vertexAttribDivisor(aLayer, 1);

    const focusVao = gl.createVertexArray();
    gl.bindVertexArray(focusVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, planeBuffer);
    const fPos = gl.getAttribLocation(focus.program, "aPos");
    gl.enableVertexAttribArray(fPos);
    gl.vertexAttribPointer(fPos, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const levels = Math.floor(Math.log2(Math.max(LAYER.w, LAYER.h))) + 1;
    const array = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, array);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, LAYER.w, LAYER.h, Math.max(1, n));
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const crop = document.createElement("canvas");
    crop.width = LAYER.w;
    crop.height = LAYER.h;
    const ctx = crop.getContext("2d")!;
    const ready = new Float32Array(MAX);
    const loadedAt = new Float32Array(MAX).fill(-1);
    const images = photos.map((item, i) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (gl.isContextLost()) return;
        const s = Math.max(LAYER.w / img.naturalWidth, LAYER.h / img.naturalHeight);
        const [w, h] = [img.naturalWidth * s, img.naturalHeight * s];
        ctx.drawImage(img, (LAYER.w - w) / 2, (LAYER.h - h) / 2, w, h);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, array);
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LAYER.w, LAYER.h, 1, gl.RGBA, gl.UNSIGNED_BYTE, crop);
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        loadedAt[i] = performance.now();
        wake();
      };
      img.src = item.src;
      return img;
    });

    const full = gl.createTexture();
    let fullFor = -1;
    const uploadFull = (i: number) => {
      if (fullFor === i || !images[i].complete) return;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, full);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[i]);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      fullFor = i;
    };

    const cam = { x: 0, y: 0, vx: 0, vy: 0, speed: 0, dirX: 0, dirY: 0, scale: 1 };
    const pointer = { x: 0, y: 0, inside: false };
    const hover = { x: 1e9, y: 1e9, mix: 0 };
    const opened = { index: -1, x: 1e9, y: 1e9, from: { x: 0, y: 0, w: 0, h: 0 }, t: 0, target: 0 };
    let drag: { x: number; y: number; t: number; moved: number; id: number } | null = null;
    let view = { w: 1, h: 1, dpr: 1 };

    const layout = () => {
      const { tile: base, gap: g } = settings.current;
      const tw = view.w < 640 ? base * 0.62 : base;
      return { tw, th: tw * 1.25, px: tw + g, py: tw * 1.25 + g };
    };
    const layerAt = (c: number, r: number) => mod(c + r * (Math.floor(n / 2) + 1), Math.max(1, n));
    const cellCenter = (c: number, r: number) => {
      const { px, py } = layout();
      return { x: c * px, y: r * py + (mod(c, 2) === 1 ? py / 2 : 0) };
    };

    const bendNow = () => settings.current.bend * 0.45 * Math.min(1, cam.speed / 2600);
    const toField = (sx: number, sy: number) => {
      const k = bendNow();
      let [qx, qy] = [sx, sy];
      for (let i = 0; i < 6; i++) {
        const nx = qx / (view.w / 2);
        const ny = qy / (view.h / 2);
        const f = 1 + k * (nx * nx + ny * ny) * 0.5;
        [qx, qy] = [sx / f, sy / f];
      }
      return { x: qx / cam.scale + cam.x, y: qy / cam.scale + cam.y };
    };
    const cellAt = (fx: number, fy: number) => {
      const { tw, th, px, py } = layout();
      const c = Math.round(fx / px);
      const r = Math.round((fy - (mod(c, 2) === 1 ? py / 2 : 0)) / py);
      const center = cellCenter(c, r);
      return Math.abs(fx - center.x) <= tw / 2 && Math.abs(fy - center.y) <= th / 2 ? { c, r, ...center } : null;
    };

    const resize = () => {
      fitCanvas(el);
      view = { w: el.clientWidth, h: el.clientHeight, dpr: el.width / Math.max(1, el.clientWidth) };
      wake();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const draw = (now: number) => {
      const { tw, th, px, py } = layout();
      const { radius: rad } = settings.current;
      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const halfW = view.w / 2 / cam.scale;
      const halfH = view.h / 2 / cam.scale;
      const c0 = Math.floor((cam.x - halfW) / px) - 1;
      const c1 = Math.ceil((cam.x + halfW) / px) + 1;
      const r0 = Math.floor((cam.y - halfH) / py) - 2;
      const r1 = Math.ceil((cam.y + halfH) / py) + 1;
      const count = (c1 - c0 + 1) * (r1 - r0 + 1);
      if (count * 3 > instances.length) {
        instances = new Float32Array(count * 3 * 2);
        gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, instances.byteLength, gl.DYNAMIC_DRAW);
      }
      let k = 0;
      for (let c = c0; c <= c1; c++) {
        for (let r = r0; r <= r1; r++) {
          const center = cellCenter(c, r);
          instances[k++] = center.x - cam.x;
          instances[k++] = center.y - cam.y;
          instances[k++] = layerAt(c, r);
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, instances, 0, k);

      for (let i = 0; i < n; i++) ready[i] = loadedAt[i] < 0 ? 0 : Math.min(1, (now - loadedAt[i]) / 500);

      const o = easeInOutExpo(opened.t);
      const split = Math.min(1, cam.speed / 3000) * settings.current.bend * 0.006;
      gl.useProgram(grid.program);
      gl.uniform2f(grid.u("uView"), view.w, view.h);
      gl.uniform2f(grid.u("uTile"), tw, th);
      gl.uniform1f(grid.u("uScale"), cam.scale * (1 - 0.06 * o));
      gl.uniform1f(grid.u("uBend"), bendNow());
      gl.uniform2f(grid.u("uHover"), hover.x - cam.x, hover.y - cam.y);
      gl.uniform1f(grid.u("uHoverMix"), hover.mix);
      gl.uniform2f(grid.u("uHidden"), opened.t > 0 ? opened.x - cam.x : 1e9, opened.t > 0 ? opened.y - cam.y : 1e9);
      gl.uniform1f(grid.u("uRadius"), rad);
      gl.uniform1f(grid.u("uPx"), view.dpr);
      gl.uniform2f(grid.u("uSplit"), cam.dirX * split, cam.dirY * split);
      gl.uniform1f(grid.u("uFade"), 1 - 0.94 * o);
      gl.uniform1fv(grid.u("uReady"), ready);
      gl.uniform1i(grid.u("uImages"), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, array);
      gl.bindVertexArray(gridVao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, plane.length / 2, k / 3);

      if (opened.t > 0 && fullFor === opened.index) {
        const f = opened.from;
        const img = images[opened.index];
        const ri = img.naturalWidth / Math.max(1, img.naturalHeight);
        const rv = view.w / view.h;
        const [ew, eh] =
          Math.min(ri / rv, rv / ri) > 0.85
            ? [view.w, view.h]
            : ri > rv
              ? [view.w, view.w / ri]
              : [view.h * ri, view.h];
        const rect = [f.x + (0 - f.x) * o, f.y + (0 - f.y) * o, f.w + (ew - f.w) * o, f.h + (eh - f.h) * o];
        gl.useProgram(focus.program);
        gl.uniform4f(focus.u("uRect"), rect[0], rect[1], rect[2], rect[3]);
        gl.uniform2f(focus.u("uView"), view.w, view.h);
        gl.uniform2f(focus.u("uImageSize"), images[opened.index].naturalWidth, images[opened.index].naturalHeight);
        gl.uniform1f(focus.u("uRadius"), rad * (1 - o));
        gl.uniform1f(focus.u("uPx"), view.dpr);
        gl.uniform1i(focus.u("uImage"), 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, full);
        gl.bindVertexArray(focusVao);
        gl.drawArrays(gl.TRIANGLES, 0, plane.length / 2);
      }
      gl.bindVertexArray(null);
    };

    let lastX = 0;
    let lastY = 0;
    const frame = (dt: number, now: number) => {
      if (!drag) {
        cam.x -= cam.vx * dt;
        cam.y -= cam.vy * dt;
        const decay = Math.exp(-dt * 4.2);
        cam.vx *= decay;
        cam.vy *= decay;
        if (Math.hypot(cam.vx, cam.vy) < 4) cam.vx = cam.vy = 0;
      }
      const moved = Math.hypot(cam.x - lastX, cam.y - lastY) / dt;
      if (moved > 1) {
        cam.dirX = (lastX - cam.x) / (moved * dt);
        cam.dirY = (lastY - cam.y) / (moved * dt);
      }
      [lastX, lastY] = [cam.x, cam.y];
      cam.speed += (moved - cam.speed) * (1 - Math.exp(-dt * 8));
      const goal = 1 - 0.08 * settings.current.bend * Math.min(1, cam.speed / 2600);
      cam.scale += (goal - cam.scale) * (1 - Math.exp(-dt * 6));

      const aim = toField(pointer.x, pointer.y);
      const cell = pointer.inside && !drag && opened.target === 0 && cam.speed < 400 ? cellAt(aim.x, aim.y) : null;
      if (!cell || cell.x !== hover.x || cell.y !== hover.y) {
        hover.mix += (0 - hover.mix) * (1 - Math.exp(-dt * 14));
        if (hover.mix < 0.02 && cell) [hover.x, hover.y, hover.mix] = [cell.x, cell.y, 0];
      } else hover.mix += (1 - hover.mix) * (1 - Math.exp(-dt * 8));
      el.style.cursor = opened.target === 1 ? "zoom-out" : drag ? "grabbing" : cell ? "pointer" : "grab";

      if (opened.t !== opened.target) {
        opened.t = Math.max(0, Math.min(1, opened.t + (opened.target ? dt : -dt) / 0.95));
        if (opened.t === 0) opened.index = -1;
      }

      draw(now);
      const fading = Array.from(ready.subarray(0, n)).some((r, i) => loadedAt[i] >= 0 && r < 1);
      const hoverSettling = Math.abs(hover.mix - (cell && cell.x === hover.x && cell.y === hover.y ? 1 : 0)) > 0.005;
      return (
        !!drag ||
        cam.vx !== 0 ||
        cam.vy !== 0 ||
        cam.speed > 1 ||
        Math.abs(goal - cam.scale) > 0.0005 ||
        opened.t !== opened.target ||
        fading ||
        hoverSettling
      );
    };

    const loop = frameLoop(host, frame);
    const wake = loop.wake;
    wakeRef.current = wake;

    const openCell = (c: number, r: number) => {
      const center = cellCenter(c, r);
      const { tw, th } = layout();
      const index = layerAt(c, r);
      uploadFull(index);
      Object.assign(opened, {
        index,
        x: center.x,
        y: center.y,
        target: 1,
        from: {
          x: (center.x - cam.x) * cam.scale,
          y: (center.y - cam.y) * cam.scale,
          w: tw * cam.scale,
          h: th * cam.scale,
        },
      });
      cam.vx = cam.vy = 0;
      setOpen(index);
      wake();
    };
    const close = () => {
      if (opened.index < 0) return;
      opened.target = 0;
      setOpen(null);
      wake();
    };

    engine.current = {
      open: (index) => {
        const { px, py } = layout();
        let best: { c: number; r: number; d: number } | null = null;
        const c0 = Math.round(cam.x / px);
        const r0 = Math.round(cam.y / py);
        for (let c = c0 - 4; c <= c0 + 4; c++)
          for (let r = r0 - 4; r <= r0 + 4; r++) {
            if (layerAt(c, r) !== index) continue;
            const p = cellCenter(c, r);
            const d = Math.hypot(p.x - cam.x, p.y - cam.y);
            if (!best || d < best.d) best = { c, r, d };
          }
        if (best) openCell(best.c, best.r);
      },
      close,
    };

    const local = (e: PointerEvent | WheelEvent) => {
      const b = el.getBoundingClientRect();
      return { x: e.clientX - b.left - b.width / 2, y: e.clientY - b.top - b.height / 2 };
    };
    const onDown = (e: PointerEvent) => {
      if (opened.target === 1) return;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      drag = { ...local(e), t: performance.now(), moved: 0, id: e.pointerId };
      cam.vx = cam.vy = 0;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      [pointer.x, pointer.y, pointer.inside] = [p.x, p.y, true];
      if (drag && e.pointerId === drag.id) {
        const now = performance.now();
        const dt = Math.max(1, now - drag.t) / 1000;
        const [dx, dy] = [p.x - drag.x, p.y - drag.y];
        cam.x -= dx / cam.scale;
        cam.y -= dy / cam.scale;
        cam.vx = cam.vx * 0.6 + (dx / cam.scale / dt) * 0.4;
        cam.vy = cam.vy * 0.6 + (dy / cam.scale / dt) * 0.4;
        drag.moved += Math.hypot(dx, dy);
        Object.assign(drag, { x: p.x, y: p.y, t: now });
      }
      wake();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) {
        if (opened.target === 1) close();
        return;
      }
      const wasClick = drag.moved < 6;
      if (performance.now() - drag.t > 80) cam.vx = cam.vy = 0;
      drag = null;
      if (wasClick) {
        cam.vx = cam.vy = 0;
        const p = local(e);
        const f = toField(p.x, p.y);
        const cell = cellAt(f.x, f.y);
        if (cell) openCell(cell.c, cell.r);
      }
      wake();
    };
    const onLeave = () => {
      pointer.inside = false;
      wake();
    };
    const onWheel = (e: WheelEvent) => {
      if (opened.target === 1) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : 1;
      cam.x += (e.shiftKey ? e.deltaY : e.deltaX) * unit;
      cam.y += (e.shiftKey ? 0 : e.deltaY) * unit;
      wake();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);

    return () => {
      loop.stop();
      ro.disconnect();
      unwatch();
      engine.current = null;
      wakeRef.current = null;
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      images.forEach((img) => (img.onload = null));
      [array, full].forEach((t) => gl.deleteTexture(t));
      [planeBuffer, instanceBuffer].forEach((b) => gl.deleteBuffer(b));
      [gridVao, focusVao].forEach((v) => gl.deleteVertexArray(v));
      [grid, focus].forEach((p) => gl.deleteProgram(p.program));
    };
  }, [items, restored]);

  const item = open === null ? null : items[open];

  if (plain) {
    return (
      <div className={`overflow-y-auto ${className}`}>
        <ul className="grid grid-cols-2 gap-4 p-4 md:grid-cols-4 md:gap-7 md:p-7">
          {items.map((it) => (
            <li key={`${it.src}-${it.alt}`}>
              <img
                src={it.src}
                alt={it.alt}
                className="aspect-[4/5] w-full object-cover"
                style={{ borderRadius: radius }}
              />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div ref={box} className={`relative overflow-hidden select-none ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full touch-none" />

      <ul className="sr-only">
        {items.slice(0, MAX).map((it, i) => (
          <li key={`${it.src}-${i}`}>
            <button type="button" onClick={() => engine.current?.open(i)}>
              Open {it.title ?? it.alt}
            </button>
          </li>
        ))}
      </ul>

      <div
        aria-live="polite"
        className={`pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 text-white transition-opacity duration-500 md:p-10 ${item ? "opacity-100 delay-500" : "opacity-0"}`}
      >
        {item && (
          <div className="min-w-0">
            <p className="text-3xl leading-[0.95] font-medium tracking-tight md:text-5xl">
              {item.title ?? item.alt}
            </p>
            {item.caption && <p className="mt-2 max-w-sm text-sm text-white/75">{item.caption}</p>}
          </div>
        )}
        {item && (
          <div className="pointer-events-auto flex shrink-0 items-center gap-2.5">
            {onItemAction && open !== null && (
              <button
                type="button"
                onClick={() => onItemAction(item, open)}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-white/90"
              >
                {actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => engine.current?.close()}
              className="rounded-full border border-white/40 bg-black/40 px-5 py-2.5 text-sm backdrop-blur-xs transition-[background-color,color] duration-300 hover:bg-white hover:text-black"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default InfiniteGallery;
