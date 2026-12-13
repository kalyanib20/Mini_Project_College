import { Router } from "express";
import * as productController from "../controllers/product.controller";
import { authenticate } from "../middleware/auth";
import { validateBody, validateQuery } from "../middleware/validate";
import { createReviewSchema, productListQuerySchema } from "../validators/product.validator";

const router = Router();

router.use(authenticate);
router.get("/", validateQuery(productListQuerySchema), productController.listProducts);
router.get("/:slugOrId", productController.getProduct);
router.post(
  "/:productId/reviews",
  validateBody(createReviewSchema),
  productController.createOrUpdateReview
);

export default router;
