"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart";

export function Toast() {
  const { error, setError } = useCartStore();

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 4500);
    return () => clearTimeout(t);
  }, [error, setError]);

  if (!error) return null;

  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2">
      <div className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-red-200 bg-white px-4 py-3 shadow-2xl max-w-sm">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5">
            <path d="M12 9v4M12 17h.01M21 12A9 9 0 1 1 3 12a9 9 0 0 1 18 0z" />
          </svg>
        </div>
        <div className="flex-1 text-sm text-slate-700 leading-snug">
          {error}
        </div>
        <button
          onClick={() => setError(null)}
          className="shrink-0 text-slate-400 hover:text-slate-600 transition"
          aria-label="Dismiss"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
