"use client";

import { StarIcon } from "@heroicons/react/20/solid";

export default function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  return (
    <div className="flex items-center gap-1 text-xs text-amber-500">
      {Array.from({ length: 5 }).map((_, idx) => (
        <StarIcon key={idx} className={`h-4 w-4 ${idx < full ? "" : "opacity-30"}`} />
      ))}
      <span className="ml-1 text-slate-500">{rating.toFixed(1)}</span>
    </div>
  );
}
