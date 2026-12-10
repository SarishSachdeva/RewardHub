"use client";

import { useRequireAuth } from "@/context/AuthContext";
import { useApi } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { card } from "@/components/ui";

export default function AdminCustomersPage() {
  const { user, loading } = useRequireAuth("admin");
  const { data, error, loading: dataLoading } = useApi(
    user ? "/admin/customers" : null
  );

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (dataLoading) return <p className="text-slate-500">Loading customers...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Customers</h1>
      <div className={card + " overflow-x-auto"}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Balance</th>
              <th className="py-2 pr-4">Total earned</th>
              <th className="py-2">Joined</th>
            </tr>
          </thead>
          <tbody>
            {data.customers.map((c) => (
              <tr key={c._id} className="border-t border-slate-100">
                <td className="py-2 pr-4">{c.name}</td>
                <td className="py-2 pr-4">{c.email}</td>
                <td className="py-2 pr-4">{c.pointsBalance}</td>
                <td className="py-2 pr-4">{c.totalEarned}</td>
                <td className="py-2">{fmtDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
