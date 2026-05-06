"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart";
import { useInventoryStore } from "@/stores/inventory";

/**
 * Hydrates the persisted cart store, fetches the current server cart, and
 * loads inventory. Subscribes to cart changes to keep inventory fresh.
 */
export function StoreInitializer() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useCartStore.getState().initialize();
    void useInventoryStore.getState().refresh();

    // Refresh inventory whenever the server cart settles (i.e. after sync)
    const unsub = useCartStore.subscribe((state, prev) => {
      if (state.cart !== prev.cart) {
        void useInventoryStore.getState().refresh();
      }
    });
    return unsub;
  }, []);

  return null;
}
