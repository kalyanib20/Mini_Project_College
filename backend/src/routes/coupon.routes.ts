import { Router } from "express";
import * as orderController from "../controllers/order.controller";
import { authenticate } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { validateCouponSchema } from "../validators/order.validator";

const router = Router();

router.post(
  "/validate",
  authenticate,
  validateBody(validateCouponSchema),
  orderController.validateCoupon
);

export default router;
