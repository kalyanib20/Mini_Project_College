import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/apiResponse";

export interface ProductQueryParams {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  color?: string;
  size?: string;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  discounted?: "true" | "false";
  sort: "newest" | "price_asc" | "price_desc" | "popular" | "rating" | "discount";
  featured?: "true" | "false";
  trending?: "true" | "false";
  bestSeller?: "true" | "false";
  newArrival?: "true" | "false";
}

export async function listProducts(query: ProductQueryParams) {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
  };

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { brand: { contains: query.search, mode: "insensitive" } },
      { subcategory: { contains: query.search, mode: "insensitive" } },
      { sku: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
    ];
  }

  if (query.category) {
    where.category = { slug: query.category };
  }

  if (query.subcategory) {
    where.subcategory = { equals: query.subcategory, mode: "insensitive" };
  }

  if (query.brand) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : []),
      {
        OR: [
          { brand: { equals: query.brand, mode: "insensitive" } },
          { brandRef: { slug: { equals: query.brand.toLowerCase(), mode: "insensitive" } } },
        ],
      },
    ];
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  if (query.minRating !== undefined) {
    where.avgRating = { gte: query.minRating };
  }

  if (query.discounted === "true") {
    where.discountPrice = { not: null };
  }

  if (query.color) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : []),
      { variants: { string_contains: query.color } },
    ];
  }

  if (query.size) {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : []),
      { variants: { string_contains: query.size } },
    ];
  }

  if (query.featured === "true") where.isFeatured = true;
  if (query.trending === "true") where.isTrending = true;
  if (query.bestSeller === "true") where.isBestSeller = true;
  if (query.newArrival === "true") where.isNewArrival = true;

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  switch (query.sort) {
    case "price_asc":
      orderBy = { price: "asc" };
      break;
    case "price_desc":
      orderBy = { price: "desc" };
      break;
    case "popular":
      orderBy = { soldCount: "desc" };
      break;
    case "rating":
      orderBy = { avgRating: "desc" };
      break;
    case "discount":
      orderBy = { discountPrice: "asc" };
      break;
    default:
      orderBy = { createdAt: "desc" };
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total, brandRows] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brandRef: { select: { id: true, name: true, slug: true, categoryGroup: true, logoUrl: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        inventory: { select: { quantity: true, reserved: true, lowStockThreshold: true } },
      },
    }),
    prisma.product.count({ where }),
    prisma.product.findMany({
      where: { isActive: true },
      select: { brand: true },
      distinct: ["brand"],
      orderBy: { brand: "asc" },
    }),
  ]);

  return {
    items,
    brands: brandRows.map((b) => b.brand),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getProductBySlugOrId(slugOrId: string) {
  const product = await prisma.product.findFirst({
    where: {
      isActive: true,
      OR: [{ slug: slugOrId }, { id: slugOrId }],
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      inventory: { select: { quantity: true, reserved: true, lowStockThreshold: true } },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, fullName: true } },
        },
      },
    },
  });

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    take: 4,
    orderBy: { soldCount: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      inventory: { select: { quantity: true, reserved: true } },
    },
  });

  return { product, related };
}

export async function upsertProductReview(
  userId: string,
  productId: string,
  input: { rating: number; title?: string; comment: string }
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, isActive: true },
  });

  if (!product || !product.isActive) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  return prisma.$transaction(async (tx) => {
    const review = await tx.review.upsert({
      where: { userId_productId: { userId, productId } },
      update: {
        rating: input.rating,
        title: input.title || null,
        comment: input.comment,
      },
      create: {
        userId,
        productId,
        rating: input.rating,
        title: input.title || null,
        comment: input.comment,
      },
      include: {
        user: { select: { id: true, fullName: true } },
      },
    });

    const stats = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await tx.product.update({
      where: { id: productId },
      data: {
        avgRating: Number((stats._avg.rating ?? 0).toFixed(2)),
        reviewCount: stats._count.id,
      },
    });

    return review;
  });
}

export async function deleteReview(userId: string, reviewId: string, isAdmin: boolean) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) {
    throw new AppError(404, "REVIEW_NOT_FOUND", "Review not found.");
  }
  if (!isAdmin && review.userId !== userId) {
    throw new AppError(403, "FORBIDDEN", "You can only delete your own reviews.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.review.delete({ where: { id: reviewId } });
    const stats = await tx.review.aggregate({
      where: { productId: review.productId },
      _avg: { rating: true },
      _count: { id: true },
    });
    await tx.product.update({
      where: { id: review.productId },
      data: {
        avgRating: Number((stats._avg.rating ?? 0).toFixed(2)),
        reviewCount: stats._count.id,
      },
    });
  });
}
