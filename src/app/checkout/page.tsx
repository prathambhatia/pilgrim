"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/stores/cart";

const FREE_SHIPPING_THRESHOLD = 499;

export default function CheckoutPage() {
  const { localCart, total, clearCart } = useCartStore();
  const items = localCart?.lines ?? [];
  const [payMode, setPayMode] = useState<"upi" | "card" | "cod">("upi");
  const [ordered, setOrdered] = useState(false);

  const cartTotal = total();
  const shipping = cartTotal >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
  const grandTotal = cartTotal + shipping;
  const freebie = cartTotal >= 999;

  if (ordered) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-6 px-4 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
          <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="#059669" strokeWidth="2">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-black text-slate-900">Order Placed! 🎉</h1>
        <p className="text-slate-500">
          This is a mock demo — no real order was placed. In a real build, this triggers Shiprocket + COD verification flow.
        </p>
        <Link
          href="/"
          onClick={clearCart}
          className="rounded-full bg-[#009FAD] px-8 py-3 text-sm font-bold text-white hover:bg-[#007a87] transition"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-24 text-center">
        <p className="text-slate-500">Your bag is empty.</p>
        <Link href="/" className="rounded-full bg-[#009FAD] px-6 py-2.5 text-sm font-bold text-white">
          Shop now
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-black text-slate-900">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left: form */}
        <div className="space-y-6">
          {/* Delivery */}
          <section className="rounded-3xl border border-slate-100 bg-white p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Delivery Address</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "First name", placeholder: "Pratham" },
                { label: "Last name", placeholder: "Bhatia" },
              ].map((f) => (
                <div key={f.label}>
                  <label className="text-xs font-semibold text-slate-500">{f.label}</label>
                  <input
                    type="text"
                    placeholder={f.placeholder}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#009FAD] focus:ring-1 focus:ring-[#009FAD] transition"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-500">Phone</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#009FAD] focus:ring-1 focus:ring-[#009FAD] transition"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-500">Address</label>
                <input
                  type="text"
                  placeholder="Flat / House no., Street"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#009FAD] focus:ring-1 focus:ring-[#009FAD] transition"
                />
              </div>
              {[
                { label: "City", placeholder: "Surat" },
                { label: "PIN Code", placeholder: "395001" },
              ].map((f) => (
                <div key={f.label}>
                  <label className="text-xs font-semibold text-slate-500">{f.label}</label>
                  <input
                    type="text"
                    placeholder={f.placeholder}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#009FAD] focus:ring-1 focus:ring-[#009FAD] transition"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-3xl border border-slate-100 bg-white p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Payment Method</h2>
            <div className="space-y-2">
              {[
                { id: "upi", label: "UPI / GPay / PhonePe", sub: "Instant payment, no extra charges", icon: "📱" },
                { id: "card", label: "Credit / Debit Card", sub: "Visa, Mastercard, RuPay", icon: "💳" },
                { id: "cod", label: "Cash on Delivery", sub: "Pay when your order arrives", icon: "💵" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setPayMode(opt.id as typeof payMode)}
                  className={`w-full flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                    payMode === opt.id
                      ? "border-[#009FAD] bg-teal-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span className="text-2xl">{opt.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">{opt.label}</p>
                    <p className="text-xs text-slate-500">{opt.sub}</p>
                  </div>
                  <div
                    className={`h-4 w-4 rounded-full border-2 transition ${
                      payMode === opt.id
                        ? "border-[#009FAD] bg-[#009FAD]"
                        : "border-slate-300 bg-white"
                    }`}
                  />
                </button>
              ))}
            </div>

            {payMode === "cod" && (
              <div className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-700">
                ⚡ Prepay and save ₹30 — switch to UPI for instant discount!
              </div>
            )}
          </section>
        </div>

        {/* Right: summary */}
        <div className="h-fit rounded-3xl border border-slate-100 bg-white p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Order Summary</h2>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {items.map((item) => (
              <div key={item.lineId} className="flex justify-between text-xs text-slate-600">
                <span className="truncate flex-1 mr-2">{item.product.title} ×{item.quantity}</span>
                <span className="font-semibold shrink-0">₹{(item.product.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold">₹{cartTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span className={shipping === 0 ? "font-semibold text-emerald-600" : "font-semibold"}>
                {shipping === 0 ? "FREE" : `₹${shipping}`}
              </span>
            </div>
            {payMode === "cod" && (
              <div className="flex justify-between text-slate-600">
                <span>COD charge</span>
                <span className="font-semibold">₹29</span>
              </div>
            )}
            <div className="border-t border-slate-100 pt-2 flex justify-between font-black text-slate-900">
              <span>Total</span>
              <span>₹{(grandTotal + (payMode === "cod" ? 29 : 0)).toLocaleString()}</span>
            </div>
          </div>

          {/* Freebie tier */}
          {freebie && (
            <div className="rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-700 font-medium">
              🎁 You&apos;ve unlocked a <strong>free mini serum</strong> with your order!
            </div>
          )}
          {!freebie && cartTotal > 600 && (
            <div className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-700">
              Add ₹{(999 - cartTotal).toLocaleString()} more to unlock a <strong>free gift</strong>!
            </div>
          )}

          <button
            onClick={() => setOrdered(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#009FAD] py-3.5 text-sm font-bold text-white hover:bg-[#007a87] transition"
          >
            {payMode === "upi" && "Pay with UPI"}
            {payMode === "card" && "Pay with Card"}
            {payMode === "cod" && "Place Order (COD)"}
          </button>

          <p className="text-center text-[10px] text-slate-400">
            Secured by 256-bit SSL encryption. Powered by Shiprocket.
          </p>
        </div>
      </div>
    </div>
  );
}
