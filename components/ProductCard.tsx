"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Star, StarHalf, ShoppingBag, Zap } from "lucide-react";
import { useCart } from "@/context/CartContext";

export interface ProductCardData {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image_url: string;
  images?: string[];         // full gallery — second used on hover
  badge?: string | null;
  rating?: number | null;
  reviewCount?: number;
  colorCount?: number;
}

function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function StarRating({ rating, reviewCount = 0 }: { rating?: number | null; reviewCount?: number }) {
  if (!rating || rating <= 0 || !reviewCount || reviewCount <= 0) return null;

  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-0.5 text-gold">
      {Array.from({ length: 5 }).map((_, i) => {
        if (i < full) return <Star key={i} className="w-3 h-3 fill-gold text-gold" />;
        if (i === full && half) return <StarHalf key={i} className="w-3 h-3 fill-gold text-gold" />;
        return <Star key={i} className="w-3 h-3 text-gold/30" />;
      })}
      <span className="text-ink/75 font-semibold text-[11.5px] ml-1">({rating.toFixed(1)})</span>
      <span className="text-ink/50 font-normal text-[10.5px] ml-0.5">({reviewCount})</span>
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
  const [hovered, setHovered] = useState(false);

  // Second image for hover swap (from gallery or fallback to same image)
  const hoverImage =
    product.images && product.images.length > 1
      ? product.images[1]
      : null;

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
    <div className="lift group relative bg-cream-deep rounded-[1.5rem] overflow-hidden border border-cream-line/80 hover:border-gold/40 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_15px_35px_rgba(255,94,132,0.15)] flex flex-col h-full transition-all duration-500">
      {/* Gold hairline glint across the top on hover */}
      <span className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 z-10" />

      <Link
        href={`/shop/${product.id}`}
        className="relative aspect-square overflow-hidden block bg-cream-deep/20"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Primary image */}
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 320px"
          className={`object-cover transition-all duration-700 ease-out ${
            hoverImage && hovered ? "opacity-0 scale-[1.05]" : "opacity-100 scale-100 group-hover:scale-[1.08]"
          }`}
        />
        {/* Second/hover image — crossfades in on hover */}
        {hoverImage && (
          <Image
            src={hoverImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 320px"
            className={`object-cover transition-all duration-700 ease-out absolute inset-0 ${
              hovered ? "opacity-100 scale-100" : "opacity-0 scale-[1.04]"
            }`}
          />
        )}
        {/* Permanent soft bottom gradient for tag legibility + depth */}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-black/0 to-black/5" />
        {/* Extra darken on hover */}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {product.badge && (
          <span className="absolute top-3 left-3 bg-gold text-white text-[9px] md:text-[10px] font-black tracking-widest uppercase px-2.5 py-1.5 rounded-full shadow-[0_4px_15px_rgba(255,94,132,0.35)]">
            {product.badge}
          </span>
        )}
        {categoryName && (
          <span className="absolute bottom-3 left-3 backdrop-blur-md bg-white/70 text-gold border border-gold/25 text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full">
            {categoryName}
          </span>
        )}
      </Link>

      <div className="p-3 sm:p-4 md:p-5 flex flex-col flex-1">
        <div className="flex-1">
          <Link href={`/shop/${product.id}`} className="hover:text-gold transition-colors duration-300">
            <h3 className="font-display font-bold text-ink text-[13px] sm:text-[15px] md:text-[16.5px] leading-snug line-clamp-2 transition-colors duration-300 group-hover:text-gold">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2">
            <StarRating rating={product.rating} reviewCount={product.reviewCount} />
          </div>

          {product.colorCount && product.colorCount > 1 && (
            <p className="mt-1.5 text-[10px] sm:text-[11px] font-bold text-gold">
              {product.colorCount} colors available
            </p>
          )}

          <div className="mt-2.5 flex items-baseline gap-1 sm:gap-2 flex-wrap">
            <span className="font-display font-extrabold text-gold text-[15px] sm:text-base md:text-lg">
              {formatINR(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-ink/55 text-[11px] sm:text-[12px] line-through font-semibold">
                {formatINR(product.oldPrice)}
              </span>
            )}
            {discountPct && (
              <span className="text-[9.5px] sm:text-[11px] font-extrabold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded shadow-[0_2px_6px_rgba(244,63,94,0.04)]">
                {discountPct}% OFF
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-1 gap-1 md:gap-2">
          <button
            onClick={handleAdd}
            className="w-full text-center rounded-full border border-gold/30 text-gold text-[9.5px] xs:text-[10.5px] sm:text-xs md:text-sm font-bold py-2 sm:py-2.5 hover:bg-gold/10 hover:border-gold transition-all duration-300 flex items-center justify-center gap-0.5 sm:gap-1.5"
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="inline sm:hidden">Add</span>
            <span className="hidden sm:inline">Add to cart</span>
          </button>
          <button
            onClick={() => {
              handleAdd();
              router.push("/checkout");
            }}
            className="group/buy relative w-full overflow-hidden text-center rounded-full bg-gold text-white text-[9.5px] xs:text-[10.5px] sm:text-xs md:text-sm font-bold py-2 sm:py-2.5 hover:bg-gold-light transition-all duration-300 flex items-center justify-center gap-0.5 sm:gap-1.5 shadow-[0_4px_18px_rgba(255,94,132,0.25)] hover:shadow-[0_6px_22px_rgba(255,94,132,0.4)] hover:-translate-y-0.5"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-[120%] skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-[800ms] ease-out group-hover/buy:translate-x-[120%]" />
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" />
            <span className="inline sm:hidden">Buy</span>
            <span className="hidden sm:inline">Buy now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
