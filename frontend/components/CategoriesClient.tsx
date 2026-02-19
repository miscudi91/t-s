"use client";

import Link from "next/link";

import { useApp } from "./AppProviders";
import { categoryLabel } from "../lib/categories";

type Category = { id: number; parent_id: number | null; name: string; slug: string };

export default function CategoriesClient({ categories }: { categories: Category[] }) {
  const { t, locale } = useApp();
  const parents = categories.filter((c) => c.parent_id === null);
  const children = categories.filter((c) => c.parent_id !== null);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">{t("categories")}</h1>
      <div className="space-y-6">
        {parents.map((parent) => {
          const sub = children.filter((c) => c.parent_id === parent.id);
          return (
            <div key={parent.id} className="rounded-lg border border-[var(--ec-border)] bg-white p-4">
              <div className="text-lg font-semibold">{categoryLabel(parent.slug, locale, parent.name)}</div>
              <div className="mt-4 space-y-4">
                {sub.map((group) => {
                  const leaf = children.filter((c) => c.parent_id === group.id);
                  return (
                    <div key={group.id} className="rounded-md border border-[var(--ec-border)] bg-slate-50 p-3">
                      <div className="font-medium">{categoryLabel(group.slug, locale, group.name)}</div>
                      <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3">
                        {leaf.map((item) => (
                          <Link key={item.id} href={`/c/${item.slug}`} className="rounded-md border border-[var(--ec-border)] bg-white px-2 py-1 text-sm transition hover:shadow">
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
