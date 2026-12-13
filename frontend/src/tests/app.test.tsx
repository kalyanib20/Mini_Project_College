import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ProductCard } from "@/components/products/ProductCard";
import { ClosingTiles } from "@/components/ui/closing-tiles-sphere";
import { InfiniteGallery } from "@/components/ui/infinite-gallery";
import { ToastProvider } from "@/components/ui/toast";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { FALLBACK_BRANDS, FALLBACK_CATEGORIES, getFallbackProducts, queryFallbackProducts } from "@/data/fallbackCatalogue";
import type { Product } from "@/types";
import { formatINR, getDiscountPercent } from "@/utils/format";

const sampleProduct: Product = {
  id: "prod_1",
  name: "Nexora Studio ANC Headphones",
  slug: "nexora-studio-anc-headphones",
  brand: "NEXORA Audio",
  description: "Reference wireless headphones.",
  price: 18999,
  discountPrice: 15999,
  sku: "NXR-AUD-001",
  categoryId: "cat_1",
  images: [{ id: "img_1", url: "https://example.com/hp.jpg", sortOrder: 0, isPrimary: true }],
  inventory: { quantity: 10, reserved: 0 },
  isFeatured: true,
  isTrending: false,
  isBestSeller: true,
  isNewArrival: false,
  isActive: true,
  avgRating: 4.8,
  reviewCount: 12,
  soldCount: 50,
};

describe("NEXORA Frontend Unit Tests", () => {
  it("formats INR currency and calculates discount percentage", () => {
    expect(formatINR(15999)).toContain("15,999");
    expect(getDiscountPercent(1000, 800)).toBe(20);
    expect(getDiscountPercent(1000, null)).toBe(0);
  });

  it("renders ClosingTiles 21st.dev component with customized title and CTA", () => {
    render(
      <ClosingTiles
        title="Curated Objects for Everyday Living"
        ctaLabel="Explore Full Catalogue"
        ctaSub="NEXORA · Season 04"
        href="/products"
      />
    );
    expect(screen.getByText("Curated Objects for Everyday Living")).toBeInTheDocument();
    expect(screen.getByText("Explore Full Catalogue")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/products");
  });

  it("renders ProductCard with discount badge and price", () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <MemoryRouter>
                <ProductCard product={sampleProduct} />
              </MemoryRouter>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    );
    expect(screen.getByText("Nexora Studio ANC Headphones")).toBeInTheDocument();
    expect(screen.getByText("-16%")).toBeInTheDocument();
    expect(screen.getByText("NEXORA Audio")).toBeInTheDocument();
  });

  it("provides 3,300 unique products (100 per brand across 33 brands) and paginated queries", () => {
    const all = getFallbackProducts();
    expect(all.length).toBe(3300);
    expect(FALLBACK_CATEGORIES.length).toBe(5);
    expect(FALLBACK_BRANDS.length).toBe(33);

    const uniqueNames = new Set(all.map((p) => p.name));
    const uniqueSkus = new Set(all.map((p) => p.sku));
    expect(uniqueNames.size).toBe(3300);
    expect(uniqueSkus.size).toBe(3300);

    for (const br of FALLBACK_BRANDS) {
      expect(br._count?.products).toBeGreaterThanOrEqual(100);
    }

    const nikePage = queryFallbackProducts({ brand: "nike", page: 1, limit: 12 });
    expect(nikePage.pagination.total).toBe(100);
    expect(nikePage.items.length).toBe(12);

    const { container } = render(
      <InfiniteGallery
        items={all.slice(0, 6).map((p) => ({
          src: p.images[0].url,
          alt: p.name,
          title: p.name,
        }))}
      />
    );
    expect(container.firstChild).toBeTruthy();
  });
});
