"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { api } from "../../lib/api";
import { useApp } from "../../components/AppProviders";
import { formatPrice } from "../../lib/format";

type Product = {
  id: number;
  title: string;
  brand: string | null;
  model: string | null;
};

type Offer = {
  id: number;
  product_id: number;
  price: number;
  in_stock: boolean;
  url: string | null;
};

type CompareResponse = {
  products: Product[];
  offers: Offer[];
};

export default function ComparePage() {
  const { t, locale } = useApp();
  const params = useSearchParams();
  const ids = params.get("id") || params.get("ids") || "";
  const [data, setData] = useState<CompareResponse | null>(null);

  useEffect(() => {
    if (!ids) return;
    api<CompareResponse>(`/compare?ids=${ids}`).then(setData).catch(() => setData(null));
  }, [ids]);

  const offersByProduct = useMemo(() => {
    const map = new Map<number, Offer[]>();
    (data?.offers || []).forEach((offer) => {
      const list = map.get(offer.product_id) || [];
      list.push(offer);
      map.set(offer.product_id, list);
    });
    return map;
  }, [data]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("compare_title")}</h1>
      {!ids && (
        <p className="text-sm text-slate-500">/compare?id=1,2,3</p>
      )}
      {data && (
        <div className="overflow-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">{t("brand_label")}</th>
                <th className="px-4 py-3 text-left">{t("price")}</th>
                <th className="px-4 py-3 text-left">{t("offers")}</th>
              </tr>
            </thead>
            <tbody>
              {(data.products || []).map((product) => {
                const offers = offersByProduct.get(product.id) || [];
                const minPrice = offers.length ? Math.min(...offers.map((o) => o.price)) : null;
                return (
                  <tr key={product.id} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="px-4 py-3">#{product.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{product.title}</div>
                      <div className="text-xs text-slate-500">{product.brand}</div>
                    </td>
                    <td className="px-4 py-3">{formatPrice(minPrice, locale)}</td>
                    <td className="px-4 py-3">{offers.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {!data && ids && <div className="text-sm text-slate-500">{t("empty")}</div>}
    </div>
  );
}
