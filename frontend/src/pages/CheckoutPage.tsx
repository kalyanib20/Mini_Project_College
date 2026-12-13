import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, CreditCard, Lock, ShieldAlert, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { apiFetch } from "@/services/api";
import type { Address, Order } from "@/types";
import { formatINR } from "@/utils/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"STANDARD" | "EXPRESS">("STANDARD");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "SIMULATED_TEST">("RAZORPAY");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [idempotencyKey] = useState(() => `ord_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);

  useEffect(() => {
    void apiFetch<{ razorpayConfigured: boolean }>("/health")
      .then((h) => {
        setRazorpayConfigured(h.razorpayConfigured);
        if (!h.razorpayConfigured) setPaymentMethod("SIMULATED_TEST");
      })
      .catch(() => {});

    void apiFetch<{ addresses: Address[] }>("/users/addresses")
      .then((res) => {
        setAddresses(res.addresses);
        const def = res.addresses.find((a) => a.isDefault) ?? res.addresses[0];
        if (def) {
          setFullName(def.fullName);
          setPhone(def.phone);
          setLine1(def.line1);
          setLine2(def.line2 || "");
          setCity(def.city);
          setState(def.state);
          setPostalCode(def.postalCode);
        }
      })
      .catch(() => {});
  }, []);

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-[#15803d]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#14151a]">
          Order Confirmed
        </h1>
        <p className="mt-2 text-sm text-[#646775]">
          Order <span className="font-mono font-semibold text-[#14151a]">{confirmedOrder.orderNumber}</span> has been placed.
        </p>

        <div className="mt-8 rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 text-left text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-[#646775]">Status</span>
            <Badge variant="success">{confirmedOrder.status}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-[#646775]">Payment</span>
            <span className="font-medium text-[#14151a]">
              {confirmedOrder.payment?.isSimulated
                ? "Simulated Test Mode (Verified)"
                : `Razorpay (${confirmedOrder.payment?.status})`}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#e3e5ea] pt-2 font-bold text-[#14151a]">
            <span>Total Paid</span>
            <span>{formatINR(confirmedOrder.totalAmount)}</span>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <Button asChild>
            <Link to="/account">View Order History</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/products">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#14151a]">Nothing to checkout</h1>
        <p className="mt-2 text-sm text-[#646775]">Add items to your bag before proceeding to checkout.</p>
        <Button className="mt-6" asChild>
          <Link to="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  const shippingFee =
    shippingMethod === "EXPRESS"
      ? 299
      : cart.subtotal >= cart.freeShippingThreshold
        ? 0
        : 149;
  const discount = appliedCoupon?.discountAmount ?? 0;
  const finalTotal = Math.max(0, cart.subtotal - discount + shippingFee);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const data = await apiFetch<{ code: string; discountAmount: number }>("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cart.subtotal }),
      });
      setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
      toast({ title: `Coupon ${data.code} applied`, description: `Saved ${formatINR(data.discountAmount)}`, variant: "success" });
    } catch (err) {
      toast({
        title: "Invalid coupon",
        description: err instanceof Error ? err.message : "Could not apply coupon",
        variant: "error",
      });
    }
  };

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlacingOrder(true);
    try {
      const created = await apiFetch<{
        order: Order;
        razorpay: { orderId: string; amount: number; currency: string; keyId: string } | null;
        paymentMode: "RAZORPAY" | "SIMULATED_TEST";
      }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          shippingAddress: { fullName, phone, line1, line2, city, state, postalCode, country: "India" },
          shippingMethod,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          idempotencyKey,
        }),
      });

      if (created.paymentMode === "RAZORPAY" && created.razorpay) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          toast({ title: "Razorpay SDK failed to load", variant: "error" });
          setPlacingOrder(false);
          return;
        }
        const rzp = new window.Razorpay({
          key: created.razorpay.keyId,
          amount: created.razorpay.amount,
          currency: created.razorpay.currency,
          name: "NEXORA Commerce",
          description: `Order ${created.order.orderNumber}`,
          order_id: created.razorpay.orderId,
          prefill: { name: fullName, email: user?.email, contact: phone },
          handler: async (resp: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verified = await apiFetch<{ order: Order }>("/payments/verify", {
              method: "POST",
              body: JSON.stringify({
                orderId: created.order.id,
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature,
              }),
            });
            await refreshCart();
            setConfirmedOrder(verified.order);
          },
        });
        rzp.open();
      } else {
        // Clearly labeled development test-mode simulation when Razorpay keys are not set
        const verified = await apiFetch<{ order: Order }>("/payments/simulate", {
          method: "POST",
          body: JSON.stringify({ orderId: created.order.id, outcome: "SUCCESS" }),
        });
        await refreshCart();
        setConfirmedOrder(verified.order);
      }
    } catch (err) {
      toast({
        title: "Checkout failed",
        description: err instanceof Error ? err.message : "Could not place order",
        variant: "error",
      });
      if (err instanceof Error && err.message.includes("empty")) {
        navigate("/cart");
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#14151a]">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {/* Saved addresses */}
          {addresses.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#646775]">
                Saved Addresses
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setFullName(addr.fullName);
                      setPhone(addr.phone);
                      setLine1(addr.line1);
                      setLine2(addr.line2 || "");
                      setCity(addr.city);
                      setState(addr.state);
                      setPostalCode(addr.postalCode);
                    }}
                    className="rounded-xl border border-[#e3e5ea] bg-[#f7f7f9] p-3.5 text-left text-xs hover:border-[#14151a]"
                  >
                    <p className="font-semibold text-[#14151a]">{addr.label} · {addr.fullName}</p>
                    <p className="mt-1 text-[#646775]">
                      {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Address */}
          <div className="rounded-2xl border border-[#e3e5ea] bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#14151a]">Shipping Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-[#646775]">Full Name</label>
                <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-[#646775]">Phone Number</label>
                <Input required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#646775]">Address Line 1</label>
                <Input required value={line1} onChange={(e) => setLine1(e.target.value)} className="mt-1" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#646775]">Address Line 2 (Optional)</label>
                <Input value={line2} onChange={(e) => setLine2(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-[#646775]">City</label>
                <Input required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-[#646775]">State</label>
                <Input required value={state} onChange={(e) => setState(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-[#646775]">Postal Code</label>
                <Input required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="mt-1" />
              </div>
            </div>
          </div>

          {/* Shipping Method */}
          <div className="rounded-2xl border border-[#e3e5ea] bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#14151a]">Delivery Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 ${shippingMethod === "STANDARD" ? "border-[#14151a] bg-[#f7f7f9]" : "border-[#e3e5ea]"}`}>
                <div className="flex items-center gap-3">
                  <input type="radio" name="ship" checked={shippingMethod === "STANDARD"} onChange={() => setShippingMethod("STANDARD")} />
                  <div>
                    <p className="text-sm font-semibold">Standard (3-5 days)</p>
                    <p className="text-xs text-[#646775]">Free over ₹2,999</p>
                  </div>
                </div>
                <span className="text-sm font-semibold">{cart.subtotal >= cart.freeShippingThreshold ? "Free" : "₹149"}</span>
              </label>

              <label className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 ${shippingMethod === "EXPRESS" ? "border-[#14151a] bg-[#f7f7f9]" : "border-[#e3e5ea]"}`}>
                <div className="flex items-center gap-3">
                  <input type="radio" name="ship" checked={shippingMethod === "EXPRESS"} onChange={() => setShippingMethod("EXPRESS")} />
                  <div>
                    <p className="text-sm font-semibold">Express (1-2 days)</p>
                    <p className="text-xs text-[#646775]">Priority air dispatch</p>
                  </div>
                </div>
                <span className="text-sm font-semibold">₹299</span>
              </label>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-[#e3e5ea] bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#14151a]">Payment Method</h2>

            {!razorpayConfigured && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Razorpay test keys are not configured in <code className="font-mono">.env</code>. Development{" "}
                  <strong>Simulated Test Mode</strong> is enabled so you can test end-to-end order verification safely.
                </span>
              </div>
            )}

            <div className="space-y-2.5">
              <label className={`flex items-center justify-between rounded-xl border p-4 ${razorpayConfigured ? "cursor-pointer" : "opacity-50 cursor-not-allowed"} ${paymentMethod === "RAZORPAY" ? "border-[#14151a] bg-[#f7f7f9]" : "border-[#e3e5ea]"}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="pay"
                    disabled={!razorpayConfigured}
                    checked={paymentMethod === "RAZORPAY"}
                    onChange={() => setPaymentMethod("RAZORPAY")}
                  />
                  <div>
                    <p className="text-sm font-semibold flex items-center gap-2">
                      <CreditCard className="h-4 w-4" /> Razorpay (Test Mode)
                    </p>
                    <p className="text-xs text-[#646775]">Cards, UPI, NetBanking — HMAC verified</p>
                  </div>
                </div>
                {!razorpayConfigured && <Badge variant="secondary">Keys Missing</Badge>}
              </label>

              <label className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 ${paymentMethod === "SIMULATED_TEST" ? "border-[#14151a] bg-[#f7f7f9]" : "border-[#e3e5ea]"}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="pay"
                    checked={paymentMethod === "SIMULATED_TEST"}
                    onChange={() => setPaymentMethod("SIMULATED_TEST")}
                  />
                  <div>
                    <p className="text-sm font-semibold">Simulated Test Payment (Dev Only)</p>
                    <p className="text-xs text-[#646775]">Instant server-verified test confirmation</p>
                  </div>
                </div>
                <Badge variant="accent">DEV MODE</Badge>
              </label>
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-[#14151a]">Order Summary</h2>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-2 text-sm">
                <span className="text-[#14151a] line-clamp-1">
                  {item.quantity} × {item.product.name}
                </span>
                <span className="font-medium shrink-0">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon (e.g. NEXORA10)"
              aria-label="Coupon code"
            />
            <Button type="button" variant="outline" onClick={handleApplyCoupon}>
              <Tag className="h-4 w-4" /> Apply
            </Button>
          </div>

          <div className="space-y-2 border-t border-[#e3e5ea] pt-4 text-sm">
            <div className="flex justify-between text-[#646775]">
              <span>Subtotal</span>
              <span>{formatINR(cart.subtotal)}</span>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between text-[#15803d]">
                <span>Discount ({appliedCoupon.code})</span>
                <span>-{formatINR(appliedCoupon.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#646775]">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? "Free" : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-[#e3e5ea] pt-3 text-base font-bold text-[#14151a]">
              <span>Total</span>
              <span>{formatINR(finalTotal)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={placingOrder}>
            <Lock className="h-4 w-4" />
            {placingOrder ? "Processing..." : `Pay ${formatINR(finalTotal)}`}
          </Button>
        </aside>
      </form>
    </div>
  );
}
