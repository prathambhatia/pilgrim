import { NextResponse } from "next/server";
import { updateLines, InventoryError, CartNotFoundError } from "@/lib/server/cart-store";
import { wait } from "@/lib/server/latency";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await wait();
  const { id } = await params;
  const body = (await req.json()) as {
    items: Array<{ lineId: string; quantity: number }>;
  };

  try {
    const cart = updateLines(id, body.items);
    return NextResponse.json({ cart });
  } catch (e) {
    if (e instanceof CartNotFoundError) {
      return NextResponse.json(
        { error: "CART_NOT_FOUND", message: "Cart session expired" },
        { status: 404 }
      );
    }
    if (e instanceof InventoryError) {
      return NextResponse.json(
        {
          error: "INSUFFICIENT_STOCK",
          message: e.message,
          productId: e.productId,
          available: e.available,
          requested: e.requested,
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "INTERNAL", message: (e as Error).message },
      { status: 500 }
    );
  }
}
