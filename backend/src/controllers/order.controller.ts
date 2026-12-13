import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import * as orderService from "../services/order.service";
import { AppError, sendSuccess } from "../utils/apiResponse";

export async function validateCoupon(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await orderService.validateCouponCode(req.body.code, req.body.subtotal);
    return sendSuccess(res, {
      code: result.coupon.code,
      discountType: result.coupon.discountType,
      discountValue: result.coupon.discountValue,
      discountAmount: result.discountAmount,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await orderService.createOrderFromCart(req.user!.id, req.body);
    return sendSuccess(res, result, 201);
  } catch (err) {
    return next(err);
  }
}

export async function listMyOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        payment: {
          select: {
            status: true,
            provider: true,
            isSimulated: true,
            razorpayOrderId: true,
            razorpayPaymentId: true,
          },
        },
      },
    });
    return sendSuccess(res, { orders });
  } catch (err) {
    return next(err);
  }
}

export async function getMyOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: String(req.params.orderId) },
      include: {
        items: true,
        payment: true,
        coupon: { select: { code: true, discountType: true, discountValue: true } },
      },
    });

    if (!order || order.userId !== req.user!.id) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    return sendSuccess(res, { order });
  } catch (err) {
    return next(err);
  }
}

export async function cancelOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.cancelCustomerOrder(
      req.user!.id,
      String(req.params.orderId)
    );
    return sendSuccess(res, { order });
  } catch (err) {
    return next(err);
  }
}

export async function verifyPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.verifyRazorpayPayment(req.user!.id, req.body);
    return sendSuccess(res, { order });
  } catch (err) {
    return next(err);
  }
}

export async function simulatePayment(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.simulateTestPayment(
      req.user!.id,
      req.body.orderId,
      req.body.outcome
    );
    return sendSuccess(res, { order });
  } catch (err) {
    return next(err);
  }
}

export async function razorpayWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const rawBody = req.body as Buffer;
    const signature = req.get("x-razorpay-signature");
    const result = await orderService.handleRazorpayWebhook(rawBody, signature);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
