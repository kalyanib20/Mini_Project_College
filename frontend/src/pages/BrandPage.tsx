import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Search, Sparkles, Tag, TrendingUp } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FALLBACK_BRANDS, queryFallbackProducts } from "@/data/fallbackCatalogue";
import { apiFetch } from "@/services/api";
import type { Brand, Product } from "@/types";

const COLORS = ["Black", "White", "Blue", "Red", "Green", "Grey", "Beige", "Brown", "Purple"];

export function BrandPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [brand, setBrand] = useState<Brand | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const page = Number(searchParams.get("page") || "1");
  const tab = searchParams.get("tab") || "all";
  const search = searchParams.get("search") || "";
  const subcategory = searchParams.get("subcategory") || "";
  const color = searchParams.get("color") || "";
  const minRating = searchParams.get("minRating") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "popular";
  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    apiFetch<{ brand: Brand }>(`/brands/${slug}`)
      .then((res) => {
        if (active) setBrand(res.brand);
      })
      .catch(() => {
        if (!active) return;
        const found =
          FALLBACK_BRANDS.find((b) => b.slug === slug || b.name.toLowerCase() === slug.toLowerCase()) ??
          null;
        setBrand(found);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    params.set("brand", slug);
    params.set("page", String(page));
    params.set("limit", "12");
    params.set("sort", tab === "discounted" && sort === "popular" ? "discount" : sort);
    if (search) params.set("search", search);
    if (subcategory) params.set("subcategory", subcategory);
    if (color) params.set("color", color);
    if (minRating) params.set("minRating", minRating);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (tab === "popular") params.set("sort", "popular");
    if (tab === "new") params.set("newArrival", "true");
    if (tab === "discounted") params.set("discounted", "true");

    apiFetch<{
      items: Product[];
      pagination: { total: number; totalPages: number };
    }>(`/products?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setProducts(data.items);
        setTotalCount(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
        const fbSubs = queryFallbackProducts({ brand: slug, limit: 1 }).subcategories;
        setSubcategories(fbSubs);
      })
      .catch(() => {
        if (!active) return;
        const fb = queryFallbackProducts({
          brand: slug,
          page,
          limit: 12,
          search: search || undefined,
          subcategory: subcategory || undefined,
          color: color || undefined,
          minRating: minRating ? Number(minRating) : undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          discounted: tab === "discounted" ? "true" : undefined,
          newArrival: tab === "new" ? "true" : undefined,
          sort: tab === "popular" ? "popular" : sort,
        });
        setProducts(fb.items);
        setSubcategories(fb.subcategories);
        setTotalCount(fb.pagination.total);
        setTotalPages(fb.pagination.totalPages);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, page, tab, search, subcategory, color, minRating, minPrice, maxPrice, sort]);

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

  if (!brand && !loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#14151a]">Brand not found</h1>
        <Button className="mt-6" asChild>
          <Link to="/products">Browse All Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Brand Visual Banner */}
      <section className="border-b border-[#e3e5ea] bg-[#14151a] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Brands & Products
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="space-y-3">
              <Badge variant="accent">{brand?.categoryGroup ?? "Official Collection"}</Badge>
              <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                {brand?.name ?? slug}
              </h1>
              {brand?.description && (
                <p className="max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                  {brand.description}
                </p>
              )}
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-right backdrop-blur-xs">
              <p className="text-xs uppercase tracking-wider text-white/60">Collection Size</p>
              <p className="mt-1 font-display text-2xl font-bold">{totalCount} Products</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { id: "all", label: "All Products", icon: null },
              { id: "popular", label: "Popular", icon: <TrendingUp className="h-3.5 w-3.5" /> },
              { id: "new", label: "New Arrivals", icon: <Sparkles className="h-3.5 w-3.5" /> },
              { id: "discounted", label: "Discounted", icon: <Tag className="h-3.5 w-3.5" /> },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updateFilter("tab", t.id === "all" ? "" : t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  tab === t.id
                    ? "bg-white text-[#14151a]"
                    : "border border-white/20 text-white/85 hover:bg-white/10"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filters & Products Grid */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateFilter("search", localSearch.trim());
            }}
            className="relative w-full sm:w-72"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646775]" />
            <Input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder={`Search in ${brand?.name ?? "brand"}...`}
              className="pl-9"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2.5">
            {subcategories.length > 0 && (
              <select
                value={subcategory}
                onChange={(e) => updateFilter("subcategory", e.target.value)}
                aria-label="Filter by subcategory"
                className="h-10 rounded-lg border border-[#e3e5ea] bg-white px-3 text-xs font-medium"
              >
                <option value="">All Subcategories</option>
                {subcategories.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            )}

            <select
              value={color}
              onChange={(e) => updateFilter("color", e.target.value)}
              aria-label="Filter by color"
              className="h-10 rounded-lg border border-[#e3e5ea] bg-white px-3 text-xs font-medium"
            >
              <option value="">All Colors</option>
              {COLORS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={minRating}
              onChange={(e) => updateFilter("minRating", e.target.value)}
              aria-label="Filter by rating"
              className="h-10 rounded-lg border border-[#e3e5ea] bg-white px-3 text-xs font-medium"
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ & up</option>
              <option value="4">4.0★ & up</option>
            </select>

            <select
              value={sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              aria-label="Sort brand products"
              className="h-10 rounded-lg border border-[#e3e5ea] bg-white px-3 text-xs font-medium"
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount">Biggest Discount</option>
            </select>
          </div>
        </div>

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#e3e5ea] bg-[#f7f7f9] p-12 text-center">
            <p className="font-semibold text-[#14151a]">No products match these filters</p>
            <Button variant="outline" className="mt-4" onClick={() => setSearchParams({})}>
              Reset Brand Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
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
  );
}
