import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, MapPin, Package, Star, Trash2, User as UserIcon } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { apiFetch } from "@/services/api";
import type { Address, Order, Review } from "@/types";
import { formatDate, formatINR } from "@/utils/format";

type Tab = "orders" | "profile" | "addresses" | "wishlist" | "reviews";

export function AccountPage() {
  const { user, refreshUser } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const activeTab = (params.get("tab") as Tab) || "orders";

  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");

  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: true,
  });

  const loadAccountData = async () => {
    try {
      const [ordRes, addrRes, revRes] = await Promise.all([
        apiFetch<{ orders: Order[] }>("/orders"),
        apiFetch<{ addresses: Address[] }>("/users/addresses"),
        apiFetch<{ reviews: Review[] }>("/reviews/mine"),
      ]);
      setOrders(ordRes.orders);
      setAddresses(addrRes.addresses);
      setReviews(revRes.reviews);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void loadAccountData();
  }, []);

  const setTab = (t: Tab) => {
    setParams({ tab: t });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/users/profile", {
        method: "PATCH",
        body: JSON.stringify({ fullName, phone }),
      });
      await refreshUser();
      toast({ title: "Profile updated", variant: "success" });
    } catch (err) {
      toast({ title: "Update failed", description: err instanceof Error ? err.message : "Error", variant: "error" });
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/users/addresses", {
        method: "POST",
        body: JSON.stringify(addrForm),
      });
      toast({ title: "Address saved", variant: "success" });
      setAddrForm((f) => ({ ...f, line1: "", line2: "", city: "", state: "", postalCode: "" }));
      await loadAccountData();
    } catch (err) {
      toast({ title: "Could not save address", description: err instanceof Error ? err.message : "Error", variant: "error" });
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await apiFetch(`/orders/${orderId}/cancel`, { method: "POST" });
      toast({ title: "Order cancelled", variant: "info" });
      await loadAccountData();
    } catch (err) {
      toast({ title: "Cannot cancel order", description: err instanceof Error ? err.message : "Error", variant: "error" });
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await apiFetch(`/reviews/${reviewId}`, { method: "DELETE" });
      toast({ title: "Review deleted", variant: "info" });
      await loadAccountData();
    } catch {
      toast({ title: "Could not delete review", variant: "error" });
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "orders", label: "Orders", icon: <Package className="h-4 w-4" /> },
    { id: "profile", label: "Profile", icon: <UserIcon className="h-4 w-4" /> },
    { id: "addresses", label: "Addresses", icon: <MapPin className="h-4 w-4" /> },
    { id: "wishlist", label: `Wishlist (${wishlistItems.length})`, icon: <Heart className="h-4 w-4" /> },
    { id: "reviews", label: "My Reviews", icon: <Star className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#e3e5ea] pb-5">
        <h1 className="font-display text-3xl font-bold text-[#14151a]">My Account</h1>
        <p className="mt-1 text-sm text-[#646775]">{user?.email}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#e3e5ea] pb-4">
        {tabs.map((t) => (
          <Button
            key={t.id}
            variant={activeTab === t.id ? "default" : "secondary"}
            size="sm"
            onClick={() => setTab(t.id)}
          >
            {t.icon}
            {t.label}
          </Button>
        ))}
      </div>

      <div className="mt-8">
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e3e5ea] bg-[#f7f7f9] p-12 text-center">
                <p className="font-medium text-[#14151a]">No orders yet</p>
                <Button className="mt-4" asChild>
                  <Link to="/products">Start Shopping</Link>
                </Button>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="rounded-2xl border border-[#e3e5ea] bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3e5ea] pb-4">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#14151a]">{order.orderNumber}</p>
                      <p className="text-xs text-[#646775]">Placed on {formatDate(order.createdAt)} · {order.shippingMethod}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          order.status === "DELIVERED" || order.status === "CONFIRMED"
                            ? "success"
                            : order.status === "CANCELLED" || order.status === "REFUNDED"
                              ? "destructive"
                              : "accent"
                        }
                      >
                        {order.status}
                      </Badge>
                      <span className="font-bold text-[#14151a]">{formatINR(order.totalAmount)}</span>
                      {["PENDING", "CONFIRMED"].includes(order.status) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleCancelOrder(order.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 rounded-xl bg-[#f7f7f9] p-3 text-sm">
                        {item.productImage && (
                          <img src={item.productImage} alt="" className="h-12 w-12 rounded-lg object-cover" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-[#14151a]">{item.productName}</p>
                          <p className="text-xs text-[#646775]">
                            Qty {item.quantity} × {formatINR(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <form onSubmit={handleProfileSave} className="max-w-md space-y-4 rounded-2xl border border-[#e3e5ea] bg-white p-6">
            <h2 className="font-display text-lg font-semibold">Personal Details</h2>
            <div>
              <label className="text-xs font-medium text-[#646775]">Full Name</label>
              <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-[#646775]">Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
            </div>
            <Button type="submit">Save Profile</Button>
          </form>
        )}

        {activeTab === "addresses" && (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="grid gap-4 sm:grid-cols-2 h-fit">
              {addresses.map((addr) => (
                <div key={addr.id} className="rounded-2xl border border-[#e3e5ea] bg-white p-5 text-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{addr.label}</span>
                    <button
                      type="button"
                      aria-label="Delete address"
                      onClick={async () => {
                        await apiFetch(`/users/addresses/${addr.id}`, { method: "DELETE" });
                        await loadAccountData();
                      }}
                      className="text-[#646775] hover:text-[#b91c1c]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="font-medium">{addr.fullName} · {addr.phone}</p>
                  <p className="text-[#646775]">{addr.line1} {addr.line2}</p>
                  <p className="text-[#646775]">{addr.city}, {addr.state} {addr.postalCode}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddAddress} className="rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 space-y-3 h-fit">
              <h2 className="font-display text-lg font-semibold">Add Address</h2>
              <Input required placeholder="Label (Home / Office)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} />
              <Input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} />
              <Input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} />
              <Input required placeholder="Address Line 1" value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} />
              <Input placeholder="Address Line 2 (Optional)" value={addrForm.line2} onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <Input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} />
                <Input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} />
              </div>
              <Input required placeholder="Postal Code" value={addrForm.postalCode} onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })} />
              <Button type="submit" className="w-full">Save Address</Button>
            </form>
          </div>
        )}

        {activeTab === "wishlist" && (
          wishlistItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e3e5ea] bg-[#f7f7f9] p-12 text-center">
              <p className="font-medium text-[#14151a]">Your wishlist is empty</p>
              <Button className="mt-4" asChild><Link to="/products">Discover Products</Link></Button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {wishlistItems.map((w) => (
                <ProductCard key={w.id} product={w.product} />
              ))}
            </div>
          )
        )}

        {activeTab === "reviews" && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#646775]">You have not written any reviews yet.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="flex items-start justify-between gap-4 rounded-2xl border border-[#e3e5ea] bg-white p-5">
                  <div>
                    <Link to={`/products/${r.product?.slug}`} className="font-semibold text-[#14151a] hover:underline">
                      {r.product?.name}
                    </Link>
                    <p className="mt-1 text-xs text-[#646775]">Rating: {r.rating}/5 · {formatDate(r.createdAt)}</p>
                    {r.title && <p className="mt-2 text-sm font-medium">{r.title}</p>}
                    <p className="mt-1 text-sm text-[#646775]">{r.comment}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => void handleDeleteReview(r.id)}>
                    <Trash2 className="h-4 w-4 text-[#b91c1c]" />
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
