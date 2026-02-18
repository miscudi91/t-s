import { Locale } from "./i18n";

export function formatPrice(value: number | null | undefined, locale: Locale) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const lang = locale === "ru" ? "ru-RU" : locale === "tk" ? "tk-TM" : "en-US";
  const formatter = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 });
  return `${formatter.format(value)} TMT`;
}
