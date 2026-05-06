import { NextResponse } from "next/server";
import { removeLines, CartNotFoundError } from "@/lib/server/cart-store";
import { wait } from "@/lib/server/latency";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await wait();
  const { id } = await params;
  const body = (await req.json()) as { lineIds: string[] };

  try {
    const cart = removeLines(id, body.lineIds);
    return NextResponse.json({ cart });
  } catch (e) {
    if (e instanceof CartNotFoundError) {
      return NextResponse.json(
        { error: "CART_NOT_FOUND", message: "Cart session expired" },
        { status: 404 }
      );
    }
    throw e;
  }
}
