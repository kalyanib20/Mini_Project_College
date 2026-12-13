import { Router } from "express";
import * as productController from "../controllers/product.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/mine", authenticate, productController.getMyReviews);
router.delete("/:reviewId", authenticate, productController.removeReview);

export default router;
