import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import multer from "multer";
import { env } from "../config/env";
import { AppError, sendError } from "../utils/apiResponse";

export function notFoundHandler(_req: Request, res: Response) {
  return sendError(res, 404, "NOT_FOUND", "The requested resource was not found.");
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err instanceof ZodError) {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid request data.", {
      issues: err.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return sendError(res, 400, "FILE_TOO_LARGE", "Image file size must not exceed 5 MB.");
    }
    return sendError(res, 400, "UPLOAD_ERROR", err.message);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return sendError(
        res,
        409,
        "CONFLICT",
        "A record with this unique value already exists."
      );
    }
    if (err.code === "P2025") {
      return sendError(res, 404, "NOT_FOUND", "Requested record was not found.");
    }
  }

  if (!env.isProduction) {
    console.error("Unhandled error:", err);
  }

  return sendError(
    res,
    500,
    "INTERNAL_SERVER_ERROR",
    "An unexpected error occurred. Please try again later."
  );
}
