import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { formatINR } from "@/utils/format";

export function CartPage() {
  const { user } = useAuth();
  const { cart, isLoading, updateQuantity, removeItem, clearCart } = useCart();
  const { toast } = useToast();

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#646775]" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#14151a]">
          Sign in to view your shopping bag
        </h1>
        <p className="mt-2 text-sm text-[#646775]">
          Your cart is securely synced to your NEXORA account across devices.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/products">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading && !cart) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#646775]" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#14151a]">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-[#646775]">
          Explore our curated hardware, audio, and workspace essentials.
        </p>
        <Button className="mt-6" asChild>
          <Link to="/products">Explore Products</Link>
        </Button>
      </div>
    );
  }

  const hasStockIssues = cart.stockIssues.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between border-b border-[#e3e5ea] pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14151a]">Shopping Bag</h1>
          <p className="mt-1 text-sm text-[#646775]">{cart.totalItems} item(s)</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void clearCart()}
          className="text-[#b91c1c] hover:bg-red-50 hover:text-[#b91c1c]"
        >
          Clear Bag
        </Button>
      </div>

      {hasStockIssues && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">Stock availability changed</p>
            <ul className="mt-1 list-disc pl-4 text-xs">
              {cart.stockIssues.map((issue) => (
                <li key={issue.itemId}>
                  {issue.productName}: requested {issue.requested}, only {issue.available} available.
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-[#e3e5ea] bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.product.slug}`}
                className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[#f7f7f9]"
              >
                {item.product.image && (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </Link>

              <div className="flex-1">
                <p className="text-xs font-medium uppercase tracking-wider text-[#646775]">
                  {item.product.brand}
                </p>
                <Link
                  to={`/products/${item.product.slug}`}
                  className="font-display text-base font-semibold text-[#14151a] hover:underline"
                >
                  {item.product.name}
                </Link>
                {item.selectedVariant && (
                  <p className="mt-0.5 text-xs text-[#646775]">
                    Variant: {item.selectedVariant}
                  </p>
                )}
                <p className="mt-1 text-sm font-semibold text-[#14151a]">
                  {formatINR(item.unitPrice)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center rounded-lg border border-[#e3e5ea]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={async () => {
                      if (item.quantity <= 1) {
                        await removeItem(item.id);
                      } else {
                        await updateQuantity(item.id, item.quantity - 1);
                      }
                    }}
                    className="p-2 hover:bg-[#f7f7f9]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={async () => {
                      try {
                        await updateQuantity(item.id, item.quantity + 1);
                      } catch (err) {
                        toast({
                          title: "Stock limit reached",
                          description: err instanceof Error ? err.message : "Cannot add more",
                          variant: "error",
                        });
                      }
                    }}
                    className="p-2 hover:bg-[#f7f7f9]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="w-24 text-right font-semibold text-[#14151a]">
                  {formatINR(item.lineTotal)}
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${item.product.name}`}
                  onClick={() => void removeItem(item.id)}
                  className="rounded-lg p-2 text-[#646775] hover:bg-red-50 hover:text-[#b91c1c]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#14151a]">Order Summary</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-[#646775]">
              <span>Subtotal</span>
              <span className="font-medium text-[#14151a]">{formatINR(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#646775]">
              <span>Estimated Shipping</span>
              <span className="font-medium text-[#14151a]">
                {cart.shippingCost === 0 ? "Free" : formatINR(cart.shippingCost)}
              </span>
            </div>
            {cart.subtotal < cart.freeShippingThreshold && (
              <p className="text-xs text-[#9a5b25]">
                Add {formatINR(cart.freeShippingThreshold - cart.subtotal)} more for free standard shipping.
              </p>
            )}
            <div className="border-t border-[#e3e5ea] pt-3 flex justify-between text-base font-bold text-[#14151a]">
              <span>Total</span>
              <span>{formatINR(cart.total)}</span>
            </div>
          </div>

          <Button className="w-full" size="lg" disabled={hasStockIssues} asChild={!hasStockIssues}>
            {hasStockIssues ? (
              <span>Resolve stock issues to continue</span>
            ) : (
              <Link to="/checkout">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </Button>
        </aside>
      </div>
    </div>
  );
}
