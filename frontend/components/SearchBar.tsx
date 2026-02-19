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
      api<{ items: Suggestion[] }>(`/search?q=${encodeURIComponent(query)}&per_page=6`)
        .then((res) => {
          setSuggestions(res.items || []);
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
        className="flex items-center gap-2 rounded-md border border-[var(--ec-border)] bg-white px-3 py-2 transition focus-within:border-[var(--ec-accent)]"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim().length === 0) return;
          router.push(`/search?q=${encodeURIComponent(query.trim())}`);
          setOpen(false);
        }}
      >
        <MagnifyingGlassIcon className="h-5 w-5 text-[var(--ec-muted)]" />
        <input
          className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--ec-muted)]"
          placeholder={t("search_placeholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
      </form>
      {open && suggestions.length > 0 && (
        <div className="absolute z-50 mt-2 w-full rounded-md border border-[var(--ec-border)] bg-white p-2 shadow-lg">
          {suggestions.map((item) => (
            <button
              key={item.id}
              className="w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-50"
              onMouseDown={() => router.push(`/p/${item.id}`)}
            >
              <div className="text-xs text-[var(--ec-muted)]">{item.brand || "—"}</div>
              <div className="font-medium">{item.title}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
