"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowTrendingUpIcon } from "@heroicons/react/24/outline";

import { api } from "../lib/api";
import { useApp } from "../components/AppProviders";
import { categoryLabel } from "../lib/categories";
import { formatPrice } from "../lib/format";

type Category = { id: number; parent_id: number | null; name: string; slug: string };
type HomeCategory = { id: number; slug: string; name: string; count: number };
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
  categories: HomeCategory[];
  recommended: HomeProduct[];
  top: HomeProduct[];
};

export default function HomePage() {
  const { t, locale } = useApp();
  const [home, setHome] = useState<HomeResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api<HomeResponse>("/home").then(setHome).catch(() => setHome(null));
    api<Category[]>("/categories").then(setCategories);
  }, []);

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
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-8 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-cyan-950">
        <div className="absolute right-8 top-6 hidden h-40 w-56 rotate-2 overflow-hidden rounded-2xl border border-cyan-100 bg-white/70 shadow-xl dark:border-cyan-900/40 dark:bg-slate-900/70 lg:block">
          {home?.recommended?.[0]?.specs?.images?.[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={home.recommended[0].specs.images[0]}
              alt={home.recommended[0].title}
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-white/70 px-3 py-1 text-xs font-medium text-cyan-700 dark:border-cyan-900/50 dark:bg-slate-900/60 dark:text-cyan-200">
            <ArrowTrendingUpIcon className="h-4 w-4" />
            {t("hero_subtitle")}
          </div>
          <h1 className="text-3xl font-semibold leading-tight md:text-4xl">{t("hero_title")}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t("hero_subtitle")}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t("categories")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topLeafCategories.map((c) => (
            <Link key={c.id} href={`/c/${c.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-cyan-200 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="text-sm text-slate-500">{t("products_found")}: {c.count}</div>
              <div className="mt-2 font-medium">{categoryLabel(c.slug, locale, c.name)}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t("recommended")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(home?.recommended || []).map((item) => (
            <Link key={item.id} href={`/p/${item.id}`} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {item.specs?.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.specs.images[0]} alt={item.title} className="h-20 w-20 rounded-xl object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-xs text-slate-500">{item.brand}</div>
                  <div className="mt-1 font-medium">{item.title}</div>
                  <div className="mt-2 text-sm text-cyan-700 dark:text-cyan-300">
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
        <div className="grid gap-3">
          {(home?.top || []).map((item) => (
            <Link key={item.id} href={`/p/${item.id}`} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="text-xs text-slate-500">{item.brand}</div>
                <div className="mt-1 font-medium">{item.title}</div>
                <div className="mt-1 text-xs text-slate-500">{t("offers")}: {item.offers_count || 0}</div>
              </div>
              <div className="text-right text-sm font-semibold">
                {formatPrice(item.min_price, locale)}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
