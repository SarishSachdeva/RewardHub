"use client";

import { useRequireAuth } from "@/context/AuthContext";
import { useApi } from "@/lib/api";
import { fmtDate, discountLabel } from "@/lib/format";
import { card } from "@/components/ui";

const badge = {
  active: "bg-green-50 text-green-700",
  used: "bg-slate-100 text-slate-600",
  expired: "bg-red-50 text-red-600",
};

export default function CouponsPage() {
  const { user, loading } = useRequireAuth("customer");
  const { data, error, loading: dataLoading } = useApi(
    user ? "/coupons" : null
  );

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (dataLoading) return <p className="text-slate-500">Loading coupons...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My coupons</h1>
      {data.coupons.length === 0 ? (
        <p className="text-slate-500">
          No coupons yet. Redeem a reward to get one.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.coupons.map((c) => (
            <div key={c._id} className={card}>
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono font-bold text-lg">{c.code}</p>
                <span
                  className={`text-xs font-semibold rounded-full px-2 py-1 ${badge[c.status]}`}
                >
                  {c.status}
                </span>
              </div>
              <p className="text-sm mt-2">
                {c.title} ({discountLabel(c)})
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {c.status === "used"
                  ? `Used on ${fmtDate(c.usedAt)}`
                  : `Valid until ${fmtDate(c.expiresAt)}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
