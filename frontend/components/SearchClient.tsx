"use client";

import { useEffect, useState } from "react";

import { api } from "../lib/api";
import { useApp } from "./AppProviders";
import { formatPrice } from "../lib/format";
import Stars from "./Stars";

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

export default function SearchClient({
  initialQuery,
  initialData,
}: {
  initialQuery: string;
  initialData: ProductListResponse | null;
}) {
  const { t, locale } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [products, setProducts] = useState<Product[]>(initialData?.items || []);
  const [total, setTotal] = useState(initialData?.total || 0);
  const [sort, setSort] = useState("offers_desc");
  const [page, setPage] = useState(1);
  const perPage = 24;

  useEffect(() => {
    setQuery(initialQuery);
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    const qs = new URLSearchParams();
    qs.set("page", String(page));
    qs.set("per_page", String(perPage));
    if (query) qs.set("q", query);
    if (sort) qs.set("sort", sort);
    api<ProductListResponse>(`/search?${qs.toString()}`).then((res) => {
      setProducts(res.items || []);
      setTotal(res.total || 0);
    });
  }, [query, sort, page]);

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("search_results")}</h1>
        <p className="text-sm text-[var(--ec-muted)]">{t("products_found")}: {total}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--ec-border)] bg-white px-4 py-3 text-sm">
        <div className="text-[var(--ec-muted)]">{t("sort_label")}</div>
        <select
          className="rounded border border-[var(--ec-border)] px-3 py-2 text-sm"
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

      <div className="grid gap-3">
        {products.map((p) => {
          const rating = 4 + (p.id % 10) / 10;
          return (
            <a
              key={p.id}
              href={`/p/${p.id}`}
              className="grid items-center gap-4 rounded-lg border border-[var(--ec-border)] bg-white p-4 transition hover:shadow md:grid-cols-[90px_1fr_120px_140px]"
            >
              <div className="h-20 w-20 rounded-md bg-slate-100">
                {p.specs?.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.specs.images[0]} alt={p.title} className="h-20 w-20 rounded-md object-cover" />
                )}
              </div>
              <div>
                <div className="text-xs text-[var(--ec-muted)]">{p.brand}</div>
                <div className="mt-1 font-medium">{p.title}</div>
                <div className="mt-2">
                  <Stars rating={rating} />
                </div>
              </div>
              <div className="text-sm text-[var(--ec-muted)]">{p.offers_count || 0} {t("offers")}</div>
              <div className="text-right text-lg font-semibold text-[var(--ec-accent)]">
                {formatPrice(p.min_price, locale)}
              </div>
            </a>
          );
        })}
        {!products.length && <div className="text-sm text-[var(--ec-muted)]">{t("empty")}</div>}
      </div>

      <div className="flex items-center justify-between">
        <button
          className="rounded border border-[var(--ec-border)] px-3 py-1 text-sm disabled:opacity-50"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          {t("back")}
        </button>
        <div className="text-sm text-[var(--ec-muted)]">
          {t("page")} {page} {t("out_of")} {totalPages}
        </div>
        <button
          className="rounded border border-[var(--ec-border)] px-3 py-1 text-sm disabled:opacity-50"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        >
          {t("next")}
        </button>
      </div>
    </div>
  );
}
