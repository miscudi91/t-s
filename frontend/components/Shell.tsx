"use client";

import Link from "next/link";
import { MoonIcon, SunIcon, LanguageIcon } from "@heroicons/react/24/outline";

import SearchBar from "./SearchBar";
import { useApp } from "./AppProviders";

export default function Shell({ children }: { children: React.ReactNode }) {
  const { t, locale, setLocale, theme, setTheme } = useApp();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            {t("brand")}
          </Link>
          <div className="hidden flex-1 lg:block">
            <SearchBar />
          </div>
          <nav className="ml-auto hidden items-center gap-4 text-sm text-slate-600 dark:text-slate-300 lg:flex">
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/categories">{t("nav_categories")}</Link>
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/compare">{t("nav_compare")}</Link>
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/vendor/login">{t("nav_vendor")}</Link>
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/admin/login">{t("nav_admin")}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-900">
              <LanguageIcon className="h-4 w-4 text-slate-400" />
              <select
                className="bg-transparent text-xs outline-none"
                value={locale}
                onChange={(e) => setLocale(e.target.value as typeof locale)}
              >
                <option value="ru">RU</option>
                <option value="en">EN</option>
                <option value="tk">TM</option>
              </select>
            </div>
            <button
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 pb-4 lg:hidden">
          <SearchBar />
          <nav className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/categories">{t("nav_categories")}</Link>
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/compare">{t("nav_compare")}</Link>
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/vendor/login">{t("nav_vendor")}</Link>
            <Link className="hover:text-slate-900 dark:hover:text-white" href="/admin/login">{t("nav_admin")}</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
