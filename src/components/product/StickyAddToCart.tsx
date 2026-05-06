"use client";

import { useCartStore, type CartProduct } from "@/stores/cart";

interface Props {
  product: CartProduct & { title: string };
}

export function StickyAddToCart({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 flex items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="flex-1 min-w-0">
        <p className="truncate text-xs font-semibold text-slate-700">{product.title}</p>
        <p className="text-sm font-black text-[#009FAD]">₹{product.price.toLocaleString()}</p>
      </div>
      <button
        onClick={() => addItem(product)}
        className="shrink-0 rounded-full bg-[#009FAD] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#007a87] active:scale-95"
      >
        Add to Bag
      </button>
    </div>
  );
}
