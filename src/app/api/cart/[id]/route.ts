import { NextResponse } from "next/server";
import { getCart } from "@/lib/server/cart-store";
import { wait } from "@/lib/server/latency";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await wait();
  const { id } = await params;
  const cart = getCart(id);
  if (!cart) {
    return NextResponse.json(
      { error: "CART_NOT_FOUND", message: "Cart session expired" },
      { status: 404 }
    );
  }
  return NextResponse.json({ cart });
}
