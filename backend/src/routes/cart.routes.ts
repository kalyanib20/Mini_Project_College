import { Router } from "express";
import * as cartController from "../controllers/cart.controller";
import { authenticate } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { addToCartSchema, updateCartItemSchema } from "../validators/order.validator";

const router = Router();

router.use(authenticate);
router.get("/", cartController.getCart);
router.post("/items", validateBody(addToCartSchema), cartController.addToCart);
router.patch("/items/:itemId", validateBody(updateCartItemSchema), cartController.updateCartItem);
router.delete("/items/:itemId", cartController.deleteCartItem);
router.delete("/", cartController.clearCart);

export default router;
