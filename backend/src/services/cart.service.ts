import { prisma } from "../config/prisma";
import { AppError } from "../utils/apiResponse";

export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 149;
export const EXPRESS_SHIPPING_FEE = 299;

export async function getCartForUser(userId: string) {
  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          product: {
            include: {
              images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
              inventory: { select: { quantity: true, reserved: true } },
            },
          },
        },
      },
    },
  });

  let subtotal = 0;
  let totalItems = 0;
  const stockIssues: { itemId: string; productName: string; available: number; requested: number }[] = [];

  const items = cart.items.map((item) => {
    const effectivePrice = item.product.discountPrice ?? item.product.price;
    const available = Math.max(0, (item.product.inventory?.quantity ?? 0) - (item.product.inventory?.reserved ?? 0));
    const lineTotal = effectivePrice * item.quantity;
    subtotal += lineTotal;
    totalItems += item.quantity;

    if (!item.product.isActive || available < item.quantity) {
      stockIssues.push({
        itemId: item.id,
        productName: item.product.name,
        available,
        requested: item.quantity,
      });
    }

    return {
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      selectedVariant: item.selectedVariant,
      unitPrice: effectivePrice,
      originalPrice: item.product.price,
      lineTotal,
      availableStock: available,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        brand: item.product.brand,
        isActive: item.product.isActive,
        image: item.product.images[0]?.url ?? null,
      },
    };
  });

  const shippingCost =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  return {
    id: cart.id,
    items,
    totalItems,
    subtotal,
    shippingCost,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    total: subtotal + shippingCost,
    stockIssues,
  };
}

export async function addCartItem(
  userId: string,
  input: { productId: string; quantity: number; selectedVariant: string }
) {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    include: { inventory: true },
  });

  if (!product || !product.isActive) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found or unavailable.");
  }

  const available = Math.max(
    0,
    (product.inventory?.quantity ?? 0) - (product.inventory?.reserved ?? 0)
  );
  if (available < input.quantity) {
    throw new AppError(
      400,
      "INSUFFICIENT_STOCK",
      `Only ${available} unit(s) of ${product.name} are available.`
    );
  }

  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_selectedVariant: {
        cartId: cart.id,
        productId: input.productId,
        selectedVariant: input.selectedVariant,
      },
    },
  });

  const nextQty = (existing?.quantity ?? 0) + input.quantity;
  if (nextQty > available) {
    throw new AppError(
      400,
      "INSUFFICIENT_STOCK",
      `Cannot add more. Only ${available} unit(s) available in stock.`
    );
  }

  await prisma.cartItem.upsert({
    where: {
      cartId_productId_selectedVariant: {
        cartId: cart.id,
        productId: input.productId,
        selectedVariant: input.selectedVariant,
      },
    },
    update: { quantity: nextQty },
    create: {
      cartId: cart.id,
      productId: input.productId,
      quantity: input.quantity,
      selectedVariant: input.selectedVariant,
    },
  });

  return getCartForUser(userId);
}

export async function updateCartItemQuantity(
  userId: string,
  itemId: string,
  quantity: number
) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: {
      cart: { select: { userId: true } },
      product: { include: { inventory: true } },
    },
  });

  if (!item || item.cart.userId !== userId) {
    throw new AppError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
  }

  const available = Math.max(
    0,
    (item.product.inventory?.quantity ?? 0) - (item.product.inventory?.reserved ?? 0)
  );

  if (quantity > available) {
    throw new AppError(
      400,
      "INSUFFICIENT_STOCK",
      `Only ${available} unit(s) of ${item.product.name} available.`
    );
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  return getCartForUser(userId);
}

export async function removeCartItem(userId: string, itemId: string) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: { select: { userId: true } } },
  });

  if (!item || item.cart.userId !== userId) {
    throw new AppError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  return getCartForUser(userId);
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
  return getCartForUser(userId);
}
