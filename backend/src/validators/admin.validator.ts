import { z } from "zod";

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(400).optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const adminBrandSchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(80).optional(),
  categoryGroup: z.string().trim().min(2).max(80).default("General"),
  description: z.string().trim().max(400).optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  brand: z.string().trim().min(1).max(80),
  brandId: z.string().trim().optional().nullable(),
  subcategory: z.string().trim().max(100).optional().nullable(),
  description: z.string().trim().min(10).max(5000),
  specifications: z.record(z.string(), z.string()).optional().nullable(),
  price: z.coerce.number().int().positive(),
  discountPrice: z.coerce.number().int().positive().nullable().optional(),
  sku: z.string().trim().min(2).max(60),
  categoryId: z.string().trim().min(1),
  variants: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        options: z.array(z.string().trim().min(1).max(40)).min(1),
      })
    )
    .optional(),
  quantity: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isActive: z.boolean().default(true),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().optional(),
        altText: z.string().optional(),
        isPrimary: z.boolean().default(false),
      })
    )
    .optional(),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "REFUNDED",
  ]),
});

export const adminCouponSchema = z.object({
  code: z.string().trim().min(3).max(40).toUpperCase(),
  description: z.string().trim().max(240).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().int().positive(),
  minOrderAmount: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  expiresAt: z.coerce.date(),
});

export const adminUserUpdateSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["CUSTOMER", "ADMIN"]).optional(),
});
