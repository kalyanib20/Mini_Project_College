import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import * as cartService from "../services/cart.service";
import { AppError, sendSuccess } from "../utils/apiResponse";

export async function getCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.getCartForUser(req.user!.id);
    return sendSuccess(res, { cart });
  } catch (err) {
    return next(err);
  }
}

export async function addToCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.addCartItem(req.user!.id, req.body);
    return sendSuccess(res, { cart }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.updateCartItemQuantity(
      req.user!.id,
      String(req.params.itemId),
      req.body.quantity
    );
    return sendSuccess(res, { cart });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.removeCartItem(req.user!.id, String(req.params.itemId));
    return sendSuccess(res, { cart });
  } catch (err) {
    return next(err);
  }
}

export async function clearCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.clearCart(req.user!.id);
    return sendSuccess(res, { cart });
  } catch (err) {
    return next(err);
  }
}

export async function getWishlist(req: Request, res: Response, next: NextFunction) {
  try {
    const wishlist = await prisma.wishlist.upsert({
      where: { userId: req.user!.id },
      update: {},
      create: { userId: req.user!.id },
      include: {
        items: {
          orderBy: { createdAt: "desc" },
          include: {
            product: {
              include: {
                category: { select: { name: true, slug: true } },
                images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
                inventory: { select: { quantity: true, reserved: true } },
              },
            },
          },
        },
      },
    });
    return sendSuccess(res, { items: wishlist.items });
  } catch (err) {
    return next(err);
  }
}

export async function toggleWishlistItem(req: Request, res: Response, next: NextFunction) {
  try {
    const productId = String(req.params.productId);
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, isActive: true },
    });
    if (!product || !product.isActive) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }

    const wishlist = await prisma.wishlist.upsert({
      where: { userId: req.user!.id },
      update: {},
      create: { userId: req.user!.id },
    });

    const existing = await prisma.wishlistItem.findUnique({
      where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return sendSuccess(res, { saved: false, productId });
    }

    await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, productId },
    });
    return sendSuccess(res, { saved: true, productId }, 201);
  } catch (err) {
    return next(err);
  }
}
