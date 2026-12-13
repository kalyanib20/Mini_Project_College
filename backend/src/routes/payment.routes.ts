import express, { Router } from "express";
import * as orderController from "../controllers/order.controller";
import { authenticate } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { simulatePaymentSchema, verifyPaymentSchema } from "../validators/order.validator";

const router = Router();

router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  orderController.razorpayWebhook
);

router.post(
  "/verify",
  authenticate,
  validateBody(verifyPaymentSchema),
  orderController.verifyPayment
);

router.post(
  "/simulate",
  authenticate,
  validateBody(simulatePaymentSchema),
  orderController.simulatePayment
);

export default router;
