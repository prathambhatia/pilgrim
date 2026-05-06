import type { CartLine, ServerCart, CartProductSnapshot } from "@/lib/server/cart-store";

export interface CartLineInput {
  productId: string;
  quantity: number;
}

let optimisticCounter = 0;
export const generateOptimisticId = (): string =>
  `optimistic-${Date.now()}-${optimisticCounter++}`;

export const createOptimisticLineItem = (
  input: CartLineInput,
  product: CartProductSnapshot
): CartLine => {
  return {
    lineId: generateOptimisticId(),
    product,
    quantity: input.quantity,
  };
};

export const addItemToLocalCart = (
  cart: ServerCart,
  lineItem: CartLine
): ServerCart => {
  // Check if same product already exists
  const existingIndex = cart.lines.findIndex(
    (line) => line.product.id === lineItem.product.id
  );

  let updatedLines: CartLine[] = [];
  if (existingIndex >= 0) {
    // Merge: increase quantity (keep item in its current position)
    updatedLines = cart.lines.map((line, i) => {
      if (i !== existingIndex) return line;
      return { ...line, quantity: line.quantity + lineItem.quantity };
    });
  } else {
    // Prepend new item to start (newest first)
    updatedLines = [lineItem, ...cart.lines];
  }

  return { ...cart, lines: updatedLines };
};

export const removeItemFromLocalCart = (
  cart: ServerCart,
  lineId: string
): ServerCart => {
  const updatedLines = cart.lines.filter((line) => line.lineId !== lineId);
  return { ...cart, lines: updatedLines };
};

export const updateItemInLocalCart = (
  cart: ServerCart,
  lineId: string,
  quantity: number
): ServerCart => {
  const updatedLines = cart.lines.map((line) => {
    if (line.lineId !== lineId) return line;
    return { ...line, quantity };
  });
  return { ...cart, lines: updatedLines };
};

interface CartDiff {
  toAdd: CartLineInput[];
  toRemove: string[];
  toUpdate: { id: string; quantity: number }[];
}

export const getCartDifference = (
  serverCart: ServerCart,
  localCart: ServerCart
): CartDiff => {
  const serverMap = new Map<string, { lineId: string; quantity: number }>();
  for (const line of serverCart.lines) {
    serverMap.set(line.product.id, {
      lineId: line.lineId,
      quantity: line.quantity,
    });
  }

  const localMap = new Map<string, { lineId: string; quantity: number }>();
  for (const line of localCart.lines) {
    localMap.set(line.product.id, {
      lineId: line.lineId,
      quantity: line.quantity,
    });
  }

  const toAdd: CartLineInput[] = [];
  const toUpdate: { id: string; quantity: number }[] = [];
  const toRemove: string[] = [];

  // Items in local but not in server → add
  // Items in both but different quantity → update (using server lineId)
  for (const [productId, local] of localMap) {
    const server = serverMap.get(productId);
    if (!server) {
      toAdd.push({ productId, quantity: local.quantity });
    } else if (server.quantity !== local.quantity) {
      toUpdate.push({ id: server.lineId, quantity: local.quantity });
    }
  }

  // Items in server but not in local → remove
  for (const [productId, server] of serverMap) {
    if (!localMap.has(productId)) {
      toRemove.push(server.lineId);
    }
  }

  return { toAdd, toRemove, toUpdate };
};
