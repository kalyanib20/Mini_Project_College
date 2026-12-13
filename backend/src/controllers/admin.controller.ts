import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { cloudinary } from "../config/cloudinary";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { razorpayClient } from "../config/razorpay";
import { AppError, sendSuccess } from "../utils/apiResponse";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function getDashboardStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const [
      salesAgg,
      totalOrders,
      totalCustomers,
      totalProducts,
      recentOrders,
      lowStockItems,
      bestSellers,
      paidOrders,
    ] = await Promise.all([
      prisma.order.aggregate({
        where: { status: { notIn: ["CANCELLED", "REFUNDED"] } },
        _sum: { totalAmount: true },
      }),
      prisma.order.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.product.count(),
      prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { fullName: true, email: true } },
          payment: { select: { status: true, provider: true } },
        },
      }),
      prisma.inventory.findMany({
        where: { quantity: { lte: 8 } },
        orderBy: { quantity: "asc" },
        take: 8,
        include: {
          product: { select: { id: true, name: true, sku: true, slug: true } },
        },
      }),
      prisma.product.findMany({
        take: 5,
        orderBy: { soldCount: "desc" },
        select: {
          id: true,
          name: true,
          sku: true,
          price: true,
          discountPrice: true,
          soldCount: true,
        },
      }),
      prisma.order.findMany({
        where: {
          status: { notIn: ["CANCELLED", "REFUNDED"] },
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        select: { createdAt: true, totalAmount: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    const allBrands = await prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    });

    const chartMap = new Map<string, { date: string; revenue: number; orders: number }>();
    for (const order of paidOrders) {
      const date = order.createdAt.toISOString().slice(0, 10);
      const entry = chartMap.get(date) ?? { date, revenue: 0, orders: 0 };
      entry.revenue += order.totalAmount;
      entry.orders += 1;
      chartMap.set(date, entry);
    }

    return sendSuccess(res, {
      metrics: {
        totalSales: salesAgg._sum.totalAmount ?? 0,
        totalOrders,
        totalCustomers,
        totalProducts,
        totalBrands: allBrands.length,
        brandsUnder100: allBrands.filter((b) => b._count.products < 100).length,
      },
      brandBreakdown: allBrands.map((b) => ({
        id: b.id,
        name: b.name,
        categoryGroup: b.categoryGroup,
        productCount: b._count.products,
      })),
      salesChart: Array.from(chartMap.values()),
      recentOrders,
      lowStockItems,
      bestSellers,
    });
  } catch (err) {
    return next(err);
  }
}

