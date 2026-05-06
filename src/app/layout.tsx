import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/shell/Header";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { StoreInitializer } from "@/components/cart/StoreInitializer";
import { Toast } from "@/components/cart/Toast";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pilgrim Reimagined — Headless Demo",
  description: "A mock headless storefront demo for Pilgrim India",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geist.className} bg-white text-slate-900 antialiased`}>
        <StoreInitializer />
        <Header />
        <main>{children}</main>
        <CartDrawer />
        <Toast />
      </body>
    </html>
  );
}
