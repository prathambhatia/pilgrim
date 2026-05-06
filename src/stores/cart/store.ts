"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ServerCart, CartProductSnapshot } from "@/lib/server/cart-store";
import { cartApi } from "@/lib/cart-api";
import {
  addItemToLocalCart,
  createOptimisticLineItem,
  removeItemFromLocalCart,
  updateItemInLocalCart,
} from "./optimistic";
import type { CartLineInput } from "./optimistic";
import { syncCart } from "./sync-service";

export interface CartState {
  // Dual state — avimee pattern
  cart: ServerCart | null; // server truth
  localCart: ServerCart | null; // optimistic UI
  cartId: string | null;
  isInitialized: boolean;
  isLoading: boolean;
  isSyncing: boolean;
  isOpen: boolean;
  error: string | null;

  // Internal setters (used by sync-service)
  setCart: (cart: ServerCart) => void;
  setLocalCart: (cart: ServerCart) => void;
  setCartId: (id: string) => void;
  setSyncing: (b: boolean) => void;
  setError: (msg: string | null) => void;

  // Public actions
  initialize: () => Promise<void>;
  addItem: (product: CartProductSnapshot) => void;
  updateQty: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;

  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;

  // Convenience selectors
  itemCount: () => number;
  total: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      localCart: null,
      cartId: null,
      isInitialized: false,
      isLoading: false,
      isSyncing: false,
      isOpen: false,
      error: null,

      setCart: (cart) => set({ cart }),
      setLocalCart: (localCart) => set({ localCart }),
      setCartId: (cartId) => set({ cartId }),
      setSyncing: (isSyncing) => set({ isSyncing }),
      setError: (error) => set({ error }),

      initialize: async () => {
        const { cartId, isInitialized } = get();
        if (isInitialized) return;

        set({ isLoading: true });
        try {
          let cart: ServerCart;
          if (cartId) {
            try {
              const r = await cartApi.get(cartId);
              cart = r.cart;
            } catch {
              const r = await cartApi.create();
              cart = r.cart;
            }
          } else {
            const r = await cartApi.create();
            cart = r.cart;
          }
          set({
            cart,
            localCart: cart,
            cartId: cart.id,
            isInitialized: true,
            isLoading: false,
          });
        } catch (e) {
          console.error("[cart] init failed:", e);
          set({ isLoading: false, error: "Could not load your cart" });
        }
      },

      addItem: (product) => {
        const { localCart } = get();
        if (!localCart) return;

        const lineInput: CartLineInput = {
          productId: product.id,
          quantity: 1,
        };

        const optimisticLine = createOptimisticLineItem(lineInput, product);
        const updatedLocalCart = addItemToLocalCart(localCart, optimisticLine);
        set({ localCart: updatedLocalCart });

        void syncCart(get);
      },

      updateQty: (lineId, quantity) => {
        const { localCart } = get();
        if (!localCart) return;
        if (quantity <= 0) return get().removeItem(lineId);
        set({ localCart: updateItemInLocalCart(localCart, lineId, quantity) });
        void syncCart(get);
      },

      removeItem: (lineId) => {
        const { localCart } = get();
        if (!localCart) return;
        set({ localCart: removeItemFromLocalCart(localCart, lineId) });
        void syncCart(get);
      },

      clearCart: () => {
        const { localCart } = get();
        if (!localCart) return;
        set({ localCart: { ...localCart, lines: [] } });
        void syncCart(get);
      },

      openCart: () => set({ isOpen: true, error: null }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      itemCount: () =>
        (get().localCart?.lines ?? []).reduce((s, l) => s + l.quantity, 0),
      total: () =>
        (get().localCart?.lines ?? []).reduce(
          (s, l) => s + l.product.price * l.quantity,
          0
        ),
    }),
    {
      name: "pilgrim-cart-v2",
      storage:
        typeof window !== "undefined"
          ? createJSONStorage(() => localStorage)
          : undefined,
      partialize: (s) =>
        ({ cartId: s.cartId, cart: s.cart, localCart: s.localCart }) as CartState,
      // Don't auto-hydrate during SSR — initialize() handles fetching the
      // current server state on mount.
      skipHydration: true,
    }
  )
);
