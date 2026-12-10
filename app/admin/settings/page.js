"use client";

import { useState } from "react";
import { useRequireAuth } from "@/context/AuthContext";
import { api, useApi } from "@/lib/api";
import { btnPrimary, input, card } from "@/components/ui";

// Form starts from the loaded settings via useState initial values, so no
// effect is needed to copy server data into form state.
function SettingsForm({ settings }) {
  const [form, setForm] = useState({
    spendPerPoint: settings.spendPerPoint,
    expiryDays: settings.expiryDays,
    couponValidDays: settings.couponValidDays,
  });
  const [message, setMessage] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setSaveError(null);
    setMessage(null);
    setBusy(true);
    try {
      await api("/admin/settings", {
        method: "PUT",
        body: {
          spendPerPoint: Number(form.spendPerPoint),
          expiryDays: Number(form.expiryDays),
          couponValidDays: Number(form.couponValidDays),
        },
      });
      setMessage("Settings saved.");
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={card + " max-w-md"}>
      {message && (
        <p className="bg-green-50 text-green-700 rounded-lg px-4 py-3 mb-4">
          {message}
        </p>
      )}
      {saveError && <p className="text-sm text-red-600 mb-3">{saveError}</p>}
      <form onSubmit={save} className="space-y-3">
        <label className="block text-sm">
          Spend per point (₹)
          <input
            className={input + " mt-1"}
            type="number"
            min="1"
            value={form.spendPerPoint}
            onChange={(e) =>
              setForm({ ...form, spendPerPoint: e.target.value })
            }
            required
          />
        </label>
        <label className="block text-sm">
          Points expiry (days)
          <input
            className={input + " mt-1"}
            type="number"
            min="1"
            value={form.expiryDays}
            onChange={(e) => setForm({ ...form, expiryDays: e.target.value })}
            required
          />
        </label>
        <label className="block text-sm">
          Coupon validity (days)
          <input
            className={input + " mt-1"}
            type="number"
            min="1"
            value={form.couponValidDays}
            onChange={(e) =>
              setForm({ ...form, couponValidDays: e.target.value })
            }
            required
          />
        </label>
        <button className={btnPrimary + " w-full"} disabled={busy}>
          {busy ? "Saving..." : "Save settings"}
        </button>
      </form>
      <p className="text-xs text-slate-500 mt-4">
        Note: expiry changes apply to points earned afterwards.
      </p>
    </div>
  );
}

export default function AdminSettingsPage() {
  const { user, loading } = useRequireAuth("admin");
  const { data, error, loading: dataLoading } = useApi(
    user ? "/admin/settings" : null
  );

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;
  if (dataLoading) return <p className="text-slate-500">Loading settings...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      <SettingsForm settings={data.settings} />
    </div>
  );
}
