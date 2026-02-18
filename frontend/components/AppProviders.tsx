"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createTranslator, Locale, LOCALES } from "../lib/i18n";

type Theme = "light" | "dark";

type AppContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: ReturnType<typeof createTranslator>;
};

const AppContext = createContext<AppContextValue | null>(null);

function resolveLocale(value: string | null): Locale {
  if (value && LOCALES.includes(value as Locale)) return value as Locale;
  return "ru";
}

function resolveTheme(value: string | null): Theme {
  return value === "dark" ? "dark" : "light";
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ru");
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const storedLocale = localStorage.getItem("locale");
    if (storedLocale) {
      setLocale(resolveLocale(storedLocale));
    } else {
      const nav = navigator.language.toLowerCase();
      if (nav.startsWith("en")) setLocale("en");
      if (nav.startsWith("tk")) setLocale("tk");
    }
    setTheme(resolveTheme(localStorage.getItem("theme")));
  }, []);

  useEffect(() => {
    localStorage.setItem("locale", locale);
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const t = useMemo(() => createTranslator(locale), [locale]);

  return (
    <AppContext.Provider value={{ locale, setLocale, theme, setTheme, t }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("AppProviders missing");
  return ctx;
}
