"use client";

import { useInventoryStore } from "@/stores/inventory";

interface Props {
  productId: string;
  /** "compact" for cards, "full" for PDP */
  variant?: "compact" | "full";
}

export function StockBadge({ productId, variant = "compact" }: Props) {
  const stock = useInventoryStore((s) => s.stock[productId]);

  if (stock === undefined) return null;

  if (stock === 0) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 font-bold uppercase tracking-wider text-slate-500 ${
          variant === "full" ? "text-xs" : "text-[9px]"
        }`}
      >
        Sold Out
      </span>
    );
  }

  if (stock <= 5) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-bold uppercase tracking-wider text-amber-700 ${
          variant === "full" ? "text-xs" : "text-[9px]"
        }`}
      >
        Only {stock} left
      </span>
    );
  }

  if (variant === "full") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
        In Stock
      </span>
    );
  }

  return null;
}
