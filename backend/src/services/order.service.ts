import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { razorpayClient } from "../config/razorpay";
import { AppError } from "../utils/apiResponse";
import { timingSafeEqualHex } from "../utils/crypto";
import {
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from "./cart.service";

export async function validateCouponCode(code: string, subtotal: number) {
  const coupon = await prisma.coupon.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!coupon || !coupon.isActive) {
    throw new AppError(404, "COUPON_INVALID", "Coupon code is invalid or inactive.");
  }

  if (coupon.expiresAt <= new Date()) {
    throw new AppError(400, "COUPON_EXPIRED", "This coupon has expired.");
  }

  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    throw new AppError(400, "COUPON_EXHAUSTED", "This coupon has reached its usage limit.");
  }

  if (subtotal < coupon.minOrderAmount) {
    throw new AppError(
      400,
      "COUPON_MIN_ORDER",
      `Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon.`
    );
  }

  const discountAmount =
    coupon.discountType === "PERCENTAGE"
      ? Math.min(subtotal, Math.round((subtotal * coupon.discountValue) / 100))
      : Math.min(subtotal, coupon.discountValue);

  return {
    coupon,
    discountAmount,
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `NXR-${datePart}-${randPart}`;
}

export async function createOrderFromCart(
  userId: string,
  input: {
    shippingAddress: Prisma.InputJsonValue;
    shippingMethod: "STANDARD" | "EXPRESS";
    paymentMethod: "RAZORPAY" | "SIMULATED_TEST";
    couponCode?: string;
    notes?: string;
    idempotencyKey?: string;
  }
) {
  if (input.idempotencyKey) {
    const existing = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: { items: true, payment: true },
    });
    if (existing) {
      if (existing.userId !== userId) {
        throw new AppError(403, "FORBIDDEN", "Invalid idempotency key.");
      }
      return {
        order: existing,
        razorpay: existing.payment?.razorpayOrderId
          ? {
              orderId: existing.payment.razorpayOrderId,
              amount: existing.totalAmount * 100,
              currency: "INR",
              keyId: env.RAZORPAY_KEY_ID,
            }
          : null,
        paymentMode: existing.payment?.isSimulated ? "SIMULATED_TEST" : "RAZORPAY",
      };
    }
  }

  const orderResult = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
                inventory: true,
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError(400, "EMPTY_CART", "Your shopping cart is empty.");
    }

    let subtotal = 0;
    const orderItemsData: {
      productId: string;
      productName: string;
      productImage: string | null;
      selectedVariant: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];

    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new AppError(
          400,
          "PRODUCT_UNAVAILABLE",
          `${item.product.name} is no longer available.`
        );
      }

      const inv = item.product.inventory;
      const available = Math.max(0, (inv?.quantity ?? 0) - (inv?.reserved ?? 0));
      if (available < item.quantity) {
        throw new AppError(
          400,
          "INSUFFICIENT_STOCK",
          `Only ${available} unit(s) of ${item.product.name} remaining in stock.`
        );
      }

      const unitPrice = item.product.discountPrice ?? item.product.price;
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      orderItemsData.push({
        productId: item.productId,
        productName: item.product.name,
        productImage: item.product.images[0]?.url ?? null,
        selectedVariant: item.selectedVariant,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      });

      await tx.inventory.update({
        where: { productId: item.productId },
        data: {
          quantity: { decrement: item.quantity },
        },
      });

      await tx.product.update({
        where: { id: item.productId },
        data: {
          soldCount: { increment: item.quantity },
        },
      });
    }

    let couponId: string | null = null;
    let discountAmount = 0;

    if (input.couponCode) {
      const coupon = await tx.coupon.findUnique({
        where: { code: input.couponCode.toUpperCase() },
      });
      if (!coupon || !coupon.isActive || coupon.expiresAt <= new Date()) {
        throw new AppError(400, "COUPON_INVALID", "Coupon is invalid or expired.");
      }
      if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
        throw new AppError(400, "COUPON_EXHAUSTED", "Coupon usage limit reached.");
      }
      if (subtotal < coupon.minOrderAmount) {
        throw new AppError(
          400,
          "COUPON_MIN_ORDER",
          `Minimum order of ₹${coupon.minOrderAmount} required for this coupon.`
        );
      }

      discountAmount =
        coupon.discountType === "PERCENTAGE"
          ? Math.min(subtotal, Math.round((subtotal * coupon.discountValue) / 100))
          : Math.min(subtotal, coupon.discountValue);

      couponId = coupon.id;
      await tx.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    const shippingCost =
      input.shippingMethod === "EXPRESS"
        ? EXPRESS_SHIPPING_FEE
        : subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_FEE;

    const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);
    const useSimulated = !env.isRazorpayConfigured || input.paymentMethod === "SIMULATED_TEST";

    if (useSimulated && env.isProduction) {
      throw new AppError(
        503,
        "PAYMENT_UNAVAILABLE",
        "Payment gateway is not configured for production."
      );
    }

    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        couponId,
        idempotencyKey: input.idempotencyKey || null,
        status: "PENDING",
        subtotal,
        discountAmount,
        shippingCost,
        totalAmount,
        shippingMethod: input.shippingMethod,
        shippingAddress: input.shippingAddress,
        notes: input.notes || null,
        items: { create: orderItemsData },
        payment: {
          create: {
            provider: useSimulated ? "SIMULATED_TEST" : "RAZORPAY",
            amount: totalAmount,
            currency: "INR",
            status: "PENDING",
            isSimulated: useSimulated,
          },
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return { order, useSimulated };
  });

  if (!orderResult.useSimulated && razorpayClient) {
    const rzpOrder = await razorpayClient.orders.create({
      amount: orderResult.order.totalAmount * 100, // paise
      currency: "INR",
      receipt: orderResult.order.orderNumber,
      notes: {
        orderId: orderResult.order.id,
        orderNumber: orderResult.order.orderNumber,
      },
    });

    const updatedPayment = await prisma.payment.update({
      where: { orderId: orderResult.order.id },
      data: { razorpayOrderId: rzpOrder.id },
    });

    return {
      order: { ...orderResult.order, payment: updatedPayment },
      razorpay: {
        orderId: rzpOrder.id,
        amount: Number(rzpOrder.amount),
        currency: rzpOrder.currency,
        keyId: env.RAZORPAY_KEY_ID,
      },
      paymentMode: "RAZORPAY" as const,
    };
  }

  return {
    order: orderResult.order,
    razorpay: null,
    paymentMode: "SIMULATED_TEST" as const,
  };
}

