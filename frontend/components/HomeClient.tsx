"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowTrendingUpIcon } from "@heroicons/react/24/outline";

import { useApp } from "./AppProviders";
import { categoryLabel } from "../lib/categories";
import { formatPrice } from "../lib/format";

type Category = { id: number; parent_id: number | null; name: string; slug: string };
type HomeProduct = {
  id: number;
  title: string;
  brand: string | null;
  min_price: number | null;
  offers_count: number | null;
  specs: Record<string, any> | null;
  category_id: number;
};

type HomeResponse = {
  categories: { id: number; slug: string; name: string; count: number }[];
  recommended: HomeProduct[];
  top: HomeProduct[];
};

export default function HomeClient({ home, categories }: { home: HomeResponse | null; categories: Category[] }) {
  const { t, locale } = useApp();

  const topLeafCategories = useMemo(() => {
    if (!home) return [];
    const children = new Set(categories.map((c) => c.parent_id).filter(Boolean) as number[]);
    const leaf = categories.filter((c) => !children.has(c.id));
    const counts = new Map(home.categories.map((c) => [c.id, c.count]));
    return leaf
      .map((c) => ({ ...c, count: counts.get(c.id) || 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [home, categories]);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="rounded-lg border border-[var(--ec-border)] bg-white p-4">
          <div className="mb-3 text-sm font-semibold">{t("categories")}</div>
          <div className="space-y-2 text-sm">
            {topLeafCategories.map((c) => (
              <Link key={c.id} href={`/c/${c.slug}`} className="block rounded-md px-2 py-2 hover:bg-slate-50">
                <div className="font-medium">{categoryLabel(c.slug, locale, c.name)}</div>
                <div className="text-xs text-[var(--ec-muted)]">{t("products_found")}: {c.count}</div>
              </Link>
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden rounded-lg border border-[var(--ec-border)] bg-white p-6">
          <div className="absolute right-6 top-6 hidden h-48 w-64 overflow-hidden rounded-lg border border-[var(--ec-border)] bg-white lg:block">
            {home?.recommended?.[0]?.specs?.images?.[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={home.recommended[0].specs.images[0]} alt={home.recommended[0].title} className="h-full w-full object-cover" />
            )}
          </div>
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ec-border)] px-3 py-1 text-xs text-[var(--ec-muted)]">
              <ArrowTrendingUpIcon className="h-4 w-4" />
              {t("hero_subtitle")}
            </div>
            <h1 className="text-3xl font-semibold leading-tight">{t("hero_title")}</h1>
            <p className="text-sm text-[var(--ec-muted)]">{t("hero_subtitle")}</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t("recommended")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(home?.recommended || []).map((item) => (
            <Link key={item.id} href={`/p/${item.id}`} className="rounded-lg border border-[var(--ec-border)] bg-white p-4 hover:shadow">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-md bg-slate-100">
                  {item.specs?.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.specs.images[0]} alt={item.title} className="h-20 w-20 rounded-md object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-xs text-[var(--ec-muted)]">{item.brand}</div>
                  <div className="mt-1 font-medium">{item.title}</div>
                  <div className="mt-2 text-sm font-semibold text-[var(--ec-accent)]">
                    {t("price_from")} {formatPrice(item.min_price, locale)}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t("top_sales")}</h2>
        <div className="grid gap-2">
          {(home?.top || []).map((item) => (
            <Link key={item.id} href={`/p/${item.id}`} className="flex items-center justify-between rounded-lg border border-[var(--ec-border)] bg-white p-4 hover:shadow">
              <div>
                <div className="text-xs text-[var(--ec-muted)]">{item.brand}</div>
                <div className="mt-1 font-medium">{item.title}</div>
                <div className="mt-1 text-xs text-[var(--ec-muted)]">{t("offers")}: {item.offers_count || 0}</div>
              </div>
              <div className="text-right text-sm font-semibold text-[var(--ec-accent)]">
                {formatPrice(item.min_price, locale)}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
