"use client";

import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/stores/cart";

const NAV = [
  { label: "Best Sellers", href: "/" },
  { label: "Skin Care", href: "/" },
  { label: "Hair Care", href: "/" },
  { label: "Makeup", href: "/" },
  { label: "Kits & Combos", href: "/" },
  { label: "Fragrances", href: "/" },
];

export function Header() {
  const { openCart, itemCount } = useCartStore();
  const count = itemCount();

  return (
    <header className="sticky top-0 z-30 bg-[#1A1A1A]">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="shrink-0">
          <Image
            src="https://discoverpilgrim.com/cdn/shop/files/Pilgrim-New-Logo-Without-Tagline_a9de71c3-9c1c-4a33-b4eb-95830dab01db.png?v=1750912299&width=400"
            alt="Pilgrim"
            width={110}
            height={32}
            className="h-8 w-auto object-contain brightness-0 invert"
            priority
          />
        </Link>

        {/* Nav */}
        <nav className="hidden lg:flex items-center gap-5">
          {NAV.map((n) => (
            <Link
              key={n.label}
              href={n.href}
              className="text-sm font-medium text-white/80 hover:text-white transition"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Right icons */}
        <div className="flex items-center gap-1">
          <button className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/10 transition">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </button>

          <button
            onClick={openCart}
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/10 transition"
            aria-label="Open cart"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#009FAD] text-[9px] font-bold text-white">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
