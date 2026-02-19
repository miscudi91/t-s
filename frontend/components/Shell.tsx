"use client";

import Link from "next/link";
import { MoonIcon, SunIcon, LanguageIcon } from "@heroicons/react/24/outline";

import SearchBar from "./SearchBar";
import { useApp } from "./AppProviders";

export default function Shell({ children }: { children: React.ReactNode }) {
  const { t, locale, setLocale, theme, setTheme } = useApp();

  return (
    <div className="min-h-screen bg-[var(--ec-bg)] text-[var(--ec-text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--ec-border)] bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-4">
          <Link href="/" className="text-xl font-semibold tracking-tight text-[var(--ec-accent)]">
            {t("brand")}
          </Link>
          <div className="hidden flex-1 lg:block">
            <SearchBar />
          </div>
          <nav className="ml-auto hidden items-center gap-4 text-sm text-[var(--ec-muted)] lg:flex">
            <Link className="hover:text-[var(--ec-accent)]" href="/categories">{t("nav_categories")}</Link>
            <Link className="hover:text-[var(--ec-accent)]" href="/compare">{t("nav_compare")}</Link>
            <Link className="hover:text-[var(--ec-accent)]" href="/vendor/login">{t("nav_vendor")}</Link>
            <Link className="hover:text-[var(--ec-accent)]" href="/admin/login">{t("nav_admin")}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border border-[var(--ec-border)] bg-white px-2 py-1 text-xs">
              <LanguageIcon className="h-4 w-4 text-[var(--ec-muted)]" />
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
              className="rounded-md border border-[var(--ec-border)] bg-white p-2 text-[var(--ec-muted)] transition hover:text-[var(--ec-accent)]"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 pb-4 lg:hidden">
          <SearchBar />
          <nav className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--ec-muted)]">
            <Link className="hover:text-[var(--ec-accent)]" href="/categories">{t("nav_categories")}</Link>
            <Link className="hover:text-[var(--ec-accent)]" href="/compare">{t("nav_compare")}</Link>
            <Link className="hover:text-[var(--ec-accent)]" href="/vendor/login">{t("nav_vendor")}</Link>
            <Link className="hover:text-[var(--ec-accent)]" href="/admin/login">{t("nav_admin")}</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-6">{children}</main>
    </div>
  );
}