export async function uploadProductImage(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new AppError(400, "FILE_REQUIRED", "An image file is required.");
    }

    if (!env.isCloudinaryConfigured) {
      // Safe development fallback: data URL when Cloudinary is not configured yet
      const base64 = req.file.buffer.toString("base64");
      const dataUrl = `data:${req.file.mimetype};base64,${base64}`;
      return sendSuccess(
        res,
        {
          url: dataUrl,
          publicId: `local_dev_${crypto.randomBytes(8).toString("hex")}`,
          isFallback: true,
        },
        201
      );
    }

    const uniqueId = `nexora/${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            public_id: uniqueId,
            folder: "nexora/products",
            resource_type: "image",
            transformation: [{ quality: "auto", fetch_format: "auto" }],
          },
          (error, uploadResult) => {
            if (error || !uploadResult) {
              return reject(error || new Error("Cloudinary upload failed"));
            }
            resolve({
              secure_url: uploadResult.secure_url,
              public_id: uploadResult.public_id,
            });
          }
        );
        stream.end(req.file!.buffer);
      }
    );

    return sendSuccess(
      res,
      {
        url: result.secure_url,
        publicId: result.public_id,
        isFallback: false,
      },
      201
    );
  } catch (err) {
    return next(err);
  }
}

export async function listAdminProducts(_req: Request, res: Response, next: NextFunction) {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        inventory: true,
      },
    });
    return sendSuccess(res, { products });
  } catch (err) {
    return next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const {
      name,
      slug,
      brand,
      brandId,
      subcategory,
      description,
      specifications,
      price,
      discountPrice,
      sku,
      categoryId,
      variants,
      quantity,
      lowStockThreshold,
      isFeatured,
      isTrending,
      isBestSeller,
      isNewArrival,
      isActive,
      images,
    } = req.body;

    const finalSlug = slug ? slugify(slug) : `${slugify(name)}-${crypto.randomBytes(2).toString("hex")}`;
    let resolvedBrandId = brandId || null;
    if (!resolvedBrandId && brand) {
      const foundBrand = await prisma.brand.findFirst({
        where: { name: { equals: brand, mode: "insensitive" } },
        select: { id: true },
      });
      resolvedBrandId = foundBrand?.id ?? null;
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        brand,
        brandId: resolvedBrandId,
        subcategory: subcategory || null,
        description,
        specifications: specifications ?? undefined,
        price,
        discountPrice: discountPrice ?? null,
        sku,
        categoryId,
        variants: variants ?? undefined,
        isFeatured,
        isTrending,
        isBestSeller,
        isNewArrival,
        isActive,
        inventory: {
          create: {
            quantity,
            lowStockThreshold,
          },
        },
        images: images?.length
          ? {
              create: images.map((img: { url: string; publicId?: string; altText?: string; isPrimary?: boolean }, idx: number) => ({
                url: img.url,
                publicId: img.publicId || null,
                altText: img.altText || name,
                isPrimary: idx === 0 ? true : Boolean(img.isPrimary),
                sortOrder: idx,
              })),
            }
          : undefined,
      },
      include: { category: true, brandRef: true, images: true, inventory: true },
    });

    return sendSuccess(res, { product }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const productId = String(req.params.productId);
    const {
      name,
      slug,
      brand,
      brandId,
      subcategory,
      description,
      specifications,
      price,
      discountPrice,
      sku,
      categoryId,
      variants,
      quantity,
      lowStockThreshold,
      isFeatured,
      isTrending,
      isBestSeller,
      isNewArrival,
      isActive,
      images,
    } = req.body;

    let resolvedBrandId = brandId || null;
    if (!resolvedBrandId && brand) {
      const foundBrand = await prisma.brand.findFirst({
        where: { name: { equals: brand, mode: "insensitive" } },
        select: { id: true },
      });
      resolvedBrandId = foundBrand?.id ?? null;
    }

    const product = await prisma.$transaction(async (tx) => {
      if (images) {
        await tx.productImage.deleteMany({ where: { productId } });
      }

      const updated = await tx.product.update({
        where: { id: productId },
        data: {
          name,
          ...(slug ? { slug: slugify(slug) } : {}),
          brand,
          brandId: resolvedBrandId,
          subcategory: subcategory || null,
          description,
          specifications: specifications ?? undefined,
          price,
          discountPrice: discountPrice ?? null,
          sku,
          categoryId,
          variants: variants ?? undefined,
          isFeatured,
          isTrending,
          isBestSeller,
          isNewArrival,
          isActive,
          inventory: {
            upsert: {
              create: { quantity, lowStockThreshold },
              update: { quantity, lowStockThreshold },
            },
          },
          ...(images?.length
            ? {
                images: {
                  create: images.map((img: { url: string; publicId?: string; altText?: string; isPrimary?: boolean }, idx: number) => ({
                    url: img.url,
                    publicId: img.publicId || null,
                    altText: img.altText || name,
                    isPrimary: idx === 0 ? true : Boolean(img.isPrimary),
                    sortOrder: idx,
                  })),
                },
              }
            : {}),
        },
        include: { category: true, brandRef: true, images: true, inventory: true },
      });

      return updated;
    });

    return sendSuccess(res, { product });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const productId = String(req.params.productId);
    const orderItemsCount = await prisma.orderItem.count({ where: { productId } });
    if (orderItemsCount > 0) {
      await prisma.product.update({
        where: { id: productId },
        data: { isActive: false },
      });
      return sendSuccess(res, {
        message: "Product has existing orders and was archived (marked inactive).",
      });
    }

    await prisma.product.delete({ where: { id: productId } });
    return sendSuccess(res, { message: "Product deleted." });
  } catch (err) {
    return next(err);
  }
}

export async function listCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return sendSuccess(res, { categories });
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const category = await prisma.category.create({
      data: {
        name: req.body.name,
        slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.name),
        description: req.body.description || null,
        imageUrl: req.body.imageUrl || null,
        isActive: req.body.isActive,
      },
    });
    return sendSuccess(res, { category }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function listOrders(_req: Request, res: Response, next: NextFunction) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        items: true,
        payment: true,
      },
    });
    return sendSuccess(res, { orders });
  } catch (err) {
    return next(err);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const orderId = String(req.params.orderId);
    const nextStatus = req.body.status;

    const existing = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, payment: true },
    });
    if (!existing) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    if (
      nextStatus === "REFUNDED" &&
      existing.payment?.razorpayPaymentId &&
      !existing.payment.isSimulated &&
      razorpayClient
    ) {
      await razorpayClient.payments.refund(existing.payment.razorpayPaymentId, {
        amount: existing.totalAmount * 100,
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const shouldRestock =
        ["CANCELLED", "REFUNDED"].includes(nextStatus) &&
        !["CANCELLED", "REFUNDED"].includes(existing.status);

      if (shouldRestock) {
        for (const item of existing.items) {
          await tx.inventory.update({
            where: { productId: item.productId },
            data: { quantity: { increment: item.quantity } },
          });
          await tx.product.update({
            where: { id: item.productId },
            data: { soldCount: { decrement: item.quantity } },
          });
        }
      }

      if (nextStatus === "REFUNDED" && existing.payment) {
        await tx.payment.update({
          where: { id: existing.payment.id },
          data: { status: "REFUNDED", refundedAt: new Date() },
        });
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status: nextStatus },
        include: { user: { select: { fullName: true, email: true } }, items: true, payment: true },
      });
    });

    return sendSuccess(res, { order });
  } catch (err) {
    return next(err);
  }
}

export async function listCustomers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    });
    return sendSuccess(res, { users });
  } catch (err) {
    return next(err);
  }
}

export async function updateCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = String(req.params.userId);
    if (userId === req.user!.id && req.body.isActive === false) {
      throw new AppError(400, "INVALID_ACTION", "You cannot deactivate your own admin account.");
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(req.body.isActive !== undefined ? { isActive: req.body.isActive } : {}),
        ...(req.body.role !== undefined ? { role: req.body.role } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
      },
    });
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}

export async function listCoupons(_req: Request, res: Response, next: NextFunction) {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return sendSuccess(res, { coupons });
  } catch (err) {
    return next(err);
  }
}

export async function createCoupon(req: Request, res: Response, next: NextFunction) {
  try {
    const coupon = await prisma.coupon.create({
      data: {
        code: req.body.code,
        description: req.body.description || null,
        discountType: req.body.discountType,
        discountValue: req.body.discountValue,
        minOrderAmount: req.body.minOrderAmount,
        maxUses: req.body.maxUses ?? null,
        isActive: req.body.isActive,
        expiresAt: req.body.expiresAt,
      },
    });
    return sendSuccess(res, { coupon }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function deleteCoupon(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.coupon.delete({ where: { id: String(req.params.couponId) } });
    return sendSuccess(res, { message: "Coupon deleted." });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminBrands(_req: Request, res: Response, next: NextFunction) {
  try {
    const brands = await prisma.brand.findMany({
      orderBy: [{ categoryGroup: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    });
    return sendSuccess(res, { brands });
  } catch (err) {
    return next(err);
  }
}

export async function createBrand(req: Request, res: Response, next: NextFunction) {
  try {
    const brand = await prisma.brand.create({
      data: {
        name: req.body.name,
        slug: req.body.slug ? slugify(req.body.slug) : slugify(req.body.name),
        categoryGroup: req.body.categoryGroup,
        description: req.body.description || null,
        logoUrl: req.body.logoUrl || null,
        isActive: req.body.isActive,
      },
    });
    return sendSuccess(res, { brand }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateBrand(req: Request, res: Response, next: NextFunction) {
  try {
    const brandId = String(req.params.brandId);
    const brand = await prisma.brand.update({
      where: { id: brandId },
      data: {
        name: req.body.name,
        ...(req.body.slug ? { slug: slugify(req.body.slug) } : {}),
        categoryGroup: req.body.categoryGroup,
        description: req.body.description || null,
        logoUrl: req.body.logoUrl || null,
        isActive: req.body.isActive,
      },
    });
    return sendSuccess(res, { brand });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBrand(req: Request, res: Response, next: NextFunction) {
  try {
    const brandId = String(req.params.brandId);
    await prisma.$transaction([
      prisma.product.updateMany({ where: { brandId }, data: { brandId: null } }),
      prisma.brand.delete({ where: { id: brandId } }),
    ]);
    return sendSuccess(res, { message: "Brand deleted." });
  } catch (err) {
    return next(err);
  }
}
