"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/stores/cart";
import { StepperSection } from "@/components/cart/StepperSection";
import { getDiscount, getActiveTier } from "@/lib/discount";

export default function CartPage() {
  const { localCart, updateQty, removeItem, total, clearCart } = useCartStore();
  const items = localCart?.lines ?? [];
  const cartTotal = total();
  const cartDiscount = getDiscount(cartTotal);
  const cartTier = getActiveTier(cartTotal);
  const cartGrandTotal = cartTotal - cartDiscount;

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-5 px-4 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#009FAD" strokeWidth="1.5">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 01-8 0" />
          </svg>
        </div>
        <h1 className="text-2xl font-black text-slate-900">Your bag is empty</h1>
        <p className="text-slate-500">Looks like you haven&apos;t added anything yet.</p>
        <Link
          href="/"
          className="rounded-full bg-[#009FAD] px-8 py-3 text-sm font-bold text-white hover:bg-[#007a87] transition"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-900">
          My Bag <span className="text-slate-400 font-normal text-lg">({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
        </h1>
        <button onClick={clearCart} className="text-xs text-slate-400 hover:text-red-500 transition">
          Clear all
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <div className="divide-y divide-slate-100 rounded-3xl border border-slate-100 bg-white">
          {items.map((item) => (
            <div key={item.lineId} className="flex gap-4 p-5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                <Image src={item.product.image} alt={item.product.title} fill sizes="96px" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col gap-1 min-w-0">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-[#009FAD] transition"
                >
                  {item.product.title}
                </Link>
                <p className="text-sm font-bold text-[#009FAD]">₹{item.product.price.toLocaleString()}</p>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1 rounded-full border border-slate-200 px-1">
                    <button
                      onClick={() => updateQty(item.lineId, item.quantity - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 transition text-lg leading-none"
                    >−</button>
                    <span className="w-7 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.lineId, item.quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 transition text-lg leading-none"
                    >+</button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">
                      ₹{(item.product.price * item.quantity).toLocaleString()}
                    </span>
                    <button
                      onClick={() => removeItem(item.lineId)}
                      className="text-xs text-slate-400 hover:text-red-500 transition"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="h-fit rounded-3xl border border-slate-100 bg-white p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Order Summary</h2>

          <div className="-mx-6">
            <StepperSection subtotal={cartTotal} isOpen />
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold">₹{cartTotal.toLocaleString()}</span>
            </div>
            {cartDiscount > 0 && cartTier && (
              <div className="flex justify-between text-emerald-700">
                <span className="font-medium">Discount ({cartTier.percentOff}% off)</span>
                <span className="font-semibold">−₹{cartDiscount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span className="font-semibold text-emerald-600">FREE</span>
            </div>
            <div className="border-t border-slate-100 pt-2 flex justify-between font-bold text-slate-900">
              <span>Total</span>
              <span>₹{cartGrandTotal.toLocaleString()}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="flex w-full items-center justify-center rounded-full bg-[#009FAD] py-3.5 text-sm font-bold text-white hover:bg-[#007a87] transition"
          >
            Proceed to Checkout
          </Link>

          <div className="flex flex-wrap gap-2 justify-center">
            {["GPay", "PhonePe", "UPI", "Card", "COD"].map((p) => (
              <span key={p} className="rounded border border-slate-200 px-2 py-0.5 text-[9px] font-semibold text-slate-500 uppercase tracking-wide">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
