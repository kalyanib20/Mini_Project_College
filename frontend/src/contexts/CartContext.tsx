import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/services/api";
import { getFallbackProducts } from "@/data/fallbackCatalogue";
import type { Cart } from "@/types";
import { useAuth } from "./AuthContext";

interface CartContextValue {
  cart: Cart | null;
  isLoading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number, selectedVariant?: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    setIsLoading(true);
    try {
      const data = await apiFetch<{ cart: Cart }>("/cart");
      setCart(data.cart);
    } catch {
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (productId: string, quantity = 1, selectedVariant = "") => {
      try {
        const data = await apiFetch<{ cart: Cart }>("/cart/items", {
          method: "POST",
          body: JSON.stringify({ productId, quantity, selectedVariant }),
        });
        setCart(data.cart);
      } catch (err) {
        if (err instanceof ApiError && err.code === "BACKEND_OFFLINE") {
          const prod = getFallbackProducts().find((p) => p.id === productId);
          if (!prod) throw err;
          const unitPrice = prod.discountPrice ?? prod.price;
          setCart((prev) => {
            const existing = prev?.items ?? [];
            const idx = existing.findIndex(
              (i) => i.productId === productId && i.selectedVariant === selectedVariant
            );
            const nextItems = [...existing];
            if (idx >= 0) {
              const nextQty = nextItems[idx].quantity + quantity;
              nextItems[idx] = {
                ...nextItems[idx],
                quantity: nextQty,
                lineTotal: nextQty * unitPrice,
              };
            } else {
              nextItems.push({
                id: `preview-${productId}-${selectedVariant}`,
                productId,
                quantity,
                selectedVariant,
                unitPrice,
                originalPrice: prod.price,
                lineTotal: quantity * unitPrice,
                availableStock: prod.inventory?.quantity ?? 10,
                product: {
                  id: prod.id,
                  name: prod.name,
                  slug: prod.slug,
                  brand: prod.brand,
                  isActive: true,
                  image: prod.images[0]?.url ?? null,
                },
              });
            }
            const subtotal = nextItems.reduce((s, i) => s + i.lineTotal, 0);
            const totalItems = nextItems.reduce((s, i) => s + i.quantity, 0);
            const shippingCost = subtotal === 0 || subtotal >= 2999 ? 0 : 149;
            return {
              id: "preview-cart",
              items: nextItems,
              totalItems,
              subtotal,
              shippingCost,
              freeShippingThreshold: 2999,
              total: subtotal + shippingCost,
              stockIssues: [],
            };
          });
          return;
        }
        throw err;
      }
    },
    []
  );

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    try {
      const data = await apiFetch<{ cart: Cart }>(`/cart/items/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      });
      setCart(data.cart);
    } catch (err) {
      if (err instanceof ApiError && err.code === "BACKEND_OFFLINE") {
        setCart((prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.map((i) =>
            i.id === itemId ? { ...i, quantity, lineTotal: quantity * i.unitPrice } : i
          );
          const subtotal = nextItems.reduce((s, i) => s + i.lineTotal, 0);
          const totalItems = nextItems.reduce((s, i) => s + i.quantity, 0);
          const shippingCost = subtotal === 0 || subtotal >= 2999 ? 0 : 149;
          return { ...prev, items: nextItems, totalItems, subtotal, shippingCost, total: subtotal + shippingCost };
        });
        return;
      }
      throw err;
    }
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    try {
      const data = await apiFetch<{ cart: Cart }>(`/cart/items/${itemId}`, {
        method: "DELETE",
      });
      setCart(data.cart);
    } catch (err) {
      if (err instanceof ApiError && err.code === "BACKEND_OFFLINE") {
        setCart((prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.filter((i) => i.id !== itemId);
          const subtotal = nextItems.reduce((s, i) => s + i.lineTotal, 0);
          const totalItems = nextItems.reduce((s, i) => s + i.quantity, 0);
          const shippingCost = subtotal === 0 || subtotal >= 2999 ? 0 : 149;
          return { ...prev, items: nextItems, totalItems, subtotal, shippingCost, total: subtotal + shippingCost };
        });
        return;
      }
      throw err;
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      const data = await apiFetch<{ cart: Cart }>("/cart", {
        method: "DELETE",
      });
      setCart(data.cart);
    } catch (err) {
      if (err instanceof ApiError && err.code === "BACKEND_OFFLINE") {
        setCart(null);
        return;
      }
      throw err;
    }
  }, []);

  return (
    <CartContext.Provider
      value={{ cart, isLoading, refreshCart, addToCart, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
