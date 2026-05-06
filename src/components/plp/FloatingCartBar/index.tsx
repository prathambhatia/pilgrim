"use client";

import { useMemo } from "react";
import { useCartStore } from "@/stores/cart";
import { FloatingCartBarThumbnails } from "./Thumbnails";
import {
  type FloatingCartEntry,
  useFloatingCartEntries,
} from "./useFloatingCartEntries";

/**
 * Floating bar that appears on PLP-style pages whenever there are items
 * in the cart. Reads directly from the cart store, animates new entries
 * dropping in from above, and opens the cart drawer on click.
 *
 * Hidden when the drawer is already open (avoids stacked UI) and when
 * the cart is empty.
 */
export const FloatingCartBar = () => {
  const localCart = useCartStore((s) => s.localCart);
  const isOpen = useCartStore((s) => s.isOpen);
  const openCart = useCartStore((s) => s.openCart);

  const cartEntries = useMemo<FloatingCartEntry[]>(
    () =>
      (localCart?.lines ?? []).map((line) => ({
        // Use stable product.id so optimistic→confirmed lineId swap during
        // sync doesn't trigger a second enter animation.
        id: line.product.id,
        qty: line.quantity,
        image: line.product.image,
      })),
    [localCart]
  );

  const { visibleEntries, totalItems } = useFloatingCartEntries(cartEntries);

  if (isOpen) return null;
  if (visibleEntries.length === 0) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-40 flex justify-center md:inset-x-auto md:bottom-6 md:left-1/2 md:-translate-x-1/2">
      <button
        type="button"
        onClick={openCart}
        className="flex items-center gap-3 overflow-visible rounded-[40px] border border-white/30 bg-[#009FAD] p-2 shadow-[0px_4px_16px_0px_rgba(0,0,0,0.25)] transition hover:bg-[#007a87] active:scale-[0.98]"
      >
        <FloatingCartBarThumbnails entries={visibleEntries} />

        {/* Text */}
        <div className="flex flex-col items-start text-white">
          <span className="text-sm leading-5 font-semibold tracking-[-0.1px]">
            Go to cart
          </span>
          <span className="text-xs leading-4 font-normal opacity-90">
            {totalItems} {totalItems === 1 ? "Item" : "Items"}
          </span>
        </div>

        {/* Right Arrow */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1A1A1A]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </button>
    </div>
  );
};
