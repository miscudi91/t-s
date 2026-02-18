"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

import { api } from "../lib/api";
import { useApp } from "./AppProviders";

type Suggestion = { id: number; title: string; brand: string | null };

export default function SearchBar({ className = "" }: { className?: string }) {
  const { t } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    timer.current = window.setTimeout(() => {
      api<Suggestion[]>(`/products?q=${encodeURIComponent(query)}&limit=6`)
        .then((res) => {
          setSuggestions(res || []);
          setOpen(true);
        })
        .catch(() => setSuggestions([]));
    }, 200);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [query]);

  return (
    <div className={`relative ${className}`}>
      <form
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm transition focus-within:border-cyan-400 dark:border-slate-700 dark:bg-slate-900"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim().length === 0) return;
          router.push(`/search?q=${encodeURIComponent(query.trim())}`);
          setOpen(false);
        }}
      >
        <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
        <input
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          placeholder={t("search_placeholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
      </form>
      {open && suggestions.length > 0 && (
        <div className="absolute z-50 mt-2 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {suggestions.map((item) => (
            <button
              key={item.id}
              className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
              onMouseDown={() => router.push(`/p/${item.id}`)}
            >
              <div className="text-xs text-slate-500">{item.brand || "—"}</div>
              <div className="font-medium">{item.title}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
