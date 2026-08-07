"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Star, StarHalf } from "lucide-react";
import { useCart } from "@/context/CartContext";

export interface ProductCardData {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image_url: string;
  badge?: string | null;
  rating?: number;
  colorCount?: number;
}

function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-0.5 text-gold">
      {Array.from({ length: 5 }).map((_, i) => {
        if (i < full) return <Star key={i} className="w-3 h-3 fill-gold text-gold" />;
        if (i === full && half) return <StarHalf key={i} className="w-3 h-3 fill-gold text-gold" />;
        return <Star key={i} className="w-3 h-3 text-gold/30" />;
      })}
      <span className="text-ink/40 text-[11px] ml-1">({rating.toFixed(1)})</span>
    </div>
  );
}

export default function ProductCard({
  product,
  categoryName,
}: {
  product: ProductCardData;
  categoryName?: string;
}) {
  const { addToCart } = useCart();
  const router = useRouter();

  const discountPct =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;

  const handleAdd = () =>
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      category_name: categoryName || "",
    });

  return (
    <div className="lift group bg-white rounded-xl md:rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-cream-line/80 flex flex-col h-full">
      <Link href={`/shop/${product.id}`} className="relative aspect-[4/5] overflow-hidden block bg-cream-deep/20">
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 320px"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 bg-emerald text-cream text-[9px] md:text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-sm">
            {product.badge}
          </span>
        )}
        {categoryName && (
          <span className="absolute bottom-3 right-3 bg-gold text-cream text-[9px] font-bold tracking-widest uppercase px-2 py-1 rounded shadow-sm">
            {categoryName}
          </span>
        )}
      </Link>

      <div className="p-3 md:p-4 flex flex-col flex-1">
        <div className="flex-1">
          <Link href={`/shop/${product.id}`} className="hover:text-emerald transition-colors">
            <h3 className="font-display font-semibold text-ink text-[13px] md:text-[15px] leading-snug line-clamp-2">
              {product.name}
            </h3>
          </Link>

          <div className="mt-1.5">
            <StarRating rating={product.rating || 5} />
          </div>

          {product.colorCount && product.colorCount > 1 && (
            <p className="mt-1 text-[11px] font-semibold text-emerald">
              {product.colorCount} colors available
            </p>
          )}

          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <span className="font-bold text-ink text-[14px] md:text-base">
              {formatINR(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-ink/40 text-[12px] line-through">
                {formatINR(product.oldPrice)}
              </span>
            )}
            {discountPct && (
              <span className="text-[11px] font-bold text-green-600">
                {discountPct}% OFF
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2">
          <button
            onClick={handleAdd}
            className="w-full text-center rounded-lg border border-emerald/50 text-emerald text-[13px] md:text-sm font-bold py-2.5 hover:bg-emerald hover:border-emerald hover:text-cream transition-colors flex items-center justify-center"
          >
            Add to cart
          </button>
          <button
            onClick={() => {
              handleAdd();
              router.push("/checkout");
            }}
            className="w-full text-center rounded-lg bg-emerald text-cream text-[13px] md:text-sm font-bold py-2.5 hover:bg-emerald-deep transition-colors flex items-center justify-center shadow-sm"
          >
            Buy now
          </button>
        </div>
      </div>
    </div>
  );
}
