import { Router } from "express";
import { prisma } from "../config/prisma";
import { authenticate } from "../middleware/auth";
import { AppError, sendSuccess } from "../utils/apiResponse";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const brands = await prisma.brand.findMany({
      where: { isActive: true },
      orderBy: [{ categoryGroup: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    });
    return sendSuccess(res, { brands });
  } catch (err) {
    return next(err);
  }
});

router.get("/:slug", authenticate, async (req, res, next) => {
  try {
    const slug = String(req.params.slug).toLowerCase();
    const brand = await prisma.brand.findFirst({
      where: {
        isActive: true,
        OR: [{ slug }, { name: { equals: slug, mode: "insensitive" } }],
      },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    });
    if (!brand) {
      return next(new AppError(404, "BRAND_NOT_FOUND", "Brand not found."));
    }
    return sendSuccess(res, { brand });
  } catch (err) {
    return next(err);
  }
});

export default router;