export async function verifyRazorpayPayment(
  userId: string,
  input: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }
) {
  if (!env.isRazorpayConfigured) {
    throw new AppError(400, "RAZORPAY_NOT_CONFIGURED", "Razorpay keys are not configured.");
  }

  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { payment: true },
  });

  if (!order || order.userId !== userId || !order.payment) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
  }

  if (order.payment.status === "CAPTURED" && order.status !== "PENDING") {
    return order; // Idempotent return
  }

  if (order.payment.razorpayOrderId !== input.razorpayOrderId) {
    throw new AppError(400, "ORDER_MISMATCH", "Razorpay order ID mismatch.");
  }

  const expectedSignature = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");

  if (!timingSafeEqualHex(expectedSignature, input.razorpaySignature)) {
    await prisma.payment.update({
      where: { id: order.payment.id },
      data: { status: "FAILED", failureReason: "Invalid payment signature" },
    });
    throw new AppError(400, "INVALID_SIGNATURE", "Payment signature verification failed.");
  }

  return prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: order.payment!.id },
      data: {
        razorpayPaymentId: input.razorpayPaymentId,
        razorpaySignature: input.razorpaySignature,
        status: "CAPTURED",
      },
    });

    return tx.order.update({
      where: { id: order.id },
      data: { status: "CONFIRMED" },
      include: { items: true, payment: true },
    });
  });
}

export async function simulateTestPayment(
  userId: string,
  orderId: string,
  outcome: "SUCCESS" | "FAILED"
) {
  if (env.isProduction) {
    throw new AppError(403, "FORBIDDEN", "Simulated payments are disabled in production.");
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true, items: true },
  });

  if (!order || order.userId !== userId || !order.payment) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
  }

  if (!order.payment.isSimulated) {
    throw new AppError(400, "NOT_SIMULATED", "This order requires real Razorpay verification.");
  }

  if (order.payment.status === "CAPTURED") {
    return order; // Idempotent
  }

  if (outcome === "FAILED") {
    return prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: order.payment!.id },
        data: { status: "FAILED", failureReason: "Simulated test payment failure" },
      });

      if (order.status === "PENDING") {
        for (const item of order.items) {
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

      return tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
        include: { items: true, payment: true },
      });
    });
  }

  return prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: order.payment!.id },
      data: {
        status: "CAPTURED",
        razorpayPaymentId: `sim_pay_${crypto.randomBytes(6).toString("hex")}`,
      },
    });

    return tx.order.update({
      where: { id: order.id },
      data: { status: "CONFIRMED" },
      include: { items: true, payment: true },
    });
  });
}

export async function handleRazorpayWebhook(rawBody: Buffer, signature: string | undefined) {
  if (!env.RAZORPAY_WEBHOOK_SECRET || !signature) {
    throw new AppError(400, "WEBHOOK_UNVERIFIED", "Webhook secret or signature missing.");
  }

  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  if (!timingSafeEqualHex(expected, signature)) {
    throw new AppError(400, "INVALID_WEBHOOK_SIGNATURE", "Invalid webhook signature.");
  }

  const payload = JSON.parse(rawBody.toString("utf8")) as {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; error_description?: string } } };
  };

  const paymentEntity = payload.payload?.payment?.entity;
  if (!paymentEntity?.order_id) {
    return { handled: false };
  }

  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: paymentEntity.order_id },
  });
  if (!payment) {
    return { handled: false };
  }

  if (payload.event === "payment.captured" && payment.status !== "CAPTURED") {
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: "CAPTURED", razorpayPaymentId: paymentEntity.id },
      }),
      prisma.order.update({
        where: { id: payment.orderId },
        data: { status: "CONFIRMED" },
      }),
    ]);
  } else if (payload.event === "payment.failed" && payment.status === "PENDING") {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "FAILED",
        failureReason: paymentEntity.error_description || "Payment failed at gateway",
      },
    });
  }

  return { handled: true };
}

export async function cancelCustomerOrder(userId: string, orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, payment: true },
  });

  if (!order || order.userId !== userId) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
  }

  if (!["PENDING", "CONFIRMED"].includes(order.status)) {
    throw new AppError(
      400,
      "CANNOT_CANCEL",
      "Only pending or confirmed orders can be cancelled."
    );
  }

  return prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.inventory.update({
        where: { productId: item.productId },
        data: { quantity: { increment: item.quantity } },
      });
      await tx.product.update({
        where: { id: item.productId },
        data: { soldCount: { decrement: item.quantity } },
      });
    }

    if (order.payment && order.payment.status === "CAPTURED") {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: { status: "REFUNDED", refundedAt: new Date() },
      });
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: order.payment?.status === "CAPTURED" ? "REFUNDED" : "CANCELLED",
      },
      include: { items: true, payment: true },
    });
  });
}
