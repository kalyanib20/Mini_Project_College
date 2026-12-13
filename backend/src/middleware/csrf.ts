import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { AppError } from "../utils/apiResponse";
import { generateRandomToken, timingSafeEqualHex } from "../utils/crypto";

export const CSRF_COOKIE_NAME = "nexora_csrf";
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function ensureCsrfCookie(req: Request, res: Response): string {
  const existing = req.cookies?.[CSRF_COOKIE_NAME];
  if (typeof existing === "string" && existing.length >= 32) {
    return existing;
  }
  const token = generateRandomToken(24);
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false, // Readable by frontend JS to send in x-csrf-token header
    sameSite: "lax",
    secure: env.isProduction,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return token;
}

export function csrfProtection(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Razorpay webhooks use HMAC signature verification, not browser cookies.
  if (req.path === "/api/payments/webhook") {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get("x-csrf-token");

  if (
    typeof cookieToken !== "string" ||
    typeof headerToken !== "string" ||
    !cookieToken ||
    !timingSafeEqualHex(cookieToken, headerToken)
  ) {
    return next(new AppError(403, "CSRF_INVALID", "Invalid or missing CSRF token."));
  }

  return next();
}
