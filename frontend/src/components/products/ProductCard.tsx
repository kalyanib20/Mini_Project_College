import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import type { Product } from "@/types";
import { formatINR, getDiscountPercent } from "@/utils/format";

export function ProductCard({ product }: { product: Product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { savedIds, toggleWishlist } = useWishlist();
  const { toast } = useToast();
  const navigate = useNavigate();

  const isSaved = savedIds.has(product.id);
  const image = product.images[0]?.url;
  const available = Math.max(
    0,
    (product.inventory?.quantity ?? 0) - (product.inventory?.reserved ?? 0)
  );
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const effectivePrice = product.discountPrice ?? product.price;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to add items to your bag.", variant: "info" });
      navigate("/login");
      return;
    }
    try {
      const defaultVariant = product.variants?.[0]?.options?.[0] ?? "";
      await addToCart(product.id, 1, defaultVariant);
      toast({ title: "Added to bag", description: product.name, variant: "success" });
    } catch (err) {
      toast({
        title: "Could not add item",
        description: err instanceof Error ? err.message : "Out of stock",
        variant: "error",
      });
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Sign in required", description: "Sign in to save items to your wishlist.", variant: "info" });
      navigate("/login");
      return;
    }
    try {
      const saved = await toggleWishlist(product.id);
      toast({
        title: saved ? "Saved to wishlist" : "Removed from wishlist",
        description: product.name,
        variant: "info",
      });
    } catch {
      toast({ title: "Action failed", variant: "error" });
    }
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e3e5ea] bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-[#14151a]/40 hover:shadow-[0_18px_40px_-15px_rgba(20,21,26,0.16)]">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-[#f7f7f9]">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-[#646775]">
            No image
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <span className="pointer-events-none absolute bottom-3 left-3 translate-y-2 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#14151a] opacity-0 shadow-sm backdrop-blur-xs transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Quick View →
        </span>

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && <Badge variant="accent">-{discount}%</Badge>}
          {available === 0 && <Badge variant="destructive">Out of Stock</Badge>}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#14151a] shadow-xs backdrop-blur-xs transition-colors hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-[#9a5b25] text-[#9a5b25]" : ""}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#646775]">
          <span className="font-medium uppercase tracking-wider">{product.brand}</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#14151a]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.avgRating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-1 font-display text-base font-semibold text-[#14151a] hover:underline"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center justify-between text-xs text-[#646775]">
          <span>
            {product.variants?.[0]?.options?.length
              ? `${product.variants[0].options.length} varieties`
              : "Standard edition"}
          </span>
          <span className={available > 0 ? "text-emerald-700 font-medium" : "text-red-600 font-medium"}>
            {available > 0 ? `${available} in stock` : "Sold out"}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-[#14151a]">{formatINR(effectivePrice)}</span>
            {product.discountPrice && (
              <span className="text-xs text-[#646775] line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>

          <Button
            size="sm"
            variant="secondary"
            disabled={available === 0}
            onClick={handleAddToCart}
            aria-label={`Add ${product.name} to bag`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      </div>
    </article>
  );
}
