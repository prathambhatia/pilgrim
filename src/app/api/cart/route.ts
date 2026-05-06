import { NextResponse } from "next/server";
import { createCart } from "@/lib/server/cart-store";
import { wait } from "@/lib/server/latency";

export async function POST() {
  await wait();
  const cart = createCart();
  return NextResponse.json({ cart });
}
