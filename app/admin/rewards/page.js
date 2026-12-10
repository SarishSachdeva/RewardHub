"use client";

import { useState } from "react";
import { useRequireAuth } from "@/context/AuthContext";
import { api, useApi } from "@/lib/api";
import { discountLabel } from "@/lib/format";
import { btnPrimary, btnGhost, input, card } from "@/components/ui";

export default function AdminRewardsPage() {
  const { user, loading } = useRequireAuth("admin");
  const { data, error, loading: dataLoading, reload } = useApi(
    user ? "/admin/rewards" : null
  );
  const [form, setForm] = useState({
    title: "",
    description: "",
    pointsCost: "",
    discountType: "flat",
    discountValue: "",
  });
  const [createError, setCreateError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function create(e) {
    e.preventDefault();
    setCreateError(null);
    setBusy(true);
    try {
      await api("/admin/rewards", {
        method: "POST",
        body: {
          title: form.title,
          description: form.description,
          pointsCost: Number(form.pointsCost),
          discountType: form.discountType,
          discountValue: Number(form.discountValue),
        },
      });
      setForm({
        title: "",
        description: "",
        pointsCost: "",
        discountType: "flat",
        discountValue: "",
      });
      reload();
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(reward) {
    await api(`/admin/rewards/${reward._id}`, {
      method: "PUT",
      body: { isActive: !reward.isActive },
    });
    reload();
  }

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (dataLoading) return <p className="text-slate-500">Loading rewards...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manage rewards</h1>
      <div className={card + " mb-6"}>
        <h2 className="font-semibold mb-3">Create a reward</h2>
        {createError && (
          <p className="text-sm text-red-600 mb-3">{createError}</p>
        )}
        <form onSubmit={create} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            className={input}
            placeholder="Title (e.g. ₹100 off)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <input
            className={input}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <input
            className={input}
            placeholder="Points cost"
            type="number"
            min="1"
            value={form.pointsCost}
            onChange={(e) => setForm({ ...form, pointsCost: e.target.value })}
            required
          />
          <select
            className={input}
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
          >
            <option value="flat">Flat amount off</option>
            <option value="percent">Percent off</option>
          </select>
          <input
            className={input}
            placeholder="Discount value"
            type="number"
            min="1"
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            required
          />
          <button className={btnPrimary} disabled={busy}>
            {busy ? "Creating..." : "Create reward"}
          </button>
        </form>
      </div>

      <div className="space-y-3">
        {data.rewards.map((r) => (
          <div
            key={r._id}
            className={card + " flex items-center justify-between gap-3"}
          >
            <div>
              <p className="font-medium">
                {r.title}{" "}
                <span className="text-slate-400 text-sm">
                  ({discountLabel(r)})
                </span>
              </p>
              <p className="text-sm text-slate-500">
                {r.pointsCost} points {r.isActive ? "" : "- inactive"}
              </p>
            </div>
            <button className={btnGhost} onClick={() => toggle(r)}>
              {r.isActive ? "Deactivate" : "Activate"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
