"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { api, apiAuth } from "../../../lib/api";
import { useApp } from "../../../components/AppProviders";

type Product = { id: number; title: string; brand: string | null; model: string | null };

export default function AdminProductsPage() {
  const { t } = useApp();
  const [token, setToken] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [primaryId, setPrimaryId] = useState("");
  const [duplicateId, setDuplicateId] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem("admin-token") || "");
  }, []);

  async function load() {
    const list = await api<Product[]>("/products?limit=50");
    setProducts(list || []);
  }

  async function merge() {
    if (!token || !primaryId || !duplicateId) return;
    await apiAuth(`/admin/merge-products?primary_id=${primaryId}&duplicate_id=${duplicateId}`, token, {
      method: "POST",
    });
    setPrimaryId("");
    setDuplicateId("");
    load();
  }

  useEffect(() => {
    load();
  }, []);

  if (!token) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-sm text-slate-500">{t("auth_required")}</div>
        <Link href="/admin/login" className="mt-2 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-slate-900">
          {t("admin_login")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("nav_admin")}</h1>
        <Link href="/admin/pending" className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
          {t("pending")}
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-sm font-medium">{t("merge")}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            className="rounded border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            placeholder="Primary ID"
            value={primaryId}
            onChange={(e) => setPrimaryId(e.target.value)}
          />
          <input
            className="rounded border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            placeholder="Duplicate ID"
            value={duplicateId}
            onChange={(e) => setDuplicateId(e.target.value)}
          />
          <button className="rounded bg-slate-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-slate-900" onClick={merge}>
            {t("merge")}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-sm font-medium">{t("latest_products")}</div>
        <div className="mt-4 grid gap-2">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded border border-slate-200 p-2 text-sm dark:border-slate-800">
              <div>
                <div className="font-medium">#{p.id} {p.title}</div>
                <div className="text-slate-500">{p.brand} · {p.model}</div>
              </div>
              <button className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700">Edit</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
