"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdjustmentsHorizontalIcon, FunnelIcon } from "@heroicons/react/24/outline";

import { api } from "../../../lib/api";
import { useApp } from "../../../components/AppProviders";
import { categoryLabel } from "../../../lib/categories";
import { formatPrice } from "../../../lib/format";
import Stars from "../../../components/Stars";

type Category = { id: number; name: string; slug: string; parent_id: number | null };
type Product = {
  id: number;
  title: string;
  brand: string | null;
  model: string | null;
  category_id: number;
  min_price: number | null;
  offers_count: number | null;
  specs: Record<string, any> | null;
};

type ProductListResponse = {
  items: Product[];
  total: number;
  page: number;
  per_page: number;
};

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const { t, locale } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("offers_desc");
  const [page, setPage] = useState(1);
  const perPage = 24;

  const category = categories.find((c) => c.slug === params.slug);
  const parent = categories.find((c) => c.id === category?.parent_id);
  const root = categories.find((c) => c.id === parent?.parent_id);

  useEffect(() => {
    api<Category[]>("/categories").then(setCategories);
  }, []);

  useEffect(() => {
    if (!category) return;
    api<{ brands: string[] }>(`/brands?category_id=${category.id}`).then((res) => setBrands(res.brands || []));
  }, [category?.id]);

  useEffect(() => {
    if (!category) return;
    setPage(1);
    setSelectedBrands([]);
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
  }, [category?.id]);

  useEffect(() => {
    if (!category) return;
    const qs = new URLSearchParams();
    qs.set("category_id", String(category.id));
    qs.set("page", String(page));
    qs.set("per_page", String(perPage));
    if (query) qs.set("q", query);
    if (selectedBrands.length) qs.set("brands", selectedBrands.join(","));
    if (minPrice) qs.set("min_price", minPrice);
    if (maxPrice) qs.set("max_price", maxPrice);
    if (sort) qs.set("sort", sort);
    api<ProductListResponse>(`/products/list?${qs.toString()}`).then((res) => {
      setProducts(res.items || []);
      setTotal(res.total || 0);
    });
  }, [category?.id, query, selectedBrands, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    if (!category || !query || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(() => {
      api<ProductListResponse>(`/products/list?q=${encodeURIComponent(query)}&per_page=6&category_id=${category.id}`)
        .then((res) => setSuggestions(res.items || []))
        .catch(() => setSuggestions([]));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, category?.id]);

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const breadcrumb = useMemo(() => {
    const parts = [];
    if (root) parts.push(root);
    if (parent) parts.push(parent);
    if (category) parts.push(category);
    return parts;
  }, [root, parent, category]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-slate-500">
          {breadcrumb.map((item, idx) => (
            <span key={item.id}>
              {idx > 0 && " / "}
              {categoryLabel(item.slug, locale, item.name)}
            </span>
          ))}
        </div>
        <h1 className="text-2xl font-semibold">{categoryLabel(category?.slug || "", locale, category?.name)}</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FunnelIcon className="h-4 w-4 text-slate-400" />
            {t("filters")}
          </div>
          <div>
            <div className="text-sm font-semibold">{t("search_action")}</div>
            <div className="relative">
              <input
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-900"
                placeholder={t("search_placeholder")}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
              {suggestions.length > 0 && (
                <div className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs shadow dark:border-slate-700 dark:bg-slate-900">
                  {suggestions.map((item) => (
                    <Link key={item.id} href={`/p/${item.id}`} className="block rounded px-2 py-1 hover:bg-slate-50 dark:hover:bg-slate-800">
                      {item.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold">{t("filter_brand")}</div>
            <div className="mt-2 max-h-48 space-y-1 overflow-auto pr-1 text-sm">
              {brands.map((b) => (
                <label key={b} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(b)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedBrands((prev) => [...prev, b]);
                      } else {
                        setSelectedBrands((prev) => prev.filter((x) => x !== b));
                      }
                      setPage(1);
                    }}
                  />
                  {b}
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold">{t("filter_price")}, TMT</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-900"
                placeholder={t("min_label")}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
              />
              <input
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-900"
                placeholder={t("max_label")}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
          <button
            className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            onClick={() => {
              setQuery("");
              setSelectedBrands([]);
              setMinPrice("");
              setMaxPrice("");
              setSort("offers_desc");
              setPage(1);
            }}
          >
            {t("filter_clear")}
          </button>
        </aside>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="text-slate-500">{t("products_found")}: {total}</div>
            <div className="flex items-center gap-2">
              <AdjustmentsHorizontalIcon className="h-4 w-4 text-slate-400" />
              <span className="text-slate-500">{t("sort_label")}:</span>
              <select
                className="rounded border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="offers_desc">{t("sort_popular")}</option>
                <option value="price_asc">{t("sort_price_asc")}</option>
                <option value="price_desc">{t("sort_price_desc")}</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3">
            {products.map((p) => {
              const rating = 4 + (p.id % 10) / 10;
              return (
                <Link
                  key={p.id}
                  href={`/p/${p.id}`}
                  className="grid items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[90px_1fr_120px_140px]"
                >
                  <div className="h-20 w-20 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {p.specs?.images?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.specs.images[0]} alt={p.title} className="h-20 w-20 rounded-xl object-cover" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">{p.brand}</div>
                    <div className="mt-1 font-medium">{p.title}</div>
                    <div className="mt-2">
                      <Stars rating={rating} />
                    </div>
                  </div>
                  <div className="text-sm text-slate-500">{p.offers_count || 0} {t("offers")}</div>
                  <div className="text-right text-lg font-semibold text-slate-900 dark:text-white">
                    {formatPrice(p.min_price, locale)}
                  </div>
                </Link>
              );
            })}
            {!products.length && <div className="text-sm text-slate-500">{t("empty")}</div>}
          </div>

          <div className="flex items-center justify-between">
            <button
              className="rounded border border-slate-200 px-3 py-1 text-sm disabled:opacity-50 dark:border-slate-700"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {t("back")}
            </button>
            <div className="text-sm text-slate-500">
              {t("page")} {page} {t("out_of")} {totalPages}
            </div>
            <button
              className="rounded border border-slate-200 px-3 py-1 text-sm disabled:opacity-50 dark:border-slate-700"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              {t("next")}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
