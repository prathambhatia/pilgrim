"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/stores/cart";
import { useInventoryStore } from "@/stores/inventory";
import { StockBadge } from "./StockBadge";

interface Product {
  id: string;
  slug: string;
  title: string;
  price: number;
  mrp: number;
  category: string;
  tags: string[];
  shortDesc: string;
  images: string[];
  rating: number;
  reviewCount: number;
}

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const updateQty = useCartStore((s) => s.updateQty);
  const cartLine = useCartStore((s) =>
    s.localCart?.lines.find((l) => l.product.id === product.id)
  );
  const stock = useInventoryStore((s) => s.stock[product.id]);
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const isSoldOut = stock === 0;
  const inCartQty = cartLine?.quantity ?? 0;
  const canAddMore = stock === undefined ? true : inCartQty < stock;

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="relative block aspect-4/5 overflow-hidden bg-slate-50">
        <Image
          src={product.images[0]}
          alt={product.title}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[#009FAD] px-2.5 py-0.5 text-[10px] font-bold text-white">
            {discount}% OFF
          </span>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-600 backdrop-blur">
          {product.category}
        </span>
        {/* Low stock / sold out badge */}
        <div className="absolute left-3 bottom-3">
          <StockBadge productId={product.id} />
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {product.tags.slice(0, 2).map((t) => (
            <span key={t} className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700">
              {t}
            </span>
          ))}
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 hover:text-[#009FAD] transition">
            {product.title}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1">
          <span className="text-amber-400 text-xs">{"★".repeat(Math.round(product.rating))}</span>
          <span className="text-[11px] text-slate-500">{product.rating} ({product.reviewCount.toLocaleString()})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-auto">
          <span className="text-base font-black text-slate-900">₹{product.price}</span>
          <span className="text-sm text-slate-400 line-through">₹{product.mrp}</span>
        </div>

        {/* Add to cart / quantity stepper */}
        {inCartQty === 0 ? (
          <button
            disabled={isSoldOut}
            onClick={() =>
              addItem({
                id: product.id,
                slug: product.slug,
                title: product.title,
                price: product.price,
                image: product.images[0],
              })
            }
            className="mt-1 w-full rounded-full bg-[#009FAD] py-2.5 text-sm font-bold text-white transition hover:bg-[#007a87] active:scale-95 disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            {isSoldOut ? "Sold Out" : "Add to Bag"}
          </button>
        ) : (
          <div className="mt-1 flex w-full items-center justify-between rounded-full bg-[#009FAD] px-1 py-1">
            <button
              onClick={() => cartLine && updateQty(cartLine.lineId, inCartQty - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white text-lg leading-none transition hover:bg-white/15 active:scale-90"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="text-sm font-bold text-white tabular-nums">
              {inCartQty}
            </span>
            <button
              disabled={!canAddMore}
              onClick={() => cartLine && updateQty(cartLine.lineId, inCartQty + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white text-lg leading-none transition hover:bg-white/15 active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
