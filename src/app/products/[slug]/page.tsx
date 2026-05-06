import { notFound } from "next/navigation";
import products from "@/data/products.json";
import { Gallery } from "@/components/product/Gallery";
import { AddToCartPanel } from "@/components/product/AddToCartPanel";
import { StickyAddToCart } from "@/components/product/StickyAddToCart";
import { StockBadge } from "@/components/product/StockBadge";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const cartProduct = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    price: product.price,
    image: product.images[0],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-24 lg:pb-8">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        {/* Gallery */}
        <Gallery images={product.images} title={product.title} />

        {/* Details */}
        <div className="flex flex-col gap-5">
          {/* Category + tags */}
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-700">
              {product.category}
            </span>
            {product.tags.map((t) => (
              <span key={t} className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                {t}
              </span>
            ))}
          </div>

          <h1 className="text-2xl font-black leading-tight text-slate-900 sm:text-3xl">
            {product.title}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex text-amber-400">{"★".repeat(Math.round(product.rating))}</div>
            <span className="text-sm font-semibold text-slate-700">{product.rating}</span>
            <span className="text-sm text-slate-400">({product.reviewCount.toLocaleString()} reviews)</span>
          </div>

          {/* Price + stock */}
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-3xl font-black text-slate-900">₹{product.price.toLocaleString()}</span>
            <span className="text-lg text-slate-400 line-through">₹{product.mrp.toLocaleString()}</span>
            {discount > 0 && (
              <span className="rounded-full bg-[#009FAD] px-2.5 py-0.5 text-xs font-bold text-white">
                {discount}% OFF
              </span>
            )}
            <StockBadge productId={product.id} variant="full" />
          </div>

          <p className="text-sm leading-relaxed text-slate-600">{product.shortDesc}</p>

          {/* Add to cart panel (desktop) */}
          <AddToCartPanel product={cartProduct} />

          {/* Payment icons */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400">Pay with:</span>
            {["GPay", "PhonePe", "UPI", "Card", "COD"].map((p) => (
              <span key={p} className="rounded border border-slate-200 px-2 py-0.5 text-[9px] font-semibold text-slate-500 uppercase tracking-wide">
                {p}
              </span>
            ))}
          </div>

          {/* Trust */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4">
            {[
              { icon: "🚚", text: "Free delivery above ₹499" },
              { icon: "↩", text: "Easy 15-day returns" },
              { icon: "🔬", text: "Dermatologist tested" },
              { icon: "🌱", text: "Cruelty free & vegan" },
            ].map((b) => (
              <div key={b.text} className="flex items-center gap-2 text-xs text-slate-600">
                <span>{b.icon}</span>
                <span>{b.text}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="border-t border-slate-100 pt-5 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">About</h2>
            <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>
          </div>

          {/* Ingredients */}
          <div className="border-t border-slate-100 pt-5 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Key Ingredients</h2>
            <div className="flex flex-wrap gap-2">
              {product.ingredients.map((ing) => (
                <span key={ing} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                  {ing}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky mobile CTA */}
      <StickyAddToCart product={cartProduct} />
    </div>
  );
}
