"use client";

import { useState } from "react";
import { useRequireAuth, useAuth } from "@/context/AuthContext";
import { api, useApi } from "@/lib/api";
import { discountLabel } from "@/lib/format";
import { btnPrimary, card } from "@/components/ui";

export default function RewardsPage() {
  const { user, loading } = useRequireAuth("customer");
  const { refresh } = useAuth();
  const { data, error, loading: dataLoading } = useApi(
    user ? "/rewards" : null
  );
  const [message, setMessage] = useState(null);
  const [redeemError, setRedeemError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  async function redeem(id) {
    setRedeemError(null);
    setBusyId(id);
    try {
      const result = await api(`/rewards/${id}/redeem`, { method: "POST" });
      setMessage(`You got coupon ${result.coupon.code}! Use it at checkout.`);
      refresh();
    } catch (err) {
      setRedeemError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (dataLoading) return <p className="text-slate-500">Loading rewards...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Rewards</h1>
      <p className="text-slate-500 mb-6">You have {user.pointsBalance} points.</p>
      {message && (
        <p className="bg-green-50 text-green-700 rounded-lg px-4 py-3 mb-4">
          {message}
        </p>
      )}
      {redeemError && (
        <p className="bg-red-50 text-red-700 rounded-lg px-4 py-3 mb-4">
          {redeemError}
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.rewards.map((r) => {
          const progress = Math.min(
            100,
            Math.round((user.pointsBalance / r.pointsCost) * 100)
          );
          const canAfford = user.pointsBalance >= r.pointsCost;
          return (
            <div key={r._id} className={card}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{r.title}</h2>
                  <p className="text-sm text-slate-500 mt-1">{r.description}</p>
                </div>
                <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full px-2 py-1 whitespace-nowrap">
                  {discountLabel(r)}
                </span>
              </div>
              <p className="text-sm mt-3">{r.pointsCost} points</p>
              <div className="h-2 bg-slate-100 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-indigo-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <button
                className={btnPrimary + " w-full mt-4"}
                disabled={!canAfford || busyId === r._id}
                onClick={() => redeem(r._id)}
              >
                {busyId === r._id ? "Redeeming..." : "Redeem"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
