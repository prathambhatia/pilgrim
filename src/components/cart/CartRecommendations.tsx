"use client";

import Image from "next/image";
import { useCartStore } from "@/stores/cart";
import products from "@/data/products.json";

export function CartRecommendations() {
  const { localCart, addItem } = useCartStore();
  const items = localCart?.lines ?? [];
  const cartIds = new Set(items.map((i) => i.product.id));
  const recs = products.filter((p) => !cartIds.has(p.id)).slice(0, 4);

  if (recs.length === 0) return null;

  return (
    <div className="border-t border-slate-100 px-5 py-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        You might also like
      </p>
      <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
        {recs.map((p) => (
          <div
            key={p.id}
            className="flex w-36 shrink-0 flex-col gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-2.5"
          >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
              <Image
                src={p.images[0]}
                alt={p.title}
                fill
                sizes="144px"
                className="object-cover"
              />
            </div>
            <p className="line-clamp-2 text-[11px] font-semibold text-slate-800 leading-snug">
              {p.title}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#009FAD]">₹{p.price}</span>
              <button
                onClick={() =>
                  addItem({
                    id: p.id,
                    slug: p.slug,
                    title: p.title,
                    price: p.price,
                    image: p.images[0],
                  })
                }
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#009FAD] text-white text-sm leading-none hover:bg-[#007a87] transition"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
