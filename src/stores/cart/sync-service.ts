import { cartApi, CartApiError } from "@/lib/cart-api";
import { getCartDifference } from "./optimistic";
import type { CartState } from "./store";

let isSyncInProgress = false;
let pendingSyncRequest: (() => void) | null = null;

const queueSync = (): Promise<void> =>
  new Promise((resolve) => {
    if (!isSyncInProgress) {
      resolve();
      return;
    }
    pendingSyncRequest = resolve;
  });

const completeSyncAndTriggerNext = (): boolean => {
  isSyncInProgress = false;
  if (pendingSyncRequest) {
    const next = pendingSyncRequest;
    pendingSyncRequest = null;
    next();
    return true;
  }
  return false;
};

const isCartNotFound = (e: unknown): e is CartApiError =>
  e instanceof CartApiError && e.payload.error === "CART_NOT_FOUND";

/**
 * If the server has lost our cart (dev-server restart, TTL, etc.), create a
 * new cart and re-attach the local lines so the user doesn't notice.
 */
async function recoverCart(getState: () => CartState): Promise<string | null> {
  try {
    const { localCart } = getState();
    const { cart: fresh } = await cartApi.create();
    let updated = fresh;
    const items =
      localCart?.lines.map((l) => ({
        productId: l.product.id,
        quantity: l.quantity,
      })) ?? [];
    if (items.length > 0) {
      const r = await cartApi.add(fresh.id, items);
      updated = r.cart;
    }
    getState().setCart(updated);
    getState().setLocalCart(updated);
    getState().setCartId(updated.id);
    return updated.id;
  } catch (e) {
    console.error("[cart] recovery failed:", e);
    return null;
  }
}

/**
 * Reconcile localCart (optimistic) with the server.
 * - Single-flight: only one sync runs at a time. Newer requests queue and
 *   only the latest is kept (intermediate states are stale).
 * - On stale cartId: silently creates a new cart and re-applies the local lines.
 * - On inventory error or network failure: rolls back localCart to the last
 *   known server cart and surfaces a user-facing error message.
 */
export async function syncCart(getState: () => CartState): Promise<void> {
  await queueSync();

  const { localCart, cartId } = getState();
  if (!localCart || !cartId) return;

  isSyncInProgress = true;
  getState().setSyncing(true);

  try {
    let serverCart;
    try {
      const r = await cartApi.get(cartId);
      serverCart = r.cart;
    } catch (e) {
      if (isCartNotFound(e)) {
        // Cart vanished on server (dev restart). Quietly recover.
        const newId = await recoverCart(getState);
        completeSyncAndTriggerNext();
        if (!newId) getState().setError("Could not restore your cart");
        return;
      }
      throw e;
    }

    const diff = getCartDifference(serverCart, localCart);
    const noChanges =
      diff.toAdd.length === 0 &&
      diff.toUpdate.length === 0 &&
      diff.toRemove.length === 0;

    if (noChanges) {
      const more = completeSyncAndTriggerNext();
      if (!more) {
        getState().setCart(serverCart);
        getState().setLocalCart(serverCart);
      }
      return;
    }

    let updated = serverCart;

    // Order matters: remove first (frees stock for adds), then update, then add
    if (diff.toRemove.length > 0) {
      const r = await cartApi.remove(cartId, diff.toRemove);
      updated = r.cart;
    }
    if (diff.toUpdate.length > 0) {
      const linesToUpdate = diff.toUpdate.map((u) => ({
        lineId: u.id,
        quantity: u.quantity,
      }));
      const r = await cartApi.update(cartId, linesToUpdate);
      updated = r.cart;
    }
    if (diff.toAdd.length > 0) {
      const r = await cartApi.add(cartId, diff.toAdd);
      updated = r.cart;
    }

    const more = completeSyncAndTriggerNext();
    if (!more) {
      getState().setCart(updated);
      getState().setLocalCart(updated);
    }
  } catch (e) {
    console.error("[cart] sync failed, rolling back:", e);

    let errorMsg = "Something went wrong. Your cart has been restored.";
    if (e instanceof CartApiError) {
      if (e.payload.error === "INSUFFICIENT_STOCK") {
        errorMsg = e.payload.message;
      } else if (e.payload.message) {
        errorMsg = e.payload.message;
      }
    }

    const { cart } = getState();
    if (cart) getState().setLocalCart(cart);
    getState().setError(errorMsg);

    completeSyncAndTriggerNext();
  } finally {
    getState().setSyncing(false);
  }
}
