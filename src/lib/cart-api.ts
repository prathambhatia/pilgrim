import type { ServerCart } from "@/lib/server/cart-store";

export interface InventoryError {
  error: "INSUFFICIENT_STOCK";
  message: string;
  productId: string;
  available: number;
  requested: number;
}

class CartApiError extends Error {
  constructor(public payload: InventoryError | { error: string; message: string }) {
    super(payload.message);
    this.name = "CartApiError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    let payload;
    try { payload = await res.json(); } catch { payload = { error: "NETWORK", message: res.statusText }; }
    throw new CartApiError(payload);
  }
  return res.json() as Promise<T>;
}

export const cartApi = {
  create: () => request<{ cart: ServerCart }>("/api/cart", { method: "POST" }),

  get: (id: string) => request<{ cart: ServerCart }>(`/api/cart/${id}`),

  add: (id: string, items: Array<{ productId: string; quantity: number }>) =>
    request<{ cart: ServerCart }>(`/api/cart/${id}/add`, {
      method: "POST",
      body: JSON.stringify({ items }),
    }),

  update: (id: string, items: Array<{ lineId: string; quantity: number }>) =>
    request<{ cart: ServerCart }>(`/api/cart/${id}/update`, {
      method: "POST",
      body: JSON.stringify({ items }),
    }),

  remove: (id: string, lineIds: string[]) =>
    request<{ cart: ServerCart }>(`/api/cart/${id}/remove`, {
      method: "POST",
      body: JSON.stringify({ lineIds }),
    }),

  inventory: () => request<{ stock: Record<string, number> }>("/api/inventory"),
};

export { CartApiError };
