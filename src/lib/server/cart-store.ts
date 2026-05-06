import productsData from "@/data/products.json";
import { reserveStock, InventoryError } from "./inventory";

export interface CartProductSnapshot {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string;
}

export interface CartLine {
  lineId: string;
  product: CartProductSnapshot;
  quantity: number;
}

export interface ServerCart {
  id: string;
  lines: CartLine[];
  createdAt: number;
}

const CARTS = new Map<string, ServerCart>();

export class CartNotFoundError extends Error {
  constructor(public cartId: string) {
    super(`Cart ${cartId} not found`);
    this.name = "CartNotFoundError";
  }
}

let lineCounter = 0;
const genLineId = () => `line-${Date.now()}-${++lineCounter}`;
const genCartId = () =>
  `cart-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function snapshot(productId: string): CartProductSnapshot {
  const p = productsData.find((x) => x.id === productId);
  if (!p) throw new Error(`Product ${productId} not found`);
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    image: p.images[0],
  };
}

export function createCart(): ServerCart {
  const cart: ServerCart = {
    id: genCartId(),
    lines: [],
    createdAt: Date.now(),
  };
  CARTS.set(cart.id, cart);
  return cart;
}

export function getCart(id: string): ServerCart | null {
  return CARTS.get(id) ?? null;
}

/**
 * Add lines to a cart. Reserves inventory; throws InventoryError on stock-out.
 * Merges into existing line if same product already in cart.
 */
export function addLines(
  cartId: string,
  items: Array<{ productId: string; quantity: number }>
): ServerCart {
  const cart = CARTS.get(cartId);
  if (!cart) throw new CartNotFoundError(cartId);

  // Try to reserve all stock first; if any fails, no partial mutation.
  const reservations: Array<{ productId: string; qty: number }> = [];
  try {
    for (const item of items) {
      reserveStock(item.productId, item.quantity);
      reservations.push({ productId: item.productId, qty: item.quantity });
    }
  } catch (e) {
    // Roll back any partial reservations
    for (const r of reservations) reserveStock(r.productId, -r.qty);
    throw e;
  }

  // Reservations succeeded → mutate cart
  for (const item of items) {
    const existing = cart.lines.find((l) => l.product.id === item.productId);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      cart.lines.unshift({
        lineId: genLineId(),
        product: snapshot(item.productId),
        quantity: item.quantity,
      });
    }
  }

  return cart;
}

/**
 * Update line quantities. Reserves/releases stock for the delta.
 * Quantity 0 removes the line.
 */
export function updateLines(
  cartId: string,
  items: Array<{ lineId: string; quantity: number }>
): ServerCart {
  const cart = CARTS.get(cartId);
  if (!cart) throw new CartNotFoundError(cartId);

  const reservations: Array<{ productId: string; delta: number }> = [];

  try {
    for (const item of items) {
      const line = cart.lines.find((l) => l.lineId === item.lineId);
      if (!line) continue;
      const delta = item.quantity - line.quantity;
      if (delta !== 0) {
        reserveStock(line.product.id, delta);
        reservations.push({ productId: line.product.id, delta });
      }
    }
  } catch (e) {
    for (const r of reservations) reserveStock(r.productId, -r.delta);
    throw e;
  }

  for (const item of items) {
    const line = cart.lines.find((l) => l.lineId === item.lineId);
    if (!line) continue;
    if (item.quantity <= 0) {
      cart.lines = cart.lines.filter((l) => l.lineId !== item.lineId);
    } else {
      line.quantity = item.quantity;
    }
  }

  return cart;
}

/**
 * Remove lines and release reserved inventory.
 */
export function removeLines(cartId: string, lineIds: string[]): ServerCart {
  const cart = CARTS.get(cartId);
  if (!cart) throw new CartNotFoundError(cartId);

  for (const lineId of lineIds) {
    const line = cart.lines.find((l) => l.lineId === lineId);
    if (!line) continue;
    reserveStock(line.product.id, -line.quantity); // restore stock
  }
  cart.lines = cart.lines.filter((l) => !lineIds.includes(l.lineId));

  return cart;
}

export { InventoryError };
