import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { authenticate } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import {
  addressBodySchema,
  newsletterSchema,
  updateProfileSchema,
} from "../validators/user.validator";

const router = Router();

router.post(
  "/newsletter",
  validateBody(newsletterSchema),
  userController.subscribeNewsletter
);

router.use(authenticate);
router.patch("/profile", validateBody(updateProfileSchema), userController.updateProfile);
router.get("/addresses", userController.listAddresses);
router.post("/addresses", validateBody(addressBodySchema), userController.createAddress);
router.patch(
  "/addresses/:addressId",
  validateBody(addressBodySchema),
  userController.updateAddress
);
router.delete("/addresses/:addressId", userController.deleteAddress);

export default router;
