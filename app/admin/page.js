"use client";

import { useRequireAuth } from "@/context/AuthContext";
import { useApi } from "@/lib/api";
import { inr } from "@/lib/format";
import { card } from "@/components/ui";
import StatCard from "@/components/StatCard";
import DailyChart from "@/components/DailyChart";

export default function AdminPage() {
  const { user, loading } = useRequireAuth("admin");
  const { data, error, loading: dataLoading } = useApi(
    user ? "/admin/analytics" : null
  );

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (dataLoading) return <p className="text-slate-500">Loading analytics...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const { stats, series, topCustomers, topRewards } = data;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Customers" value={stats.customers} />
        <StatCard
          label="Revenue"
          value={inr(stats.revenue)}
          sub={`${stats.orders} orders`}
        />
        <StatCard label="Points issued" value={stats.issued} />
        <StatCard
          label="Points redeemed"
          value={stats.redeemed}
          sub={`${stats.redemptionRate}% redemption rate`}
        />
        <StatCard label="Points expired" value={stats.expired} />
        <StatCard label="Active points" value={stats.active} />
      </div>

      <div className={card + " mb-6"}>
        <h2 className="font-semibold mb-3">Last 14 days</h2>
        <DailyChart series={series} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={card}>
          <h2 className="font-semibold mb-3">Top customers</h2>
          {topCustomers.map((c) => (
            <div key={c._id} className="flex justify-between text-sm py-1">
              <span>
                {c.name} <span className="text-slate-400">({c.email})</span>
              </span>
              <span className="font-medium">{c.totalEarned} pts</span>
            </div>
          ))}
        </div>
        <div className={card}>
          <h2 className="font-semibold mb-3">Most redeemed rewards</h2>
          {topRewards.map((r) => (
            <div key={r._id} className="flex justify-between text-sm py-1">
              <span>{r.title}</span>
              <span className="font-medium">{r.count} coupons</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
