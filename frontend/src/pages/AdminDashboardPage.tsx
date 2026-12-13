import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Box,
  IndianRupee,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import {
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/services/api";
import type { Brand, Category, Coupon, Order, OrderStatus, Product, User } from "@/types";
import { formatDate, formatINR } from "@/utils/format";

type AdminTab = "overview" | "products" | "brands" | "orders" | "customers" | "coupons";

interface DashboardData {
  metrics: {
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    totalBrands?: number;
    brandsUnder100?: number;
  };
  brandBreakdown?: {
    id: string;
    name: string;
    categoryGroup: string;
    productCount: number;
  }[];
  salesChart: { date: string; revenue: number; orders: number }[];
  recentOrders: Order[];
  lowStockItems: {
    id: string;
    quantity: number;
    product: { id: string; name: string; sku: string };
  }[];
  bestSellers: {
    id: string;
    name: string;
    sku: string;
    price: number;
    soldCount: number;
  }[];
}

export function AdminDashboardPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [productBrandFilter, setProductBrandFilter] = useState<string>("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<(User & { _count?: { orders: number } })[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Brand form
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [brandForm, setBrandForm] = useState({
    name: "",
    categoryGroup: "Electronics",
    description: "",
    logoUrl: "",
  });

  // New/Edit Product form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: "",
    brand: "",
    brandId: "",
    sku: "",
    price: "",
    discountPrice: "",
    categoryId: "",
    quantity: "10",
    description: "",
    imageUrl: "",
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    discountValue: "15",
    minOrderAmount: "1000",
    maxUses: "100",
    expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  });

  // Category form
  const [newCatName, setNewCatName] = useState("");

  const loadAll = async () => {
    try {
      const [dash, prods, cats, brs, ords, custs, coups] = await Promise.all([
        apiFetch<DashboardData>("/admin/dashboard"),
        apiFetch<{ products: Product[] }>("/admin/products"),
        apiFetch<{ categories: Category[] }>("/admin/categories"),
        apiFetch<{ brands: Brand[] }>("/admin/brands"),
        apiFetch<{ orders: Order[] }>("/admin/orders"),
        apiFetch<{ users: (User & { _count?: { orders: number } })[] }>("/admin/customers"),
        apiFetch<{ coupons: Coupon[] }>("/admin/coupons"),
      ]);
      setDashboard(dash);
      setProducts(prods.products);
      setCategories(cats.categories);
      setBrands(brs.brands);
      setOrders(ords.orders);
      setCustomers(custs.users);
      setCoupons(coups.coupons);
      if (!prodForm.categoryId && cats.categories[0]) {
        setProdForm((f) => ({ ...f, categoryId: cats.categories[0].id }));
      }
    } catch (err) {
      toast({
        title: "Failed to load admin data",
        description: err instanceof Error ? err.message : "Unauthorized",
        variant: "error",
      });
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiFetch<{ url: string }>("/admin/upload", {
        method: "POST",
        body: formData,
        isFormData: true,
      });
      setProdForm((f) => ({ ...f, imageUrl: res.url }));
      toast({ title: "Image uploaded", variant: "success" });
    } catch (err) {
      toast({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Invalid file",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: prodForm.name,
        brand: prodForm.brand,
        brandId: prodForm.brandId || null,
        sku: prodForm.sku,
        price: Number(prodForm.price),
        discountPrice: prodForm.discountPrice ? Number(prodForm.discountPrice) : null,
        categoryId: prodForm.categoryId,
        quantity: Number(prodForm.quantity),
        description: prodForm.description,
        images: prodForm.imageUrl ? [{ url: prodForm.imageUrl, isPrimary: true }] : undefined,
      };
      if (editingId) {
        await apiFetch(`/admin/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "Product updated", variant: "success" });
      } else {
        await apiFetch("/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "Product created", variant: "success" });
      }
      setEditingId(null);
      setProdForm({
        name: "",
        brand: "",
        brandId: "",
        sku: "",
        price: "",
        discountPrice: "",
        categoryId: categories[0]?.id || "",
        quantity: "10",
        description: "",
        imageUrl: "",
      });
      await loadAll();
    } catch (err) {
      toast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Check form inputs",
        variant: "error",
      });
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await apiFetch("/admin/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCatName.trim() }),
      });
      setNewCatName("");
      toast({ title: "Category added", variant: "success" });
      await loadAll();
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed", variant: "error" });
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await apiFetch(`/admin/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast({ title: `Order marked ${status}`, variant: "success" });
      await loadAll();
    } catch (err) {
      toast({ title: "Update failed", description: err instanceof Error ? err.message : "Error", variant: "error" });
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/admin/coupons", {
        method: "POST",
        body: JSON.stringify({
          ...couponForm,
          discountValue: Number(couponForm.discountValue),
          minOrderAmount: Number(couponForm.minOrderAmount),
          maxUses: couponForm.maxUses ? Number(couponForm.maxUses) : null,
        }),
      });
      toast({ title: "Coupon created", variant: "success" });
      setCouponForm((c) => ({ ...c, code: "" }));
      await loadAll();
    } catch (err) {
      toast({ title: "Failed to create coupon", description: err instanceof Error ? err.message : "Error", variant: "error" });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3e5ea] pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14151a]">Admin Console</h1>
          <p className="mt-1 text-sm text-[#646775]">
            Manage inventory, orders, refunds, customers, and promotions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["overview", "products", "brands", "orders", "customers", "coupons"] as AdminTab[]).map((t) => (
            <Button
              key={t}
              size="sm"
              variant={tab === t ? "default" : "secondary"}
              onClick={() => setTab(t)}
              className="capitalize"
            >
              {t}
            </Button>
          ))}
        </div>
      </div>

      {tab === "overview" && dashboard && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-[#646775]">Total Sales</CardTitle>
                <IndianRupee className="h-4 w-4 text-[#9a5b25]" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatINR(dashboard.metrics.totalSales)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-[#646775]">Total Orders</CardTitle>
                <ShoppingCart className="h-4 w-4 text-[#14151a]" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboard.metrics.totalOrders}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-[#646775]">Customers</CardTitle>
                <Users className="h-4 w-4 text-[#14151a]" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboard.metrics.totalCustomers}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-[#646775]">Products · Brands</CardTitle>
                <Box className="h-4 w-4 text-[#14151a]" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dashboard.metrics.totalProducts} <span className="text-sm font-normal text-[#646775]">/ {dashboard.metrics.totalBrands ?? brands.length} brands</span>
                </div>
                {(dashboard.metrics.brandsUnder100 ?? 0) > 0 && (
                  <p className="mt-1 text-xs text-amber-700 font-medium">
                    {dashboard.metrics.brandsUnder100} brand(s) under 100 products
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="h-4 w-4" /> Revenue Analytics (Last 30 Days)
                </CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                {dashboard.salesChart.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-[#646775]">
                    No order revenue recorded in the last 30 days yet.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dashboard.salesChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e3e5ea" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" stroke="#9a5b25" fill="#fdf6ef" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertTriangle className="h-4 w-4 text-amber-600" /> Low-Stock Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {dashboard.lowStockItems.length === 0 ? (
                  <p className="text-sm text-[#646775]">All SKUs have healthy stock.</p>
                ) : (
                  dashboard.lowStockItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="truncate font-medium">{item.product.name}</span>
                      <Badge variant={item.quantity <= 3 ? "destructive" : "warning"}>
                        {item.quantity} left
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">
                Catalogue ({products.filter((p) => !productBrandFilter || p.brand === productBrandFilter).length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <select
                  value={productBrandFilter}
                  onChange={(e) => setProductBrandFilter(e.target.value)}
                  aria-label="Filter products by brand"
                  className="h-9 rounded-lg border border-[#e3e5ea] bg-white px-3 text-xs"
                >
                  <option value="">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
                <form onSubmit={handleCreateCategory} className="flex gap-2">
                  <Input
                    placeholder="New category..."
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="h-9 w-40"
                  />
                  <Button type="submit" size="sm" variant="outline">
                    <Plus className="h-3.5 w-3.5" /> Category
                  </Button>
                </form>
              </div>
            </div>

            <div className="space-y-3">
              {products
                .filter((p) => !productBrandFilter || p.brand === productBrandFilter)
                .map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#e3e5ea] bg-white p-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {p.images[0] && (
                      <img src={p.images[0].url} alt="" className="h-12 w-14 rounded-lg object-cover" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm">{p.name}</p>
                      <p className="text-xs text-[#646775]">
                        {p.brand} · {p.sku} · Stock: {p.inventory?.quantity ?? 0} · {formatINR(p.discountPrice ?? p.price)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(p.id);
                        setProdForm({
                          name: p.name,
                          brand: p.brand,
                          brandId: p.brandId || "",
                          sku: p.sku,
                          price: String(p.price),
                          discountPrice: p.discountPrice ? String(p.discountPrice) : "",
                          categoryId: p.categoryId,
                          quantity: String(p.inventory?.quantity ?? 0),
                          description: p.description,
                          imageUrl: p.images[0]?.url || "",
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        await apiFetch(`/admin/products/${p.id}`, { method: "DELETE" });
                        toast({ title: "Product removed/archived", variant: "info" });
                        await loadAll();
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-[#b91c1c]" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSaveProduct} className="h-fit rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold">
              {editingId ? "Edit Product" : "Add New Product"}
            </h3>
            <Input required placeholder="Product name" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={prodForm.brand}
                onChange={(e) => {
                  const selected = brands.find((b) => b.name === e.target.value);
                  setProdForm({ ...prodForm, brand: e.target.value, brandId: selected?.id || "" });
                }}
                className="h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
              >
                <option value="">Select Brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
              <Input required placeholder="SKU" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} />
            </div>
            <Input
              required
              placeholder="Brand name (or type custom)"
              value={prodForm.brand}
              onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
            />
            <div className="grid grid-cols-3 gap-2">
              <Input required type="number" placeholder="Price ₹" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} />
              <Input type="number" placeholder="Discount ₹" value={prodForm.discountPrice} onChange={(e) => setProdForm({ ...prodForm, discountPrice: e.target.value })} />
              <Input required type="number" placeholder="Stock" value={prodForm.quantity} onChange={(e) => setProdForm({ ...prodForm, quantity: e.target.value })} />
            </div>
            <select
              value={prodForm.categoryId}
              onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <textarea
              required
              minLength={10}
              rows={3}
              placeholder="Product description..."
              value={prodForm.description}
              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
              className="w-full rounded-lg border border-[#e3e5ea] bg-white p-3 text-sm"
            />
            <div className="space-y-2">
              <Input
                placeholder="Image URL or upload below"
                value={prodForm.imageUrl}
                onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
              />
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#e3e5ea] bg-white p-2.5 text-xs font-medium hover:bg-[#f7f7f9]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingImage ? "Uploading..." : "Upload Image (Cloudinary / Dev)"}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                {editingId ? "Update Product" : "Create Product"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </div>
      )}

      {tab === "brands" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            <h2 className="font-display text-xl font-semibold">Brands ({brands.length})</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {brands.map((br) => (
                <div key={br.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#e3e5ea] bg-white p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold text-sm">{br.name}</p>
                      {(br._count?.products ?? 0) < 100 ? (
                        <Badge variant="warning">&lt; 100</Badge>
                      ) : (
                        <Badge variant="success">100+</Badge>
                      )}
                    </div>
                    <p className="text-xs text-[#646775]">
                      {br.categoryGroup} · {br._count?.products ?? 0} product(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setProductBrandFilter(br.name);
                        setTab("products");
                      }}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingBrandId(br.id);
                        setBrandForm({
                          name: br.name,
                          categoryGroup: br.categoryGroup,
                          description: br.description || "",
                          logoUrl: br.logoUrl || "",
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        await apiFetch(`/admin/brands/${br.id}`, { method: "DELETE" });
                        toast({ title: "Brand deleted", variant: "info" });
                        await loadAll();
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-[#b91c1c]" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                if (editingBrandId) {
                  await apiFetch(`/admin/brands/${editingBrandId}`, {
                    method: "PUT",
                    body: JSON.stringify(brandForm),
                  });
                  toast({ title: "Brand updated", variant: "success" });
                } else {
                  await apiFetch("/admin/brands", {
                    method: "POST",
                    body: JSON.stringify(brandForm),
                  });
                  toast({ title: "Brand created", variant: "success" });
                }
                setEditingBrandId(null);
                setBrandForm({ name: "", categoryGroup: "Electronics", description: "", logoUrl: "" });
                await loadAll();
              } catch (err) {
                toast({
                  title: "Failed to save brand",
                  description: err instanceof Error ? err.message : "Error",
                  variant: "error",
                });
              }
            }}
            className="h-fit rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 space-y-3"
          >
            <h3 className="font-display text-lg font-semibold">
              {editingBrandId ? "Edit Brand" : "Add New Brand"}
            </h3>
            <Input
              required
              placeholder="Brand name"
              value={brandForm.name}
              onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
            />
            <select
              value={brandForm.categoryGroup}
              onChange={(e) => setBrandForm({ ...brandForm, categoryGroup: e.target.value })}
              className="h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
            >
              {[
                "Fashion & Clothing",
                "Electronics",
                "Watches & Accessories",
                "Beauty & Personal Care",
                "Home & Lifestyle",
              ].map((grp) => (
                <option key={grp} value={grp}>{grp}</option>
              ))}
            </select>
            <Input
              placeholder="Logo URL (optional)"
              value={brandForm.logoUrl}
              onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
            />
            <textarea
              rows={3}
              placeholder="Brand description..."
              value={brandForm.description}
              onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
              className="w-full rounded-lg border border-[#e3e5ea] bg-white p-3 text-sm"
            />
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                {editingBrandId ? "Update Brand" : "Create Brand"}
              </Button>
              {editingBrandId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingBrandId(null);
                    setBrandForm({ name: "", categoryGroup: "Electronics", description: "", logoUrl: "" });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-8 space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e3e5ea] bg-white p-4">
              <div>
                <p className="font-mono text-sm font-bold">{o.orderNumber}</p>
                <p className="text-xs text-[#646775]">
                  {o.user?.fullName} ({o.user?.email}) · {formatDate(o.createdAt)} · Payment: {o.payment?.status}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm">{formatINR(o.totalAmount)}</span>
                <select
                  value={o.status}
                  onChange={(e) => void handleOrderStatus(o.id, e.target.value as OrderStatus)}
                  className="h-9 rounded-lg border border-[#e3e5ea] bg-white px-2.5 text-xs font-medium"
                >
                  {["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "customers" && (
        <div className="mt-8 space-y-3">
          {customers.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e3e5ea] bg-white p-4">
              <div>
                <p className="font-semibold text-sm">{c.fullName} <Badge variant="secondary" className="ml-2">{c.role}</Badge></p>
                <p className="text-xs text-[#646775]">{c.email} · {c._count?.orders ?? 0} order(s)</p>
              </div>
              <Button
                size="sm"
                variant={c.isActive ? "outline" : "default"}
                onClick={async () => {
                  await apiFetch(`/admin/customers/${c.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ isActive: !c.isActive }),
                  });
                  toast({ title: c.isActive ? "Account deactivated" : "Account activated", variant: "info" });
                  await loadAll();
                }}
              >
                {c.isActive ? "Deactivate" : "Activate"}
              </Button>
            </div>
          ))}
        </div>
      )}

      {tab === "coupons" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {coupons.map((cp) => (
              <div key={cp.id} className="flex items-center justify-between rounded-xl border border-[#e3e5ea] bg-white p-4">
                <div>
                  <p className="font-mono font-bold text-sm flex items-center gap-2">
                    <Tag className="h-3.5 w-3.5 text-[#9a5b25]" /> {cp.code}
                  </p>
                  <p className="text-xs text-[#646775]">
                    {cp.discountType === "PERCENTAGE" ? `${cp.discountValue}% off` : `₹${cp.discountValue} off`} · Min ₹{cp.minOrderAmount} · Used {cp.usedCount}/{cp.maxUses ?? "∞"} · Expires {formatDate(cp.expiresAt)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await apiFetch(`/admin/coupons/${cp.id}`, { method: "DELETE" });
                    await loadAll();
                  }}
                >
                  <Trash2 className="h-4 w-4 text-[#b91c1c]" />
                </Button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateCoupon} className="h-fit rounded-2xl border border-[#e3e5ea] bg-[#f7f7f9] p-6 space-y-3">
            <h3 className="font-display text-lg font-semibold">Create Coupon</h3>
            <Input required placeholder="Code (e.g. SAVE20)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} />
            <select
              value={couponForm.discountType}
              onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value as "PERCENTAGE" | "FIXED" })}
              className="h-10 w-full rounded-lg border border-[#e3e5ea] bg-white px-3 text-sm"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Fixed Amount (₹)</option>
            </select>
            <Input required type="number" placeholder="Discount value" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} />
            <Input required type="number" placeholder="Min order ₹" value={couponForm.minOrderAmount} onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })} />
            <Input type="number" placeholder="Max uses" value={couponForm.maxUses} onChange={(e) => setCouponForm({ ...couponForm, maxUses: e.target.value })} />
            <Input required type="date" value={couponForm.expiresAt} onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })} />
            <Button type="submit" className="w-full">Create Coupon</Button>
          </form>
        </div>
      )}
    </div>
  );
}
