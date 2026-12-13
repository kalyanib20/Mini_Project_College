import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import * as productService from "../services/product.service";
import { sendSuccess } from "../utils/apiResponse";

export async function listProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productService.listProducts(
      req.query as unknown as productService.ProductQueryParams
    );
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productService.getProductBySlugOrId(String(req.params.slugOrId));
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function listCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    });
    return sendSuccess(res, { categories });
  } catch (err) {
    return next(err);
  }
}

export async function createOrUpdateReview(req: Request, res: Response, next: NextFunction) {
  try {
    const review = await productService.upsertProductReview(
      req.user!.id,
      String(req.params.productId),
      req.body
    );
    return sendSuccess(res, { review }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getMyReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const reviews = await prisma.review.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: { take: 1, orderBy: { isPrimary: "desc" } },
          },
        },
      },
    });
    return sendSuccess(res, { reviews });
  } catch (err) {
    return next(err);
  }
}

export async function removeReview(req: Request, res: Response, next: NextFunction) {
  try {
    await productService.deleteReview(
      req.user!.id,
      String(req.params.reviewId),
      req.user!.role === "ADMIN"
    );
    return sendSuccess(res, { message: "Review deleted." });
  } catch (err) {
    return next(err);
  }
}
