import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FALLBACK_BRANDS,
  FALLBACK_CATEGORIES,
  queryFallbackProducts,
} from "@/data/fallbackCatalogue";
import { apiFetch } from "@/services/api";
import type { Brand, Category, Product } from "@/types";

const COLOR_FILTERS = ["Black", "White", "Blue", "Red", "Green", "Grey", "Beige", "Brown", "Purple"];
const SIZE_FILTERS = ["S", "M", "L", "XL", "UK 7", "UK 8", "UK 9", "256GB", "512GB", "42mm", "500ml", "1000ml"];

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brandList, setBrandList] = useState<Brand[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const page = Number(searchParams.get("page") || "1");
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const color = searchParams.get("color") || "";
  const size = searchParams.get("size") || "";
  const minRating = searchParams.get("minRating") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const discounted = searchParams.get("discounted") || "";
  const sort = searchParams.get("sort") || "newest";
  const featured = searchParams.get("featured") || "";
  const trending = searchParams.get("trending") || "";
  const bestSeller = searchParams.get("bestSeller") || "";
  const newArrival = searchParams.get("newArrival") || "";

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    void apiFetch<{ categories: Category[] }>("/categories")
      .then((res) => setCategories(res.categories))
      .catch(() => setCategories(FALLBACK_CATEGORIES));

    void apiFetch<{ brands: Brand[] }>("/brands")
      .then((res) => setBrandList(res.brands))
      .catch(() => setBrandList(FALLBACK_BRANDS));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "12");
    params.set("sort", sort);
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (brand) params.set("brand", brand);
    if (color) params.set("color", color);
    if (size) params.set("size", size);
    if (minRating) params.set("minRating", minRating);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (discounted) params.set("discounted", discounted);
    if (featured) params.set("featured", featured);
    if (trending) params.set("trending", trending);
    if (bestSeller) params.set("bestSeller", bestSeller);
    if (newArrival) params.set("newArrival", newArrival);

    apiFetch<{
      items: Product[];
      brands: string[];
      pagination: { total: number; totalPages: number };
    }>(`/products?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setProducts(data.items);
        setBrands(data.brands);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
      })
      .catch(() => {
        if (!active) return;
        const fb = queryFallbackProducts({
          page,
          limit: 12,
          search: search || undefined,
          category: category || undefined,
          brand: brand || undefined,
          color: color || undefined,
          size: size || undefined,
          minRating: minRating ? Number(minRating) : undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          discounted: discounted || undefined,
          featured: featured || undefined,
          trending: trending || undefined,
          bestSeller: bestSeller || undefined,
          newArrival: newArrival || undefined,
          sort,
        });
        setProducts(fb.items);
        setBrands(fb.brands);
        setTotalPages(fb.pagination.totalPages);
        setTotalCount(fb.pagination.total);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, category, brand, color, size, minRating, minPrice, maxPrice, discounted, sort, featured, trending, bestSeller, newArrival]);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    setSearchParams(next);
    if (key === "page") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const clearFilters = () => {
    setLocalSearch("");
    setSearchParams({});
  };

  const activeBrandObj = brand
    ? brandList.find((b) => b.name.toLowerCase() === brand.toLowerCase() || b.slug === brand.toLowerCase())
    : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {activeBrandObj && (
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9a5b25]">
              {activeBrandObj.categoryGroup} · Official Brand Collection
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#14151a]">
              {activeBrandObj.name}
            </h2>
            {activeBrandObj.description && (
              <p className="mt-1 text-sm text-[#646775]">{activeBrandObj.description}</p>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => updateFilter("brand", "")}>
            All Brands
          </Button>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 border-b border-[#e3e5ea] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#14151a]">
            Marketplace Catalogue
          </h1>
          <p className="mt-1 text-sm text-[#646775]">
            {totalCount.toLocaleString("en-IN")} curated item{totalCount === 1 ? "" : "s"} · {categories.length} categories · {brandList.length || brands.length} brands
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateFilter("search", localSearch.trim());
            }}
            className="relative flex-1 sm:w-64 sm:flex-initial"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646775]" />
            <Input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search products, brands, SKU..."
              aria-label="Search catalogue"
              className="pl-9"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            aria-label="Sort products"
            className="h-10 rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm text-[#14151a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14151a]"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#14151a]">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </h2>
            {(search || category || brand || color || size || minRating || minPrice || maxPrice || discounted || featured || trending || bestSeller || newArrival) && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#9a5b25] hover:underline"
              >
                <X className="h-3 w-3" /> Reset
              </button>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
              Category
            </h3>
            <div className="mt-2.5 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => updateFilter("category", "")}
                className={`rounded-lg px-2.5 py-1.5 text-left text-sm ${
                  !category ? "bg-[#14151a] text-white" : "text-[#14151a] hover:bg-[#f7f7f9]"
                }`}
              >
                All Categories
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => updateFilter("category", c.slug)}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm ${
                    category === c.slug
                      ? "bg-[#14151a] text-white"
                      : "text-[#14151a] hover:bg-[#f7f7f9]"
                  }`}
                >
                  <span>{c.name}</span>
                  <span className="text-xs opacity-70">{c._count?.products ?? 0}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
              Brand ({brands.length})
            </h3>
            <select
              value={brand}
              onChange={(e) => updateFilter("brand", e.target.value)}
              aria-label="Filter by brand"
              className="mt-2 h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
              Color
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {COLOR_FILTERS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateFilter("color", color === c ? "" : c)}
                  className={`rounded-full border px-2.5 py-1 text-xs ${
                    color === c
                      ? "border-[#14151a] bg-[#14151a] text-white"
                      : "border-[#e3e5ea] bg-white text-[#14151a] hover:bg-[#f7f7f9]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
              Size / Variant
            </h3>
            <select
              value={size}
              onChange={(e) => updateFilter("size", e.target.value)}
              aria-label="Filter by size or variant"
              className="mt-2 h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
            >
              <option value="">All Sizes & Variants</option>
              {SIZE_FILTERS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
              Customer Rating
            </h3>
            <select
              value={minRating}
              onChange={(e) => updateFilter("minRating", e.target.value)}
              aria-label="Filter by minimum rating"
              className="mt-2 h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
            >
              <option value="">All Ratings</option>
              <option value="4.5">4.5★ & above</option>
              <option value="4">4.0★ & above</option>
            </select>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
              Price Range (₹)
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Input
                type="number"
                min={0}
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateFilter("minPrice", e.target.value)}
                aria-label="Minimum price"
              />
              <Input
                type="number"
                min={0}
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateFilter("maxPrice", e.target.value)}
                aria-label="Maximum price"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#14151a]">
            <input
              type="checkbox"
              checked={discounted === "true"}
              onChange={(e) => updateFilter("discounted", e.target.checked ? "true" : "")}
            />
            Discounted items only
          </label>
        </aside>

        <div>
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#e3e5ea] bg-[#f7f7f9] px-6 py-16 text-center">
              <p className="font-display text-lg font-semibold text-[#14151a]">
                No matching products found
              </p>
              <p className="mt-1 max-w-sm text-sm text-[#646775]">
                Try adjusting your search query, price range, color, or brand filters.
              </p>
              <Button variant="outline" className="mt-5" onClick={clearFilters}>
                Clear all filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateFilter("page", String(page - 1))}
                  >
                    Previous
                  </Button>
                  <span className="px-3 text-sm text-[#646775]">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateFilter("page", String(page + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
