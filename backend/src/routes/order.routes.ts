import { Router } from "express";
import * as orderController from "../controllers/order.controller";
import { authenticate } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createOrderSchema } from "../validators/order.validator";

const router = Router();

router.use(authenticate);
router.get("/", orderController.listMyOrders);
router.post("/", validateBody(createOrderSchema), orderController.createOrder);
router.get("/:orderId", orderController.getMyOrder);
router.post("/:orderId/cancel", orderController.cancelOrder);

export default router;
