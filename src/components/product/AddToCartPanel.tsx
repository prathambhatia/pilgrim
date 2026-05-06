"use client";

import { useCartStore, type CartProduct } from "@/stores/cart";
import { useInventoryStore } from "@/stores/inventory";

interface Props {
  product: CartProduct;
}

export function AddToCartPanel({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const stock = useInventoryStore((s) => s.stock[product.id]);
  const isSoldOut = stock === 0;

  return (
    <div className="hidden lg:flex gap-3">
      <button
        disabled={isSoldOut}
        onClick={() => addItem(product)}
        className="flex-1 rounded-full bg-[#009FAD] py-3.5 text-sm font-bold text-white transition hover:bg-[#007a87] active:scale-95 disabled:bg-slate-300 disabled:cursor-not-allowed"
      >
        {isSoldOut ? "Sold Out" : "Add to Bag"}
      </button>
      <button
        disabled={isSoldOut}
        onClick={() => addItem(product)}
        className="flex-1 rounded-full border-2 border-[#009FAD] py-3.5 text-sm font-bold text-[#009FAD] transition hover:bg-teal-50 disabled:border-slate-300 disabled:text-slate-400 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      >
        Buy Now
      </button>
    </div>
  );
}
