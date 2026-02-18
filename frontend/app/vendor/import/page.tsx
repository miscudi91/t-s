"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useApp } from "../../../components/AppProviders";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function VendorImportPage() {
  const { t } = useApp();
  const [token, setToken] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{ created: number; pending: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem("vendor-token") || "");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !token) return;
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`${API_URL}/vendor/csv-import`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!res.ok) throw new Error("Import failed");
      const data = await res.json();
      setResult(data);
      setError("");
    } catch (err) {
      setError(t("import_failed"));
    }
  }

  if (!token) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-sm text-slate-500">{t("auth_required")}</div>
        <Link href="/vendor/login" className="mt-2 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-slate-900">
          {t("vendor_login")}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-xl font-semibold">{t("vendor_import")}</h1>
      <p className="text-sm text-slate-500">{t("csv_format")}</p>
      <form className="space-y-3" onSubmit={submit}>
        <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-slate-900">
          {t("vendor_import")}
        </button>
      </form>
      {result && (
        <div className="text-sm text-slate-500">
          {t("created_label")}: {result.created}, {t("pending_label")}: {result.pending}
        </div>
      )}
      {error && <div className="text-sm text-red-500">{error}</div>}
    </div>
  );
}
