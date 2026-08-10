import Image from "next/image";
import Link from "next/link";
import { Flame } from "lucide-react";
import { getFeaturedProductIcon } from "@/lib/featuredProductIcons";

interface FeatureItem {
  id: string;
  icon: string;
  label: string;
}

interface FeaturedProductProps {
  badgeText?: string | null;
  imageUrl: string;
  productName?: string | null;
  tagline?: string | null;
  price?: number | null;
  oldPrice?: number | null;
  buttonText?: string | null;
  buttonLink?: string | null;
  viewAllLink?: string | null;
  features: FeatureItem[];
}

export default function FeaturedProduct({
  badgeText,
  imageUrl,
  productName,
  tagline,
  price,
  oldPrice,
  buttonText,
  buttonLink,
  viewAllLink,
  features,
}: FeaturedProductProps) {
  const taglineLines = (tagline || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const showOldPrice = oldPrice != null && price != null && oldPrice > price;

  return (
    <section className="px-5 md:px-[8%] mb-8 md:mb-12">
      <div className="max-w-wrap mx-auto bg-gold-pale rounded-2xl border border-cream-line shadow-[0_10px_30px_rgba(0,0,0,0.04)] px-5 py-6 md:px-10 md:py-8">
        {/* Top row: badge + view all */}
        <div className="flex items-center justify-between mb-6">
          <span className="inline-flex items-center gap-1.5 text-[11px] md:text-xs font-extrabold uppercase tracking-wide text-ink">
            <Flame className="w-4 h-4 text-gold" fill="currentColor" />
            {badgeText || "Featured Product"}
          </span>
          {viewAllLink && (
            <Link
              href={viewAllLink}
              className="text-[12px] md:text-sm font-semibold text-ink/60 hover:text-emerald transition-colors"
            >
              View All
            </Link>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-center gap-6 md:gap-12 mx-auto w-full max-w-3xl md:max-w-[900px]">
          {/* Product block: image + name/tagline/price/button */}
          <div className="flex items-center gap-5 md:pr-12 md:border-r border-cream-line md:shrink-0">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-2xl overflow-hidden shrink-0 bg-cream-deep/40">
              <Image
                src={imageUrl}
                alt={productName || "Featured product"}
                fill
                sizes="(max-width: 768px) 112px, 128px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0">
              <h3 className="font-display font-semibold text-lg md:text-xl text-ink leading-snug">
                {productName}
              </h3>

              {taglineLines.length > 0 && (
                <p className="mt-0.5 text-[13px] md:text-sm text-ink/50 leading-snug">
                  {taglineLines.map((line, i) => (
                    <span key={i} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              )}

              {price != null && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="font-bold text-ink text-base md:text-lg">
                    ₹{price.toLocaleString("en-IN")}
                  </span>
                  {showOldPrice && (
                    <span className="text-ink/40 text-sm line-through">
                      ₹{oldPrice!.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              )}

              <Link
                href={buttonLink || "/shop"}
                className="mt-3 inline-flex items-center justify-center px-7 py-2.5 rounded-full bg-ink text-white font-bold text-xs tracking-wide hover:bg-ink/85 transition-colors"
              >
                {buttonText || "Shop Now"}
              </Link>
            </div>
          </div>

          {/* Feature highlights */}
          {features.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 gap-x-4 md:flex md:items-center md:gap-x-9 md:gap-y-0">
              {features.map((f, i) => {
                const Icon = getFeaturedProductIcon(f.icon);
                return (
                  <div
                    key={f.id}
                    className={`flex flex-col items-center text-center gap-2 ${
                      i > 0 ? "md:border-l md:border-cream-line md:pl-9" : ""
                    }`}
                  >
                    <Icon className="w-8 h-8 md:w-9 md:h-9 text-emerald shrink-0" />
                    <span className="text-[12px] md:text-[13px] font-semibold text-ink/70 leading-tight whitespace-nowrap">
                      {f.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
