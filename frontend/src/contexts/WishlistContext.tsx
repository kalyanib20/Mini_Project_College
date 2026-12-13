import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/services/api";
import { getFallbackProducts } from "@/data/fallbackCatalogue";
import type { Product } from "@/types";
import { useAuth } from "./AuthContext";

interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
}

interface WishlistContextValue {
  items: WishlistItem[];
  savedIds: Set<string>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    try {
      const data = await apiFetch<{ items: WishlistItem[] }>("/wishlist");
      setItems(data.items);
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    void refreshWishlist();
  }, [refreshWishlist]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      try {
        const data = await apiFetch<{ saved: boolean }>(`/wishlist/${productId}`, {
          method: "POST",
        });
        await refreshWishlist();
        return data.saved;
      } catch (err) {
        if (err instanceof ApiError && err.code === "BACKEND_OFFLINE") {
          let isNowSaved = false;
          setItems((prev) => {
            const exists = prev.some((i) => i.productId === productId);
            if (exists) {
              isNowSaved = false;
              return prev.filter((i) => i.productId !== productId);
            }
            const prod = getFallbackProducts().find((p) => p.id === productId);
            if (!prod) return prev;
            isNowSaved = true;
            return [...prev, { id: `wish-${productId}`, productId, product: prod }];
          });
          return isNowSaved;
        }
        throw err;
      }
    },
    [refreshWishlist]
  );

  const savedIds = new Set(items.map((i) => i.productId));

  return (
    <WishlistContext.Provider value={{ items, savedIds, toggleWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
