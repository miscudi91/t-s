"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { api } from "../../../lib/api";
import { useApp } from "../../../components/AppProviders";

export default function VendorLoginPage() {
  const { t } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api<{ access_token: string }>("/auth/vendor-login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("vendor-token", data.access_token);
      router.push("/vendor/offers");
    } catch (err) {
      setError(t("invalid_credentials"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-xl font-semibold">{t("vendor_login")}</h1>
      <p className="text-sm text-slate-500">{t("vendor_login_desc")}</p>
      <form className="space-y-3" onSubmit={onSubmit}>
        <input
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          placeholder={t("email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          placeholder={t("password")}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="text-sm text-red-500">{error}</div>}
        <button className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900" disabled={loading}>
          {t("login")}
        </button>
      </form>
    </div>
  );
}
