import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-[#e3e5ea] bg-[#f7f7f9] text-[#14151a]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14151a] text-sm font-bold text-white">
              N
            </span>
            <span className="font-display text-lg font-bold tracking-tight">NEXORA</span>
          </div>
          <p className="text-sm leading-relaxed text-[#646775]">
            Thoughtfully engineered audio, workspace technology, and everyday carry designed for clarity and longevity.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">Shop</h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li><Link to="/products" className="hover:underline">All Products</Link></li>
            <li><Link to="/products?category=audio-sound" className="hover:underline">Audio & Sound</Link></li>
            <li><Link to="/products?category=workspace-tech" className="hover:underline">Workspace Tech</Link></li>
            <li><Link to="/products?category=watches-wearables" className="hover:underline">Watches & Wearables</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">Account</h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li><Link to="/account" className="hover:underline">Order History</Link></li>
            <li><Link to="/account?tab=wishlist" className="hover:underline">Saved Wishlist</Link></li>
            <li><Link to="/cart" className="hover:underline">Shopping Bag</Link></li>
            <li><Link to="/login" className="hover:underline">Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#646775]">Trust & Security</h3>
          <ul className="mt-3 space-y-2 text-sm text-[#646775]">
            <li>Argon2id & HttpOnly session security</li>
            <li>Razorpay Test Mode verified checkout</li>
            <li>Express & standard tracked delivery</li>
            <li>30-day transparent return policy</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#e3e5ea] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-[#646775] sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} NEXORA Commerce. Academic Full-Stack Mini-Project.</p>
          <p>Built with React, TypeScript, Express, PostgreSQL & Prisma.</p>
        </div>
      </div>
    </footer>
  );
}
