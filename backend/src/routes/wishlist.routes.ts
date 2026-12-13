import { Router } from "express";
import * as cartController from "../controllers/cart.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/", cartController.getWishlist);
router.post("/:productId", cartController.toggleWishlistItem);

export default router;
