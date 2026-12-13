import { Router } from "express";
import * as adminController from "../controllers/admin.controller";
import { authenticate, requireRole } from "../middleware/auth";
import { uploadImage } from "../middleware/upload";
import { validateBody } from "../middleware/validate";
import {
  adminBrandSchema,
  adminCategorySchema,
  adminCouponSchema,
  adminOrderStatusSchema,
  adminProductSchema,
  adminUserUpdateSchema,
} from "../validators/admin.validator";

const router = Router();

router.use(authenticate, requireRole("ADMIN"));

router.get("/dashboard", adminController.getDashboardStats);
router.post("/upload", uploadImage.single("image"), adminController.uploadProductImage);

router.get("/products", adminController.listAdminProducts);
router.post("/products", validateBody(adminProductSchema), adminController.createProduct);
router.put(
  "/products/:productId",
  validateBody(adminProductSchema),
  adminController.updateProduct
);
router.delete("/products/:productId", adminController.deleteProduct);

router.get("/categories", adminController.listCategories);
router.post(
  "/categories",
  validateBody(adminCategorySchema),
  adminController.createCategory
);

router.get("/brands", adminController.listAdminBrands);
router.post("/brands", validateBody(adminBrandSchema), adminController.createBrand);
router.put("/brands/:brandId", validateBody(adminBrandSchema), adminController.updateBrand);
router.delete("/brands/:brandId", adminController.deleteBrand);

router.get("/orders", adminController.listOrders);
router.patch(
  "/orders/:orderId/status",
  validateBody(adminOrderStatusSchema),
  adminController.updateOrderStatus
);

router.get("/customers", adminController.listCustomers);
router.patch(
  "/customers/:userId",
  validateBody(adminUserUpdateSchema),
  adminController.updateCustomer
);

router.get("/coupons", adminController.listCoupons);
router.post("/coupons", validateBody(adminCouponSchema), adminController.createCoupon);
router.delete("/coupons/:couponId", adminController.deleteCoupon);

export default router;
