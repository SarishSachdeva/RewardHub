"use client";

import { useRequireAuth } from "@/context/AuthContext";
import { useApi } from "@/lib/api";
import { fmtDate, inr } from "@/lib/format";
import { card } from "@/components/ui";
import StatCard from "@/components/StatCard";

export default function AccountPage() {
  const { user, loading } = useRequireAuth("customer");
  const { data, error, loading: dataLoading } = useApi(
    user ? "/points" : null
  );
  const { data: ordersData } = useApi(user ? "/orders" : null);

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (dataLoading) return <p className="text-slate-500">Loading your points...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My account</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Points balance" value={data.balance} />
        <StatCard label="Total earned" value={data.totalEarned} />
        <StatCard
          label="Expiring in 7 days"
          value={data.expiringSoon}
          sub={
            data.nextExpiry
              ? `Next expiry: ${fmtDate(data.nextExpiry)}`
              : "Nothing expiring soon"
          }
        />
      </div>

      <h2 className="text-lg font-semibold mb-3">Points history</h2>
      <div className={card + " overflow-x-auto mb-8"}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              <th className="py-2 pr-4">Date</th>
              <th className="py-2 pr-4">Details</th>
              <th className="py-2 pr-4">Points</th>
              <th className="py-2">Remaining / Expiry</th>
            </tr>
          </thead>
          <tbody>
            {data.history.map((h) => (
              <tr key={h._id} className="border-t border-slate-100">
                <td className="py-2 pr-4 whitespace-nowrap">
                  {fmtDate(h.createdAt)}
                </td>
                <td className="py-2 pr-4">{h.description || h.type}</td>
                <td
                  className={`py-2 pr-4 font-medium ${
                    h.points >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {h.points > 0 ? `+${h.points}` : h.points}
                </td>
                <td className="py-2">
                  {h.type === "earn"
                    ? `${h.remainingPoints} left, expires ${fmtDate(h.expiresAt)}`
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-lg font-semibold mb-3">Recent orders</h2>
      <div className="space-y-3">
        {(ordersData?.orders || []).map((o) => (
          <div key={o._id} className={card}>
            <div className="flex justify-between text-sm">
              <span className="font-medium">
                Order #{o._id.slice(-6).toUpperCase()}
              </span>
              <span className="text-slate-500">{fmtDate(o.createdAt)}</span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              {o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}
            </p>
            <div className="flex justify-between text-sm mt-2">
              <span>
                Total: {inr(o.total)}
                {o.discount > 0 ? ` (saved ${inr(o.discount)})` : ""}
              </span>
              <span className="text-indigo-600">+{o.pointsEarned} pts</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
