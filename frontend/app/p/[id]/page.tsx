"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { api } from "../../../lib/api";
import { useApp } from "../../../components/AppProviders";
import { formatPrice } from "../../../lib/format";
import Stars from "../../../components/Stars";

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

type ProductListResponse = {
  items: Product[];
};

export default function ProductPage({ params }: { params: { id: string } }) {
  const { t, locale } = useApp();
  const [product, setProduct] = useState<Product | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  useEffect(() => {
    api<Product>(`/products/${params.id}`).then((data) => {
      setProduct(data);
      const images = data.specs?.images || [];
      if (images[0]) setActiveImage(images[0]);
    });
    api<Offer[]>(`/products/${params.id}/offers`).then(setOffers);
  }, [params.id]);

  useEffect(() => {
    if (!product?.category_id) return;
    api<ProductListResponse>(`/products/list?category_id=${product.category_id}&per_page=6`)
      .then((res) => {
        const filtered = (res.items || []).filter((item) => item.id !== product.id);
        setSimilar(filtered.slice(0, 4));
      })
      .catch(() => setSimilar([]));
  }, [product?.category_id, product?.id]);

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

  return (
    <div className="space-y-8">
      <div>
        <div className="text-sm text-slate-500">{product?.brand}</div>
        <h1 className="text-2xl font-semibold">{product?.title}</h1>
        <div className="mt-2 flex items-center gap-3 text-sm text-slate-500">
          <span>{t("model_label")}: {product?.model || "—"}</span>
          <Stars rating={rating} />
        </div>
        {minOfferPrice !== null && (
          <div className="mt-2 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
            {t("price_from")} {formatPrice(minOfferPrice, locale)}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-4 md:grid-cols-[1fr_120px]">
            <div className="h-72 w-full rounded-xl bg-slate-100 dark:bg-slate-800">
              {activeImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={activeImage} alt={product?.title || ""} className="h-72 w-full rounded-xl object-cover" />
              )}
            </div>
            <div className="flex gap-2 md:flex-col">
              {(product?.specs?.images || []).slice(0, 4).map((img: string) => (
                <button
                  key={img}
                  className={`h-16 w-16 rounded-lg border ${activeImage === img ? "border-cyan-400" : "border-slate-200"} dark:border-slate-700`}
                  onClick={() => setActiveImage(img)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt={product?.title || ""} className="h-16 w-16 rounded-lg object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold">{t("product_offers")}</h2>
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {offers.map((offer) => (
                <div key={offer.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <div className="font-medium">{offer.shop_name}</div>
                    <div className="text-slate-500">
                      {offer.in_stock ? t("in_stock") : t("out_of_stock")}
                    </div>
                  </div>
                <div className="text-right">
                  <div className="font-semibold">{formatPrice(offer.price, locale)}</div>
                  <a
                    className="mt-2 inline-flex items-center justify-center rounded-lg bg-cyan-600 px-3 py-1 text-xs text-white transition hover:bg-cyan-500"
                    href={offer.url || "#"}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("go_to_shop")}
                  </a>
                </div>
              </div>
              ))}
              {!offers.length && <div className="py-4 text-sm text-slate-500">{t("no_offers")}</div>}
            </div>
          </div>
        </section>

        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="text-lg font-semibold">{t("product_specs")}</h2>
            <div className="mt-4 divide-y divide-slate-200 text-sm dark:divide-slate-800">
              {specRows.map((row) => (
                <div key={row.key} className="flex items-center justify-between py-2">
                  <div className="text-slate-500">{row.key}</div>
                  <div className="text-right">{row.value}</div>
                </div>
              ))}
              {!specRows.length && <div className="py-4 text-slate-500">{t("empty")}</div>}
            </div>
          </div>
          {specs.description && (
            <div>
              <div className="text-sm font-semibold">{t("description")}</div>
              <p className="mt-2 text-sm text-slate-500">{specs.description}</p>
            </div>
          )}
        </section>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t("product_similar")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {similar.map((item) => (
            <Link key={item.id} href={`/p/${item.id}`} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">{item.brand}</div>
              <div className="mt-1 font-medium">{item.title}</div>
            </Link>
          ))}
          {!similar.length && <div className="text-sm text-slate-500">{t("empty")}</div>}
        </div>
      </section>
    </div>
  );
}
