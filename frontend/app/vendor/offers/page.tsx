"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { apiAuth } from "../../../lib/api";
import { useApp } from "../../../components/AppProviders";

type Offer = {
  id: number;
  product_id: number;
  title: string;
  price: number;
  in_stock: boolean;
  url: string | null;
};

export default function VendorOffersPage() {
  const { t } = useApp();
  const [token, setToken] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [url, setUrl] = useState("");
  const [inStock, setInStock] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem("vendor-token") || "");
  }, []);

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      const data = await apiAuth<{ offers: Offer[] }>("/vendor/offers", token);
      setOffers(data.offers || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) load();
  }, [token]);

  async function save(offer: Offer) {
    if (!token) return;
    await apiAuth(`/vendor/offer/${offer.id}`, token, {
      method: "PUT",
      body: JSON.stringify({ price: offer.price, in_stock: offer.in_stock, url: offer.url }),
    });
    load();
  }

  async function createOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !title || !price) return;
    const payload = {
      title,
      price: Number(price),
      url: url || null,
      in_stock: inStock,
    };
    const res = await apiAuth<{ offer: Offer | null; pending: any }>("/vendor/offer", token, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (res.offer) {
      setNotice(t("offer_created"));
    } else {
      setNotice(t("offer_pending"));
    }
    setTitle("");
    setPrice("");
    setUrl("");
    setInStock(true);
    load();
  }

  if (!token) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="text-sm text-slate-500">{t("auth_required")}</div>
        <Link href="/vendor/login" className="mt-2 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-slate-900">
          {t("vendor_login")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("vendor_offers")}</h1>
        <Link href="/vendor/import" className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
          {t("vendor_import")}
        </Link>
      </div>

      <form onSubmit={createOffer} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 font-medium">{t("vendor_create")}</div>
        <div className="grid gap-3 md:grid-cols-[1fr_140px_1fr_140px_120px]">
          <input
            className="rounded border border-slate-200 px-2 py-2 dark:border-slate-700 dark:bg-slate-900"
            placeholder={t("search_placeholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="rounded border border-slate-200 px-2 py-2 dark:border-slate-700 dark:bg-slate-900"
            placeholder="TMT"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <input
            className="rounded border border-slate-200 px-2 py-2 dark:border-slate-700 dark:bg-slate-900"
            placeholder="https://"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <select
            className="rounded border border-slate-200 px-2 py-2 dark:border-slate-700 dark:bg-slate-900"
            value={inStock ? "1" : "0"}
            onChange={(e) => setInStock(e.target.value === "1")}
          >
            <option value="1">{t("in_stock")}</option>
            <option value="0">{t("out_of_stock")}</option>
          </select>
          <button className="rounded bg-slate-900 px-3 py-2 text-sm text-white dark:bg-white dark:text-slate-900">
            {t("save")}
          </button>
        </div>
        {notice && <div className="mt-2 text-xs text-slate-500">{notice}</div>}
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        {loading && <div className="text-sm text-slate-500">{t("loading")}</div>}
        <div className="space-y-4">
          {offers.map((offer) => (
            <div key={offer.id} className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
              <Link href={`/p/${offer.product_id}`} className="font-medium hover:underline">
                {offer.title}
              </Link>
              <div className="mt-2 grid gap-3 md:grid-cols-[140px_140px_1fr_120px]">
                <input
                  className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                  type="number"
                  value={offer.price}
                  onChange={(e) => {
                    const value = Number(e.target.value || 0);
                    setOffers((prev) => prev.map((o) => (o.id === offer.id ? { ...o, price: value } : o)));
                  }}
                />
                <select
                  className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                  value={offer.in_stock ? "1" : "0"}
                  onChange={(e) => {
                    setOffers((prev) => prev.map((o) => (o.id === offer.id ? { ...o, in_stock: e.target.value === "1" } : o)));
                  }}
                >
                  <option value="1">{t("in_stock")}</option>
                  <option value="0">{t("out_of_stock")}</option>
                </select>
                <input
                  className="rounded border border-slate-200 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                  value={offer.url || ""}
                  onChange={(e) => {
                    setOffers((prev) => prev.map((o) => (o.id === offer.id ? { ...o, url: e.target.value } : o)));
                  }}
                />
                <button
                  className="rounded bg-slate-900 px-3 py-1 text-sm text-white dark:bg-white dark:text-slate-900"
                  onClick={() => save(offer)}
                >
                  {t("save")}
                </button>
              </div>
            </div>
          ))}
          {!offers.length && !loading && <div className="text-sm text-slate-500">{t("empty")}</div>}
        </div>
      </div>
    </div>
  );
}
