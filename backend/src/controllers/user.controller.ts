import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AppError, sendSuccess } from "../utils/apiResponse";

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        fullName: req.body.fullName,
        phone: req.body.phone || null,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}

export async function listAddresses(req: Request, res: Response, next: NextFunction) {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return sendSuccess(res, { addresses });
  } catch (err) {
    return next(err);
  }
}

export async function createAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const address = await prisma.$transaction(async (tx) => {
      if (req.body.isDefault) {
        await tx.address.updateMany({
          where: { userId: req.user!.id },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: {
          ...req.body,
          line2: req.body.line2 || null,
          userId: req.user!.id,
        },
      });
    });
    return sendSuccess(res, { address }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const existing = await prisma.address.findUnique({
      where: { id: String(req.params.addressId) },
    });
    if (!existing || existing.userId !== req.user!.id) {
      throw new AppError(404, "ADDRESS_NOT_FOUND", "Address not found.");
    }

    const address = await prisma.$transaction(async (tx) => {
      if (req.body.isDefault) {
        await tx.address.updateMany({
          where: { userId: req.user!.id },
          data: { isDefault: false },
        });
      }
      return tx.address.update({
        where: { id: existing.id },
        data: {
          ...req.body,
          line2: req.body.line2 || null,
        },
      });
    });
    return sendSuccess(res, { address });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const existing = await prisma.address.findUnique({
      where: { id: String(req.params.addressId) },
    });
    if (!existing || existing.userId !== req.user!.id) {
      throw new AppError(404, "ADDRESS_NOT_FOUND", "Address not found.");
    }
    await prisma.address.delete({ where: { id: existing.id } });
    return sendSuccess(res, { message: "Address deleted." });
  } catch (err) {
    return next(err);
  }
}

export async function subscribeNewsletter(req: Request, res: Response, next: NextFunction) {
  try {
    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email: req.body.email },
      update: {},
      create: { email: req.body.email },
    });
    return sendSuccess(res, { subscriber }, 201);
  } catch (err) {
    return next(err);
  }
}
