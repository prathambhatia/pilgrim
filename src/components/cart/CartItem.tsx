"use client";

import Image from "next/image";
import { useCartStore, type CartItem as CartItemType } from "@/stores/cart";

export function CartItem({ item }: { item: CartItemType }) {
  const { updateQty, removeItem } = useCartStore();

  return (
    <div className="flex gap-3 px-5 py-4">
      {/* Image */}
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
        <Image
          src={item.product.image}
          alt={item.product.title}
          fill
          sizes="80px"
          className="object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
          {item.product.title}
        </p>
        <p className="text-sm font-bold text-[#009FAD]">
          ₹{item.product.price.toLocaleString()}
        </p>

        <div className="flex items-center justify-between mt-auto pt-1">
          {/* Qty stepper */}
          <div className="flex items-center gap-1 rounded-full border border-slate-200 px-1">
            <button
              onClick={() => updateQty(item.lineId, item.quantity - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 transition text-lg leading-none"
            >
              −
            </button>
            <span className="w-6 text-center text-sm font-semibold text-slate-900 tabular-nums">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQty(item.lineId, item.quantity + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 transition text-lg leading-none"
            >
              +
            </button>
          </div>

          {/* Line total */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">
              ₹{(item.product.price * item.quantity).toLocaleString()}
            </span>
            <button
              onClick={() => removeItem(item.lineId)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition"
              aria-label="Remove"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
