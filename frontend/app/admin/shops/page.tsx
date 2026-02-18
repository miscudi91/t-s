"use client";

import { useApp } from "../../../components/AppProviders";

export default function AdminShopsPage() {
  const { t } = useApp();
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-2xl font-semibold">{t("shops")}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">{t("shops_desc")}</p>
    </div>
  );
}
