import productsData from "@/data/products.json";

const STOCK = new Map<string, number>();

// Initialize: most products have 100 stock; a few low-stock ones for demo.
for (const p of productsData) {
  if (p.id === "1") STOCK.set(p.id, 5);       // French Red Vine — low stock
  else if (p.id === "3") STOCK.set(p.id, 3);  // AHA/BHA Peeling — very low stock
  else STOCK.set(p.id, 100);
}

export function getStock(productId: string): number {
  return STOCK.get(productId) ?? 0;
}

export function getAllStock(): Record<string, number> {
  return Object.fromEntries(STOCK);
}

/**
 * Reserve stock for a delta change. Throws if insufficient.
 * `delta` is the *increase* requested. Negative deltas (item removal) restore stock.
 */
export function reserveStock(productId: string, delta: number): void {
  const current = STOCK.get(productId) ?? 0;
  if (delta > 0 && current < delta) {
    throw new InventoryError(productId, current, delta);
  }
  STOCK.set(productId, current - delta);
}

export class InventoryError extends Error {
  constructor(
    public productId: string,
    public available: number,
    public requested: number
  ) {
    super(
      `Only ${available} left in stock — you tried to add ${requested}`
    );
    this.name = "InventoryError";
  }
}
