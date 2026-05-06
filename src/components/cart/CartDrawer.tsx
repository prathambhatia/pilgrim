"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useCartStore } from "@/stores/cart";
import { StepperSection } from "./StepperSection";
import { CartItem } from "./CartItem";
import { CartRecommendations } from "./CartRecommendations";
import { getDiscount, getActiveTier } from "@/lib/discount";

export function CartDrawer() {
  const { isOpen, closeCart, localCart, total } = useCartStore();
  const items = localCart?.lines ?? [];

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    if (isOpen) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const subtotal = total();
  const discount = getDiscount(subtotal);
  const grandTotal = subtotal - discount;
  const activeTier = getActiveTier(subtotal);

  if (typeof window === "undefined") return null;

  return createPortal(
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeCart}
      />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 z-50 h-full w-full max-w-sm lg:max-w-md flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">My Bag</h2>
            {items.length > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#009FAD] text-[10px] font-bold text-white">
                {items.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 transition"
            aria-label="Close cart"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Discount tier stepper */}
        {items.length > 0 && <StepperSection subtotal={subtotal} isOpen={isOpen} />}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-20 text-center px-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#009FAD" strokeWidth="1.5">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 01-8 0" />
                </svg>
              </div>
              <p className="font-semibold text-slate-700">Your bag is empty</p>
              <p className="text-sm text-slate-400">Add some products to get started</p>
              <button
                onClick={closeCart}
                className="mt-2 rounded-full bg-[#009FAD] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#007a87] transition"
              >
                Shop now
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {items.map((item) => (
                <CartItem key={item.lineId} item={item} />
              ))}
            </div>
          )}

          {/* Recommendations */}
          {items.length > 0 && <CartRecommendations />}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 space-y-2.5">
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && activeTier && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-emerald-700 font-medium">
                  Discount ({activeTier.percentOff}% off)
                </span>
                <span className="font-semibold text-emerald-700">−₹{discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-base">
              <span className="font-bold text-slate-900">Total</span>
              <span className="font-black text-slate-900">₹{grandTotal.toLocaleString()}</span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#009FAD] py-3.5 text-sm font-bold text-white hover:bg-[#007a87] transition"
            >
              Proceed to Checkout · ₹{grandTotal.toLocaleString()}
            </Link>
            <div className="flex items-center justify-center gap-3">
              {["GPay", "PhonePe", "UPI", "COD"].map((p) => (
                <span key={p} className="rounded border border-slate-200 px-2 py-0.5 text-[9px] font-semibold text-slate-500 uppercase tracking-wide">
                  {p}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </>,
    document.body
  );
}
