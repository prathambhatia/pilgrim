import { NextResponse } from "next/server";
import { getAllStock } from "@/lib/server/inventory";

export async function GET() {
  // No artificial latency here — this is read on page load and we
  // want stock badges to render quickly with the rest of the page.
  return NextResponse.json({ stock: getAllStock() });
}
