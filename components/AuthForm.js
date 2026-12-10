"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { btnPrimary, input, card } from "./ui";

// Shared by the login and register pages; mode decides which fields show.
export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const path = isRegister ? "/auth/register" : "/auth/login";
      const body = isRegister
        ? form
        : { email: form.email, password: form.password };
      const data = await api(path, { method: "POST", body });
      setUser(data.user);
      router.push(data.user.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={card + " max-w-md mx-auto"}>
      <h1 className="text-xl font-bold mb-4">
        {isRegister ? "Create your account" : "Welcome back"}
      </h1>
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      <form onSubmit={submit} className="space-y-3">
        {isRegister && (
          <input
            className={input}
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        )}
        <input
          className={input}
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          className={input}
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className={btnPrimary + " w-full"} disabled={busy}>
          {busy ? "Please wait..." : isRegister ? "Sign up" : "Log in"}
        </button>
      </form>
      <p className="text-sm text-slate-500 mt-4">
        {isRegister ? "Already have an account? " : "New to RewardHub? "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className="text-indigo-600 hover:underline"
        >
          {isRegister ? "Log in" : "Sign up"}
        </Link>
      </p>
      {!isRegister && (
        <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
          <p>Demo customer: demo@rewardhub.dev / Demo@123</p>
          <p>Demo admin: admin@rewardhub.dev / Admin@123</p>
        </div>
      )}
    </div>
  );
}
