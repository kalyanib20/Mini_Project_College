const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

async function ensureCsrfToken(): Promise<string> {
  const existing = getCookie("nexora_csrf");
  if (existing) return existing;
  try {
    const res = await fetch(`${API_BASE}/auth/csrf`, { credentials: "include" });
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) return "";
    const json = await res.json();
    return json.data?.csrfToken ?? getCookie("nexora_csrf") ?? "";
  } catch {
    return "";
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { isFormData?: boolean } = {}
): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});

  if (!options.isFormData && !headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      headers.set("x-csrf-token", csrfToken);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(503, "BACKEND_OFFLINE", "Backend API is currently unreachable.");
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new ApiError(
      503,
      "BACKEND_OFFLINE",
      "Backend API is not connected to this static hosting environment."
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      response.status,
      payload?.error?.code || "REQUEST_FAILED",
      payload?.error?.message || "Something went wrong. Please try again.",
      payload?.error?.details
    );
  }

  return payload.data as T;
}
