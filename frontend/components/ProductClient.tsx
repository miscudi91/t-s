"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { useApp } from "./AppProviders";
import { formatPrice } from "../lib/format";
import Stars from "./Stars";

type Product = {
  id: number;
  title: string;
  brand: string | null;
  model: string | null;
  category_id: number;
  specs: Record<string, any> | null;
};

type Offer = {
  id: number;
  price: number;
  in_stock: boolean;
  url: string | null;
  shop_name: string | null;
};

export default function ProductClient({
  product,
  offers,
  similar,
}: {
  product: Product | null;
  offers: Offer[];
  similar: Product[];
}) {
  const { t, locale } = useApp();
  const [activeImage, setActiveImage] = useState<string | null>(
    product?.specs?.images?.[0] || null
  );

  const specs = product?.specs || {};
  const specRows = useMemo(() => {
    const entries = Object.entries(specs).filter(([key]) => !["description", "images", "vendor"].includes(key));
    return entries.map(([key, value]) => ({
      key,
      value: Array.isArray(value) ? value.join(", ") : typeof value === "object" ? JSON.stringify(value) : String(value),
    }));
  }, [specs]);

  const rating = product ? 4 + (product.id % 10) / 10 : 4.5;
  const minOfferPrice = offers.length ? Math.min(...offers.map((o) => o.price)) : null;

  if (!product) {
    return <div className="text-sm text-[var(--ec-muted)]">{t("empty")}</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="text-sm text-[var(--ec-muted)]">{product?.brand}</div>
        <h1 className="text-2xl font-semibold">{product?.title}</h1>
        <div className="mt-2 flex items-center gap-3 text-sm text-[var(--ec-muted)]">
          <span>{t("model_label")}: {product?.model || "—"}</span>
          <Stars rating={rating} />
        </div>
        {minOfferPrice !== null && (
          <div className="mt-2 text-sm font-semibold text-[var(--ec-accent)]">
            {t("price_from")} {formatPrice(minOfferPrice, locale)}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="space-y-6 rounded-lg border border-[var(--ec-border)] bg-white p-4">
          <div className="grid gap-4 md:grid-cols-[1fr_120px]">
            <div className="h-72 w-full rounded-md bg-slate-100">
              {activeImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={activeImage} alt={product?.title || ""} className="h-72 w-full rounded-md object-cover" />
              )}
            </div>
            <div className="flex gap-2 md:flex-col">
              {(product?.specs?.images || []).slice(0, 4).map((img: string) => (
                <button
                  key={img}
                  className={`h-16 w-16 rounded-md border ${activeImage === img ? "border-[var(--ec-accent)]" : "border-[var(--ec-border)]"}`}
                  onClick={() => setActiveImage(img)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={product?.title || ""} className="h-16 w-16 rounded-md object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold">{t("product_offers")}</h2>
            <div className="mt-4 divide-y divide-[var(--ec-border)]">
              {offers.map((offer) => (
                <div key={offer.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <div className="font-medium">{offer.shop_name}</div>
                    <div className="text-[var(--ec-muted)]">
                      {offer.in_stock ? t("in_stock") : t("out_of_stock")}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-[var(--ec-accent)]">{formatPrice(offer.price, locale)}</div>
                    <a
                      className="mt-2 inline-flex items-center justify-center rounded-md bg-[var(--ec-accent)] px-3 py-1 text-xs text-white transition hover:bg-[var(--ec-accent-2)]"
                      href={offer.url || "#"}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("go_to_shop")}
                    </a>
                  </div>
                </div>
              ))}
              {!offers.length && <div className="py-4 text-sm text-[var(--ec-muted)]">{t("no_offers")}</div>}
            </div>
          </div>
        </section>

        <section className="space-y-6 rounded-lg border border-[var(--ec-border)] bg-white p-4">
          <div>
            <h2 className="text-lg font-semibold">{t("product_specs")}</h2>
            <div className="mt-4 divide-y divide-[var(--ec-border)] text-sm">
              {specRows.map((row) => (
                <div key={row.key} className="flex items-center justify-between py-2">
                  <div className="text-[var(--ec-muted)]">{row.key}</div>
                  <div className="text-right">{row.value}</div>
                </div>
              ))}
              {!specRows.length && <div className="py-4 text-[var(--ec-muted)]">{t("empty")}</div>}
            </div>
          </div>
          {specs.description && (
            <div>
              <div className="text-sm font-semibold">{t("description")}</div>
              <p className="mt-2 text-sm text-[var(--ec-muted)]">{specs.description}</p>
            </div>
          )}
        </section>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t("product_similar")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {similar.map((item) => (
            <Link key={item.id} href={`/p/${item.id}`} className="rounded-lg border border-[var(--ec-border)] bg-white p-4 transition hover:shadow">
              <div className="text-xs text-[var(--ec-muted)]">{item.brand}</div>
              <div className="mt-1 font-medium">{item.title}</div>
            </Link>
          ))}
          {!similar.length && <div className="text-sm text-[var(--ec-muted)]">{t("empty")}</div>}
        </div>
      </section>
    </div>
  );
}
