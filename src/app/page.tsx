import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { FloatingCartBar } from "@/components/plp/FloatingCartBar";
import products from "@/data/products.json";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Banner — actual Pilgrim banner image */}
      <section className="relative w-full">
        {/* Desktop banner */}
        <Image
          src="https://discoverpilgrim.com/cdn/shop/files/HydraGlowSuncreen_Homepage_Desktop_1920x520_07a4c00d-e2be-41da-bbb4-f1ee09b95153.jpg?v=1777033817"
          alt="Pilgrim 5% Niacinamide Hydra Glow Gel Sunscreen SPF 50+"
          width={1920}
          height={520}
          sizes="100vw"
          className="hidden h-auto w-full sm:block"
          priority
        />
        {/* Mobile banner */}
        <Image
          src="https://discoverpilgrim.com/cdn/shop/files/HydraGlowSuncreen_Homepage_Mobile_1000x650_3f08ce95-40fd-4446-8188-5167d16caa56.jpg?v=1777033830"
          alt="Pilgrim 5% Niacinamide Hydra Glow Gel Sunscreen SPF 50+"
          width={1000}
          height={650}
          sizes="100vw"
          className="block h-auto w-full sm:hidden"
          priority
        />
      </section>

      {/* Category chips */}
      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-4 py-4 sm:px-6 lg:px-8 [scrollbar-width:none]">
          {["All", "Skin", "Hair", "Makeup", "Sunscreen", "Serum", "Moisturiser"].map((c) => (
            <button
              key={c}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                c === "All"
                  ? "bg-[#009FAD] text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-[#009FAD] hover:text-[#009FAD]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Products grid */}
      <section id="products" className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900">Bestsellers</h2>
          <span className="text-xs text-slate-400">{products.length} products</span>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Why headless banner */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 p-8 text-white lg:p-12">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16 lg:items-center">
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Why this demo exists
              </span>
              <h2 className="text-2xl font-black leading-tight lg:text-3xl">
                This is what Pilgrim could look like — built headless.
              </h2>
              <p className="text-sm text-white/70 leading-relaxed">
                The live Pilgrim site ships 1.9 MB of Liquid HTML. 5 blocking third-party scripts load on every page (MoEngage, Clarity, GTM, LinkedIn, Amazon Ads). Every add-to-cart is a server round-trip. This demo runs on Next.js 15 with an optimistic cart — items appear in under 50 ms with zero network wait, and cart persists across refreshes.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Homepage HTML", before: "1.9 MB", after: "~80 KB" },
                { label: "3rd-party scripts", before: "5 (blocking)", after: "0 by default" },
                { label: "Add-to-cart", before: "~1s round-trip", after: "<50ms" },
                { label: "Cart persists?", before: "No", after: "Yes" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/10 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
                    {stat.label}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-lg font-black text-amber-400">{stat.after}</span>
                    <span className="text-xs text-white/40 line-through">{stat.before}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Floating cart nudge bar — shows on PLP when items are in cart */}
      <FloatingCartBar />
    </div>
  );
}
