"use client";

import { create } from "zustand";
import { cartApi } from "@/lib/cart-api";

interface InventoryState {
  stock: Record<string, number>;
  isLoaded: boolean;
  refresh: () => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  stock: {},
  isLoaded: false,
  refresh: async () => {
    try {
      const r = await cartApi.inventory();
      set({ stock: r.stock, isLoaded: true });
    } catch {
      set({ isLoaded: true });
    }
  },
}));

// Auto-refresh inventory whenever the cart store syncs successfully
// so the stock badges reflect the latest server state. This is wired up
// from StoreInitializer rather than here to avoid SSR import issues.
