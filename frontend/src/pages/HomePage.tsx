import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClosingTiles } from "@/components/ui/closing-tiles-sphere";
import { InfiniteGallery, type GalleryItem } from "@/components/ui/infinite-gallery";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/services/api";
import {
  FALLBACK_BRANDS,
  FALLBACK_CATEGORIES,
  queryFallbackProducts,
} from "@/data/fallbackCatalogue";
import type { Brand, Category, Product } from "@/types";

const TESTIMONIALS = [
  {
    name: "Kabir Verma",
    role: "Product Designer, Bengaluru",
    quote:
      "The Nexora Studio ANC headphones feel like precision studio hardware. Zero clutter, crisp acoustics, and next-day delivery.",
  },
  {
    name: "Ananya Iyer",
    role: "Software Architect, Mumbai",
    quote:
      "My entire desk setup—from the Kinetix 75% keyboard to the Lumen lamp—came from NEXORA. Build quality is unmatched.",
  },
  {
    name: "Devansh Kulkarni",
    role: "Creative Director, Pune",
    quote:
      "Seamless checkout, transparent stock status, and thoughtful packaging. Easily my favorite curated hardware store.",
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [activeBrandGroup, setActiveBrandGroup] = useState<string>("All");
  const [heroTab, setHeroTab] = useState<"all" | "fashion" | "electronics" | "watches" | "beauty">("all");
  const [totalCatalogueCount, setTotalCatalogueCount] = useState<number>(3300);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [submittingNews, setSubmittingNews] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [catRes, brandRes] = await Promise.all([
          apiFetch<{ categories: Category[] }>("/categories"),
          apiFetch<{ brands: Brand[] }>("/brands"),
        ]);
        if (!active) return;
        setCategories(catRes.categories);
        setBrands(brandRes.brands);
        const brandTotal = brandRes.brands.reduce((s, b) => s + (b._count?.products ?? 0), 0);
        if (brandTotal > 0) setTotalCatalogueCount(brandTotal);

        try {
          const [featRes, trendRes, bestRes, newRes] = await Promise.all([
            apiFetch<{ items: Product[] }>("/products?featured=true&limit=4"),
            apiFetch<{ items: Product[] }>("/products?trending=true&limit=4"),
            apiFetch<{ items: Product[] }>("/products?bestSeller=true&limit=4"),
            apiFetch<{ items: Product[] }>("/products?newArrival=true&limit=4"),
          ]);
          if (!active) return;
          setFeatured(featRes.items);
          setTrending(trendRes.items);
          setBestSellers(bestRes.items);
          setNewArrivals(newRes.items);
        } catch {
          if (!active) return;
          setFeatured(queryFallbackProducts({ featured: "true", limit: 4 }).items);
          setTrending(queryFallbackProducts({ trending: "true", limit: 4 }).items);
          setBestSellers(queryFallbackProducts({ bestSeller: "true", limit: 4 }).items);
          setNewArrivals(queryFallbackProducts({ newArrival: "true", limit: 4 }).items);
        }
      } catch {
        if (!active) return;
        setCategories(FALLBACK_CATEGORIES);
        setBrands(FALLBACK_BRANDS);
        setTotalCatalogueCount(3300);
        setFeatured(queryFallbackProducts({ featured: "true", limit: 4 }).items);
        setTrending(queryFallbackProducts({ trending: "true", limit: 4 }).items);
        setBestSellers(queryFallbackProducts({ bestSeller: "true", limit: 4 }).items);
        setNewArrivals(queryFallbackProducts({ newArrival: "true", limit: 4 }).items);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const heroShowcasePool = (() => {
    const catMap: Record<string, string | undefined> = {
      all: undefined,
      fashion: "fashion-clothing",
      electronics: "electronics",
      watches: "watches-accessories",
      beauty: "beauty-personal-care",
    };
    const items = queryFallbackProducts({
      category: catMap[heroTab],
      featured: heroTab === "all" ? "true" : undefined,
      limit: 4,
    }).items;
    return items.slice(0, 4);
  })();

  const galleryItems: GalleryItem[] = brands.slice(0, 32).map((br) => ({
    src: br.logoUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    alt: `${br.name} — ${br.categoryGroup}`,
    title: br.name,
    caption: `${br.categoryGroup} · ${br._count?.products ?? 100}+ products · ${br.description || ""}`,
    brandSlug: br.slug,
  }));

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      await apiFetch("/users/newsletter", {
        method: "POST",
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      toast({
        title: "Subscribed to NEXORA",
        description: "You will receive early access to drops and seasonal releases.",
        variant: "success",
      });
      setNewsletterEmail("");
    } catch (err) {
      toast({
        title: "Subscription failed",
        description: err instanceof Error ? err.message : "Please enter a valid email.",
        variant: "error",
      });
    } finally {
      setSubmittingNews(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#e3e5ea] bg-[#f7f7f9]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="space-y-6">
            <Badge variant="accent" className="gap-1.5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Season 04 · Curated Industrial Objects
            </Badge>
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#14151a] sm:text-5xl lg:text-6xl">
              Precision gear for modern living.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#646775] sm:text-lg">
              Discover tactile workspace hardware, reference acoustics, and architectural everyday carry crafted to endure.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to="/products">
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/products?sort=popular">Explore Best Sellers</Link>
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 text-xs text-[#646775]">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#14151a]" />
                Free shipping ₹2,999+
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#14151a]" />
                Verified Checkout
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#14151a]" />
                30-Day Returns
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
                Live Multi-Brand Drops
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: "Featured" },
                  { id: "fashion", label: "Fashion" },
                  { id: "electronics", label: "Tech" },
                  { id: "watches", label: "Watches" },
                  { id: "beauty", label: "Beauty" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setHeroTab(t.id as typeof heroTab)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      heroTab === t.id
                        ? "bg-[#14151a] text-white"
                        : "border border-[#e3e5ea] bg-white text-[#646775] hover:text-[#14151a]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {heroShowcasePool.map((item, idx) => {
                const effPrice = item.discountPrice ?? item.price;
                return (
                  <Link
                    key={item.id}
                    to={`/products/${item.slug}`}
                    className={`group relative overflow-hidden rounded-2xl border border-[#e3e5ea] bg-white p-2.5 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#14151a]/40 hover:shadow-xl ${
                      idx % 2 === 0 ? "animate-nexora-float" : "animate-nexora-float-delayed mt-3"
                    }`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f7f7f9]">
                      <img
                        src={item.images[0]?.url}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#14151a] shadow-xs transition-transform duration-300 group-hover:scale-105">
                        {item.brand}
                      </span>
                      <span className="pointer-events-none absolute bottom-2 right-2 translate-y-2 rounded-full bg-[#9a5b25] px-2.5 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        View →
                      </span>
                    </div>
                    <div className="mt-2.5 px-1">
                      <p className="truncate font-display text-xs font-semibold text-[#14151a] group-hover:text-[#9a5b25] transition-colors">
                        {item.name}
                      </p>
                      <div className="mt-0.5 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#14151a]">
                          ₹{effPrice.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[11px] text-[#646775]">
                          {item.subcategory}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Animated Multi-Product & Brand Marquee Strip */}
      <section className="overflow-hidden border-b border-[#e3e5ea] bg-[#14151a] py-4 text-white">
        <div className="animate-nexora-marquee flex items-center gap-4">
          {[...featured, ...trending, ...bestSellers, ...featured, ...trending, ...bestSellers]
            .filter(Boolean)
            .map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                to={`/products/${item.slug}`}
                className="group flex shrink-0 items-center gap-3 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 pr-4 transition-all hover:border-white/40 hover:bg-white/15"
              >
                <img
                  src={item.images[0]?.url}
                  alt={item.name}
                  className="h-8 w-8 rounded-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="text-left">
                  <p className="text-xs font-semibold text-white">{item.name}</p>
                  <p className="text-[10px] text-white/65">
                    {item.brand} · ₹{(item.discountPrice ?? item.price).toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      {/* Live Catalogue Metrics Strip */}
      <section className="border-b border-[#e3e5ea] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:grid-cols-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-[#f7f7f9] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#646775]">Collections</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#14151a]">{categories.length}</p>
          </div>
          <div className="rounded-xl bg-[#f7f7f9] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#646775]">Unique Products</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#14151a]">
              {totalCatalogueCount.toLocaleString("en-IN")}+
            </p>
          </div>
          <div className="rounded-xl bg-[#f7f7f9] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#646775]">Official Brands</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#14151a]">{brands.length}</p>
          </div>
          <div className="rounded-xl bg-[#f7f7f9] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#646775]">Per Brand</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#14151a]">
              100+ <span className="text-sm font-normal text-[#646775]">varieties</span>
            </p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#14151a]">
              Shop by Category & Collection
            </h2>
            <p className="mt-1 text-sm text-[#646775]">
              {categories.length} curated collections with real-time item counts.
            </p>
          </div>
          <Link to="/products" className="text-sm font-medium text-[#14151a] hover:underline">
            View all →
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9]"
            >
              <div className="aspect-[4/3] overflow-hidden">
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-4 bg-white flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#14151a]">{cat.name}</h3>
                  <p className="mt-0.5 text-xs text-[#646775]">
                    {cat._count?.products ?? 0} items
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#646775] transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>

        {/* Shop by Brand Section */}
        {brands.length > 0 && (
          <div className="mt-14 rounded-3xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <Badge variant="accent" className="mb-2">Official Brand Stores</Badge>
                <h3 className="font-display text-2xl font-bold tracking-tight text-[#14151a]">
                  Shop by Brand ({brands.length})
                </h3>
                <p className="mt-1 text-sm text-[#646775]">
                  Explore curated collections from leading Indian and international brands.
                </p>
              </div>
              <Link to="/products" className="text-xs font-semibold text-[#9a5b25] hover:underline">
                View all brand collections →
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {["All", ...Array.from(new Set(brands.map((b) => b.categoryGroup)))].map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setActiveBrandGroup(grp)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeBrandGroup === grp
                      ? "bg-[#14151a] text-white"
                      : "border border-[#e3e5ea] bg-white text-[#14151a] hover:bg-[#eceef2]"
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {brands
                .filter((b) => activeBrandGroup === "All" || b.categoryGroup === activeBrandGroup)
                .map((br) => {
                  const count = br._count?.products ?? 100;
                  const initials = br.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase();
                  return (
                    <Link
                      key={br.id}
                      to={`/brands/${br.slug}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-[#e3e5ea] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#14151a] hover:shadow-sm"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#14151a] font-display text-sm font-bold text-white transition-colors group-hover:bg-[#9a5b25]">
                        {br.logoUrl ? (
                          <img src={br.logoUrl} alt={br.name} className="h-full w-full rounded-xl object-cover" />
                        ) : (
                          initials
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-display text-sm font-semibold text-[#14151a]">
                            {br.name}
                          </span>
                          <span className="rounded-full bg-[#f7f7f9] px-2 py-0.5 text-[11px] font-medium text-[#646775]">
                            {count}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#646775]">{br.categoryGroup}</p>
                      </div>
                    </Link>
                  );
                })}
            </div>
          </div>
        )}
      </section>

      {/* Featured Products */}
      <ProductSection
        title="Featured Selections"
        subtitle="Editorially chosen hardware and objects with standout craft."
        linkTo="/products?featured=true"
        products={featured}
        loading={loading}
      />

      {/* Interactive WebGL2 Multi-Brand Showcase */}
      {galleryItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="secondary" className="mb-2">Interactive WebGL2 Brand Showcase</Badge>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#14151a]">
                Explore {brands.length} Iconic Brands
              </h2>
              <p className="mt-1 text-sm text-[#646775]">
                Drag, throw, or scroll in any direction — click any brand tile to inspect and enter its collection.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/products">Shop all {totalCatalogueCount.toLocaleString("en-IN")}+ items →</Link>
            </Button>
          </div>
          <InfiniteGallery
            items={galleryItems}
            tile={230}
            gap={22}
            bend={0.55}
            radius={10}
            actionLabel="Open Brand Store →"
            onItemAction={(item) => {
              if (item.brandSlug) navigate(`/brands/${item.brandSlug}`);
            }}
            className="h-[520px] w-full rounded-3xl border border-[#e3e5ea] bg-[#0c0c10] sm:h-[600px]"
          />
        </section>
      )}

      {/* Mid-page Promotional Banner */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#14151a] p-8 text-white sm:flex-row sm:items-center sm:p-12">
          <div className="space-y-2">
            <Badge variant="accent">Limited Code · NEXORA10</Badge>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Save 10% on orders above ₹2,000
            </h2>
            <p className="text-sm text-white/75">
              Apply code <span className="font-mono font-semibold text-white">NEXORA10</span> or{" "}
              <span className="font-mono font-semibold text-white">WELCOME500</span> at checkout.
            </p>
          </div>
          <Button variant="accent" size="lg" asChild>
            <Link to="/products">Claim Offer</Link>
          </Button>
        </div>
      </section>

      {/* Trending, Best Sellers, New Arrivals */}
      <ProductSection
        title="Trending Now"
        subtitle="Most-explored pieces across the NEXORA community this week."
        linkTo="/products?trending=true"
        products={trending}
        loading={loading}
      />

      <ProductSection
        title="Best Sellers"
        subtitle="Proven favorites with verified 5-star customer ratings."
        linkTo="/products?bestSeller=true"
        products={bestSellers}
        loading={loading}
      />

      <ProductSection
        title="New Arrivals"
        subtitle="Freshly added releases ready for immediate dispatch."
        linkTo="/products?newArrival=true"
        products={newArrivals}
        loading={loading}
      />

      {/* Customer Testimonials */}
      <section className="border-y border-[#e3e5ea] bg-[#f7f7f9] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#14151a]">
            Trusted by Creators & Engineers
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-[#e3e5ea] bg-white p-6"
              >
                <p className="text-sm leading-relaxed text-[#14151a]">“{t.quote}”</p>
                <footer className="mt-6 border-t border-[#e3e5ea] pt-4">
                  <div className="text-sm font-semibold text-[#14151a]">{t.name}</div>
                  <div className="text-xs text-[#646775]">{t.role}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#e3e5ea] bg-white p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-lg">
            <h2 className="font-display text-2xl font-bold text-[#14151a]">
              Stay ahead of new releases
            </h2>
            <p className="mt-1 text-sm text-[#646775]">
              Join our dispatch for early product drops, restock alerts, and design notes.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full max-w-md gap-2">
            <Input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Newsletter email address"
            />
            <Button type="submit" disabled={submittingNews}>
              {submittingNews ? "Joining..." : "Subscribe"}
            </Button>
          </form>
        </div>
      </section>

      {/* 21st.dev ClosingTiles Sphere Section */}
      <ClosingTiles
        title="Curated Objects for Everyday Living"
        ctaLabel="Explore Full Catalogue"
        ctaSub="NEXORA · Season 04 Collection"
        href="/products"
        onCtaClick={() => navigate("/products")}
      />
    </div>
  );
}

function ProductSection({
  title,
  subtitle,
  linkTo,
  products,
  loading,
}: {
  title: string;
  subtitle: string;
  linkTo: string;
  products: Product[];
  loading: boolean;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#14151a]">
            {title}
          </h2>
          <p className="mt-1 text-sm text-[#646775]">{subtitle}</p>
        </div>
        <Link to={linkTo} className="text-sm font-medium text-[#14151a] hover:underline">
          See all →
        </Link>
      </div>

      <div className="mt-7">
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
