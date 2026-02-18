"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { api, apiAuth } from "../../../lib/api";
import { useApp } from "../../../components/AppProviders";
import { categoryLabel } from "../../../lib/categories";

type Pending = {
  id: number;
  title: string;
  brand: string | null;
  model: string | null;
  shop_id: number;
};

type Category = { id: number; name: string; slug: string };

export default function AdminPendingPage() {
  const { t, locale } = useApp();
  const [token, setToken] = useState("");
  const [pending, setPending] = useState<Pending[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const leafCategories = useMemo(() => {
    const children = new Set(categories.map((c) => c.parent_id).filter(Boolean) as number[]);
    return categories.filter((c) => !children.has(c.id));
  }, [categories]);

  useEffect(() => {
    setToken(localStorage.getItem("admin-token") || "");
  }, []);

  async function load() {
    if (!token) return;
    const cats = await api<Category[]>("/categories");
    setCategories(cats);
    const data = await apiAuth<{ pending: Pending[] }>("/admin/pending", token);
    setPending(data.pending || []);
  }

  async function approve(id: number, category_id: number) {
    await apiAuth(`/admin/pending/${id}/approve`, token, {
      method: "POST",
      body: JSON.stringify({ category_id }),
    });
    load();
  }

  async function reject(id: number) {
    await apiAuth(`/admin/pending/${id}/reject`, token, { method: "POST" });
    load();
  }

  useEffect(() => {
    if (token) load();
  }, [token]);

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
        <h1 className="text-2xl font-semibold">{t("pending")}</h1>
        <Link href="/admin/products" className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
          {t("nav_admin")}
        </Link>
      </div>

      <div className="space-y-4">
        {pending.map((p) => (
          <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="font-medium">{p.title}</div>
            <div className="text-sm text-slate-500">{p.brand} · {p.model}</div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <select id={`cat-${p.id}`} className="rounded border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
                {leafCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {categoryLabel(c.slug, locale, c.name)}
                  </option>
                ))}
              </select>
              <button
                className="rounded bg-slate-900 px-3 py-2 text-sm text-white dark:bg-white dark:text-slate-900"
                onClick={() => {
                  const el = document.getElementById(`cat-${p.id}`) as HTMLSelectElement;
                  approve(p.id, Number(el.value));
                }}
              >
                {t("approve")}
              </button>
              <button className="rounded border border-slate-200 px-3 py-2 text-sm dark:border-slate-700" onClick={() => reject(p.id)}>
                {t("reject")}
              </button>
            </div>
          </div>
        ))}
        {!pending.length && <div className="text-sm text-slate-500">{t("empty")}</div>}
      </div>
    </div>
  );
}
