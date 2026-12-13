import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";

const NAV_CATEGORIES = [
  { label: "All Products", to: "/products" },
  { label: "Fashion", to: "/products?category=fashion-clothing" },
  { label: "Electronics", to: "/products?category=electronics" },
  { label: "Watches", to: "/products?category=watches-accessories" },
  { label: "Beauty", to: "/products?category=beauty-personal-care" },
  { label: "Home & Living", to: "/products?category=home-lifestyle" },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#e3e5ea] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 text-[#14151a]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14151a] text-sm font-bold tracking-tight text-white">
              N
            </span>
            <span className="font-display text-lg font-bold tracking-tight">NEXORA</span>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex" aria-label="Main categories">
            {NAV_CATEGORIES.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="text-sm font-medium text-[#646775] transition-colors hover:text-[#14151a]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden max-w-xs flex-1 md:flex">
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646775]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, brands..."
              aria-label="Search products"
              className="h-9 rounded-full bg-[#f7f7f9] pl-9 text-sm"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-[#f2dec9] bg-[#fdf6ef] px-3 py-1.5 text-xs font-medium text-[#9a5b25] hover:bg-[#fae9d7] sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            to="/account?tab=wishlist"
            aria-label="Wishlist"
            className="relative rounded-full p-2 text-[#14151a] hover:bg-[#f7f7f9]"
          >
            <Heart className="h-5 w-5" />
            {wishlistItems.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9a5b25] px-1 text-[10px] font-semibold text-white">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative rounded-full p-2 text-[#14151a] hover:bg-[#f7f7f9]"
          >
            <ShoppingBag className="h-5 w-5" />
            {(cart?.totalItems ?? 0) > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#14151a] px-1 text-[10px] font-semibold text-white">
                {cart?.totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e3e5ea] px-3 py-1.5 text-xs font-medium text-[#14151a] hover:bg-[#f7f7f9]"
              >
                <UserIcon className="h-3.5 w-3.5" />
                {user.fullName.split(" ")[0]}
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/register">Join</Link>
              </Button>
            </div>
          )}

          <button
            type="button"
            className="rounded-lg p-2 text-[#14151a] hover:bg-[#f7f7f9] lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#e3e5ea] bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646775]" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products mobile"
                className="pl-9"
              />
            </div>
          </form>
          <div className="flex flex-col gap-2">
            {NAV_CATEGORIES.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#14151a] hover:bg-[#f7f7f9]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-[#e3e5ea] pt-3 flex flex-wrap gap-2">
              {user ? (
                <>
                  <Button variant="outline" size="sm" asChild className="flex-1">
                    <Link to="/account" onClick={() => setMobileOpen(false)}>
                      Account ({user.fullName.split(" ")[0]})
                    </Link>
                  </Button>
                  {user.role === "ADMIN" && (
                    <Button variant="accent" size="sm" asChild className="flex-1">
                      <Link to="/admin" onClick={() => setMobileOpen(false)}>
                        Admin Panel
                      </Link>
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" asChild className="flex-1">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                  <Button size="sm" asChild className="flex-1">
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      Create Account
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
