"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { api } from "../../lib/api";
import { useApp } from "../../components/AppProviders";
import { categoryLabel } from "../../lib/categories";

type Category = { id: number; parent_id: number | null; name: string; slug: string };

export default function CategoriesPage() {
  const { t, locale } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api<Category[]>("/categories").then(setCategories);
  }, []);

  const parents = useMemo(() => categories.filter((c) => c.parent_id === null), [categories]);
  const children = useMemo(() => categories.filter((c) => c.parent_id !== null), [categories]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">{t("categories")}</h1>
      <div className="space-y-6">
        {parents.map((parent) => {
          const sub = children.filter((c) => c.parent_id === parent.id);
          return (
            <div key={parent.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-lg font-semibold">{categoryLabel(parent.slug, locale, parent.name)}</div>
              <div className="mt-4 space-y-4">
                {sub.map((group) => {
                  const leaf = children.filter((c) => c.parent_id === group.id);
                  return (
                    <div key={group.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                      <div className="font-medium">{categoryLabel(group.slug, locale, group.name)}</div>
                      <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3">
                        {leaf.map((item) => (
                          <Link key={item.id} href={`/c/${item.slug}`} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm transition hover:border-cyan-200 hover:shadow dark:border-slate-800 dark:bg-slate-900">
                            {categoryLabel(item.slug, locale, item.name)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
