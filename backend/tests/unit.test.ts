import crypto from "node:crypto";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app";
import { hashPassword, hashToken, verifyPassword } from "../src/utils/crypto";
import { loginSchema, registerSchema } from "../src/validators/auth.validator";
import { adminBrandSchema } from "../src/validators/admin.validator";
import { createOrderSchema, validateCouponSchema } from "../src/validators/order.validator";

describe("NEXORA Security & Crypto Unit Tests", () => {
  it("hashes and verifies passwords with Argon2id", async () => {
    const hash = await hashPassword("StrongPass@2026");
    expect(hash).toContain("$argon2id$");
    expect(await verifyPassword(hash, "StrongPass@2026")).toBe(true);
    expect(await verifyPassword(hash, "WrongPass@2026")).toBe(false);
  });

  it("hashes session/reset tokens deterministically with SHA-256", () => {
    const raw = "sample_raw_token_1234567890";
    const h1 = hashToken(raw);
    const h2 = hashToken(raw);
    expect(h1).toBe(h2);
    expect(h1).toHaveLength(64);
  });

  it("validates registration and login payloads with Zod", () => {
    expect(
      registerSchema.safeParse({
        fullName: "Riya Sharma",
        email: "riya@example.com",
        password: "Password1",
      }).success
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        fullName: "R",
        email: "bad-email",
        password: "weak",
      }).success
    ).toBe(false);

    expect(
      loginSchema.safeParse({ email: "riya@example.com", password: "secret" }).success
    ).toBe(true);
  });

  it("validates order and coupon schemas", () => {
    expect(
      validateCouponSchema.safeParse({ code: "nexora10", subtotal: 3000 }).data?.code
    ).toBe("NEXORA10");

    expect(
      createOrderSchema.safeParse({
        shippingAddress: {
          fullName: "Riya",
          phone: "9876543210",
          line1: "42 Indiranagar",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560038",
        },
        shippingMethod: "STANDARD",
      }).success
    ).toBe(true);
    expect(
      adminBrandSchema.safeParse({
        name: "Titan",
        categoryGroup: "Watches & Accessories",
      }).success
    ).toBe(true);
  });
});

describe("NEXORA Express API Security & Middleware Tests", () => {
  it("GET /api/health returns 200 with service status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe("nexora-api");
  });

  it("GET /api/auth/csrf issues CSRF token and cookie", async () => {
    const res = await request(app).get("/api/auth/csrf");
    expect(res.status).toBe(200);
    expect(res.body.data.csrfToken).toBeTruthy();
    const cookies = res.headers["set-cookie"];
    expect(cookies).toBeDefined();
    expect(JSON.stringify(cookies)).toContain("nexora_csrf=");
  });

  it("blocks state-changing POST requests missing CSRF token with 403", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test@example.com", password: "Password1" });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("CSRF_INVALID");
  });

  it("rejects invalid registration body with 400 after CSRF check", async () => {
    const csrfRes = await request(app).get("/api/auth/csrf");
    const cookie = csrfRes.headers["set-cookie"]![0];
    const token = csrfRes.body.data.csrfToken;

    const res = await request(app)
      .post("/api/auth/register")
      .set("Cookie", cookie)
      .set("x-csrf-token", token)
      .send({ fullName: "A", email: "not-an-email", password: "123" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("blocks unauthenticated access to protected routes with 401", async () => {
    const res = await request(app).get("/api/orders");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");

    const adminRes = await request(app).get("/api/admin/dashboard");
    expect(adminRes.status).toBe(401);

    const productsRes = await request(app).get("/api/products");
    expect(productsRes.status).toBe(401);

    const brandDetailRes = await request(app).get("/api/brands/nike");
    expect(brandDetailRes.status).toBe(401);
  });

  it("rejects tampered Razorpay webhook signature with 400", async () => {
    const payload = JSON.stringify({ event: "payment.captured" });
    const badSig = crypto.createHmac("sha256", "wrong_secret").update(payload).digest("hex");

    const res = await request(app)
      .post("/api/payments/webhook")
      .set("Content-Type", "application/json")
      .set("x-razorpay-signature", badSig)
      .send(payload);

    expect(res.status).toBe(400);
    expect(
      adminBrandSchema.safeParse({
        name: "Titan",
        categoryGroup: "Watches & Accessories",
      }).success
    ).toBe(true);
  });
});
