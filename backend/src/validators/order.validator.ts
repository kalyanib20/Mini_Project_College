import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
  selectedVariant: z.string().trim().max(100).default(""),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(20),
});

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().min(4).max(20),
  country: z.string().trim().min(2).max(80).default("India"),
});

export const createOrderSchema = z.object({
  shippingAddress: shippingAddressSchema,
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  paymentMethod: z.enum(["RAZORPAY", "SIMULATED_TEST"]).default("RAZORPAY"),
  couponCode: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(500).optional(),
  idempotencyKey: z.string().trim().min(8).max(100).optional(),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().trim().min(1),
  razorpayOrderId: z.string().trim().min(1),
  razorpayPaymentId: z.string().trim().min(1),
  razorpaySignature: z.string().trim().min(1),
});

export const simulatePaymentSchema = z.object({
  orderId: z.string().trim().min(1),
  outcome: z.enum(["SUCCESS", "FAILED"]).default("SUCCESS"),
});

export const validateCouponSchema = z.object({
  code: z.string().trim().min(1).max(40).toUpperCase(),
  subtotal: z.coerce.number().int().min(0),
});
