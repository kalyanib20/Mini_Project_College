import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { apiFetch } from "@/services/api";
import { getFallbackProducts } from "@/data/fallbackCatalogue";
import type { Product } from "@/types";
import { formatDate, formatINR, getDiscountPercent } from "@/utils/format";

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { savedIds, toggleWishlist } = useWishlist();
  const { toast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async (productSlug: string) => {
    setLoading(true);
    try {
      const data = await apiFetch<{ product: Product; related: Product[] }>(
        `/products/${productSlug}`
      );
      setProduct(data.product);
      setRelated(data.related);
      setActiveImage(0);
      setSelectedVariant(data.product.variants?.[0]?.options?.[0] ?? "");
      setQuantity(1);
    } catch {
      const all = getFallbackProducts();
      const found = all.find((p) => p.slug === productSlug || p.id === productSlug) ?? null;
      setProduct(found);
      setRelated(
        found
          ? all.filter((p) => p.categoryId === found.categoryId && p.id !== found.id).slice(0, 4)
          : []
      );
      setActiveImage(0);
      setSelectedVariant(found?.variants?.[0]?.options?.[0] ?? "");
      setQuantity(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) void loadProduct(slug);
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-28 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#14151a]">Product not found</h1>
        <p className="mt-2 text-sm text-[#646775]">
          The item you are looking for may have been removed or is unavailable.
        </p>
        <Button className="mt-6" asChild>
          <Link to="/products">Back to Catalogue</Link>
        </Button>
      </div>
    );
  }

  const available = Math.max(
    0,
    (product.inventory?.quantity ?? 0) - (product.inventory?.reserved ?? 0)
  );
  const effectivePrice = product.discountPrice ?? product.price;
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const isSaved = savedIds.has(product.id);

  const handleAddToCart = async () => {
    if (!user) {
      toast({ title: "Sign in required", description: "Sign in to add items to your bag.", variant: "info" });
      navigate("/login");
      return;
    }
    try {
      await addToCart(product.id, quantity, selectedVariant);
      toast({ title: "Added to bag", description: `${quantity} × ${product.name}`, variant: "success" });
    } catch (err) {
      toast({
        title: "Could not add item",
        description: err instanceof Error ? err.message : "Insufficient stock",
        variant: "error",
      });
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setSubmittingReview(true);
    try {
      await apiFetch(`/products/${product.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          rating: reviewRating,
          title: reviewTitle.trim() || undefined,
          comment: reviewComment.trim(),
        }),
      });
      toast({ title: "Review published", variant: "success" });
      setReviewTitle("");
      setReviewComment("");
      if (slug) await loadProduct(slug);
    } catch (err) {
      toast({
        title: "Could not submit review",
        description: err instanceof Error ? err.message : "Validation failed",
        variant: "error",
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#646775]">
        <Link to="/" className="hover:text-[#14151a]">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#14151a]">Products</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-[#14151a]">
              {product.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-[#e3e5ea] bg-[#f7f7f9]">
            {product.images[activeImage] ? (
              <img
                src={product.images[activeImage].url}
                alt={product.images[activeImage].altText || product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#646775]">
                No image available
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                    activeImage === idx ? "border-[#14151a]" : "border-[#e3e5ea]"
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3">
              <Link
                to={`/brands/${product.brandRef?.slug ?? encodeURIComponent(product.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}`}
                className="text-xs font-semibold uppercase tracking-wider text-[#9a5b25] hover:underline"
              >
                {product.brand}
              </Link>
              {product.subcategory && (
                <span className="text-xs text-[#646775]">· {product.subcategory}</span>
              )}
              <span className="text-xs text-[#646775]">SKU: {product.sku}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#14151a]">
              {product.name}
            </h1>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1 text-sm font-medium text-[#14151a]">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.avgRating.toFixed(1)}
              </div>
              <span className="text-sm text-[#646775]">
                ({product.reviewCount} review{product.reviewCount === 1 ? "" : "s"})
              </span>
              {available > 0 ? (
                <Badge variant="success" className="gap-1">
                  <Check className="h-3 w-3" /> In Stock ({available} left)
                </Badge>
              ) : (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#14151a]">{formatINR(effectivePrice)}</span>
            {product.discountPrice && (
              <>
                <span className="text-lg text-[#646775] line-through">
                  {formatINR(product.price)}
                </span>
                <Badge variant="accent">Save {discount}%</Badge>
              </>
            )}
          </div>

          <p className="text-sm leading-relaxed text-[#646775]">{product.description}</p>

          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="rounded-xl border border-[#e3e5ea] bg-[#f7f7f9] p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
                Specifications
              </h2>
              <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {Object.entries(product.specifications).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[#646775]">{k}</dt>
                    <dd className="font-medium text-[#14151a]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Variants */}
          {product.variants?.map((variant) => (
            <div key={variant.name} className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#646775]">
                {variant.name}: <span className="text-[#14151a]">{selectedVariant}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedVariant(opt)}
                    className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                      selectedVariant === opt
                        ? "border-[#14151a] bg-[#14151a] text-white"
                        : "border-[#e3e5ea] bg-white text-[#14151a] hover:bg-[#f7f7f9]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Quantity + Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center rounded-lg border border-[#e3e5ea] bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 text-[#14151a] hover:bg-[#f7f7f9]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, available), q + 1))}
                className="p-2.5 text-[#14151a] hover:bg-[#f7f7f9]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              className="flex-1"
              disabled={available === 0}
              onClick={handleAddToCart}
            >
              <ShoppingBag className="h-4 w-4" />
              {available === 0 ? "Out of Stock" : "Add to Bag"}
            </Button>

            <Button
              size="lg"
              variant="outline"
              aria-label="Toggle wishlist"
              onClick={async () => {
                if (!user) {
                  navigate("/login");
                  return;
                }
                const saved = await toggleWishlist(product.id);
                toast({
                  title: saved ? "Saved to wishlist" : "Removed from wishlist",
                  variant: "info",
                });
              }}
            >
              <Heart className={`h-4 w-4 ${isSaved ? "fill-[#9a5b25] text-[#9a5b25]" : ""}`} />
            </Button>
          </div>

          <div className="grid gap-3 rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-4 text-xs text-[#646775] sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#14151a]" />
              Free standard shipping on orders over ₹2,999
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#14151a]" />
              1-year manufacturer warranty included
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-[#e3e5ea] pt-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14151a]">
              Customer Reviews ({product.reviewCount})
            </h2>
            <div className="mt-6 space-y-4">
              {!product.reviews?.length ? (
                <p className="text-sm text-[#646775]">
                  No reviews yet. Be the first to share your experience.
                </p>
              ) : (
                product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#e3e5ea] bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-[#e3e5ea]"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#646775]">{formatDate(rev.createdAt)}</span>
                    </div>
                    {rev.title && (
                      <h3 className="mt-2 text-sm font-semibold text-[#14151a]">{rev.title}</h3>
                    )}
                    <p className="mt-1 text-sm text-[#646775]">{rev.comment}</p>
                    <p className="mt-3 text-xs font-medium text-[#14151a]">
                      — {rev.user?.fullName || "Verified Customer"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 h-fit">
            <h3 className="font-display text-lg font-semibold text-[#14151a]">Write a Review</h3>
            {user ? (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#646775]">Rating</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Star{r > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#646775]">Title (optional)</label>
                  <Input
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Headline of your review"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#646775]">Review</label>
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share build quality, usability, and impressions..."
                    className="mt-1 w-full rounded-lg border border-[#e3e5ea] bg-white p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14151a]"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submittingReview}>
                  {submittingReview ? "Publishing..." : "Submit Review"}
                </Button>
              </form>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-[#646775]">
                  Sign in to leave a verified rating and review.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/login">Sign in to Review</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[#e3e5ea] pt-12">
          <h2 className="font-display text-2xl font-bold text-[#14151a]">Related Products</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
