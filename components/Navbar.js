"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const customerLinks = [
  { href: "/", label: "Store" },
  { href: "/rewards", label: "Rewards" },
  { href: "/coupons", label: "Coupons" },
  { href: "/account", label: "Account" },
];

const adminLinks = [
  { href: "/admin", label: "Analytics" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/rewards", label: "Rewards" },
  { href: "/admin/settings", label: "Settings" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const links = user?.role === "admin" ? adminLinks : customerLinks;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="text-lg font-bold text-indigo-600">
          RewardHub
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3 text-sm flex-wrap justify-end">
          {user &&
            links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="px-2 py-1 text-slate-600 hover:text-indigo-600"
              >
                {l.label}
              </Link>
            ))}
          {user?.role === "customer" && (
            <>
              <span className="bg-indigo-50 text-indigo-700 rounded-full px-3 py-1 text-xs font-semibold">
                {user.pointsBalance} pts
              </span>
              <Link
                href="/cart"
                className="px-2 py-1 text-slate-600 hover:text-indigo-600"
              >
                Cart ({count})
              </Link>
            </>
          )}
          {user ? (
            <button
              onClick={logout}
              className="px-2 py-1 text-slate-600 hover:text-indigo-600"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="px-2 py-1 text-slate-600 hover:text-indigo-600"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
