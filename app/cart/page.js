"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRequireAuth, useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { api, useApi } from "@/lib/api";
import { calcDiscount } from "@/lib/discount";
import { inr } from "@/lib/format";
import { btnPrimary, btnGhost, card } from "@/components/ui";

export default function CartPage() {
  const { user, loading } = useRequireAuth("customer");
  const { refresh } = useAuth();
  const { items, setQty, clear, subtotal, ready } = useCart();
  const { data: couponsData, reload: reloadCoupons } = useApi(
    user ? "/coupons" : null
  );
  const [couponCode, setCouponCode] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const activeCoupons = (couponsData?.coupons || []).filter(
    (c) => c.status === "active"
  );
  const selectedCoupon =
    activeCoupons.find((c) => c.code === couponCode) || null;
  // Live preview only; the server recalculates the real discount at checkout.
  const discount = calcDiscount(selectedCoupon, subtotal);
  const total = subtotal - discount;

  async function placeOrder() {
    setError(null);
    setBusy(true);
    try {
      const data = await api("/orders", {
        method: "POST",
        body: {
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
          couponCode: couponCode || undefined,
        },
      });
      setMessage(
        `Order placed! You earned ${data.order.pointsEarned} points.`
      );
      clear();
      setCouponCode("");
      refresh();
      reloadCoupons();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (!ready) return <p className="text-slate-500">Loading cart...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Your cart</h1>
      {message && (
        <p className="bg-green-50 text-green-700 rounded-lg px-4 py-3 mb-4">
          {message}
        </p>
      )}
      {error && (
        <p className="bg-red-50 text-red-700 rounded-lg px-4 py-3 mb-4">{error}</p>
      )}
      {items.length === 0 ? (
        <p className="text-slate-500">
          Your cart is empty.{" "}
          <button
            className="text-indigo-600 underline"
            onClick={() => router.push("/")}
          >
            Browse the store
          </button>
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-3">
            {items.map((i) => (
              <div
                key={i.productId}
                className={card + " flex items-center justify-between gap-3"}
              >
                <div>
                  <p className="font-medium">{i.name}</p>
                  <p className="text-sm text-slate-500">{inr(i.price)} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className={btnGhost + " px-3"}
                    onClick={() => setQty(i.productId, i.qty - 1)}
                  >
                    -
                  </button>
                  <span>{i.qty}</span>
                  <button
                    className={btnGhost + " px-3"}
                    onClick={() => setQty(i.productId, i.qty + 1)}
                  >
                    +
                  </button>
                </div>
                <p className="font-semibold">{inr(i.price * i.qty)}</p>
              </div>
            ))}
          </div>
          <div className={card + " h-fit"}>
            <label className="text-sm font-medium" htmlFor="coupon">
              Coupon
            </label>
            <select
              id="coupon"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm mt-1"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            >
              <option value="">No coupon</option>
              {activeCoupons.map((c) => (
                <option key={c._id} value={c.code}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
            <div className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{inr(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-{inr(discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-100">
                <span>Total</span>
                <span>{inr(total)}</span>
              </div>
            </div>
            <button
              className={btnPrimary + " w-full mt-4"}
              onClick={placeOrder}
              disabled={busy}
            >
              {busy ? "Placing order..." : "Place order"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
