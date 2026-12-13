import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { ensureCsrfCookie } from "../middleware/csrf";
import * as authService from "../services/auth.service";
import { sendSuccess } from "../utils/apiResponse";

function setSessionCookie(res: Response, rawToken: string, expiresAt: Date) {
  res.cookie(env.COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProduction,
    path: "/",
    expires: expiresAt,
  });
}

export function getCsrfToken(req: Request, res: Response) {
  const csrfToken = ensureCsrfCookie(req, res);
  return sendSuccess(res, { csrfToken });
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { user, session } = await authService.registerUser(req.body, {
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });
    setSessionCookie(res, session.rawToken, session.expiresAt);
    ensureCsrfCookie(req, res);
    return sendSuccess(res, { user }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { user, session } = await authService.loginUser(req.body, {
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });
    setSessionCookie(res, session.rawToken, session.expiresAt);
    ensureCsrfCookie(req, res);
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.sessionId) {
      await authService.revokeSession(req.sessionId);
    }
    res.clearCookie(env.COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.isProduction,
      path: "/",
    });
    return sendSuccess(res, { message: "Logged out successfully." });
  } catch (err) {
    return next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { devResetToken } = await authService.requestPasswordReset(req.body.email);
    return sendSuccess(res, {
      message: "If an account exists with that email, a password reset link has been generated.",
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.resetUserPassword(req.body.token, req.body.password);
    return sendSuccess(res, {
      message: "Password has been reset successfully. Please sign in again.",
    });
  } catch (err) {
    return next(err);
  }
}
