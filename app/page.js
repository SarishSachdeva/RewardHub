"use client";

import { useApi } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { inr } from "@/lib/format";
import { btnPrimary, card } from "@/components/ui";

export default function StorePage() {
  const { data, error, loading } = useApi("/products");
  const { add } = useCart();

  if (loading) return <p className="text-slate-500">Loading products...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const { products, spendPerPoint } = data;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Store</h1>
      <p className="text-slate-500 mb-6">
        Earn 1 point for every {inr(spendPerPoint)} you spend.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p._id} className={card}>
            <p className="text-xs uppercase tracking-wide text-slate-400">
              {p.category}
            </p>
            <h2 className="font-semibold mt-1">{p.name}</h2>
            <p className="text-sm text-slate-500 mt-1">{p.description}</p>
            <div className="flex items-center justify-between mt-4">
              <span className="font-bold">{inr(p.price)}</span>
              <span className="text-xs text-indigo-600 font-medium">
                +{Math.floor(p.price / spendPerPoint)} pts
              </span>
            </div>
            {p.stock > 0 ? (
              <button
                className={btnPrimary + " w-full mt-3"}
                onClick={() => add(p)}
              >
                Add to cart
              </button>
            ) : (
              <p className="text-center text-sm text-slate-400 mt-3">Sold out</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
