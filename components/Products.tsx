"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import Reveal from "./Reveal";
import ProductCard from "./ProductCard";

interface Product {
  id: string;
  name: string;
  category_id: string;
  image_url: string;
  images?: string[];
  badge?: string;
  rating?: number | null;
  reviewCount?: number;
  price: number;
  oldPrice?: number;
  colorCount?: number;
}

interface Category {
  id: string;
  name: string;
}

export default function Products({
  products = [],
  categories = [],
  title = "BEST SELLERS",
  subtitle = "Most loved comfort products and gifting favorites.",
}: {
  products?: Product[];
  categories?: Category[];
  title?: string;
  subtitle?: string;
}) {
  return (
    <section id="products" className="grain relative py-16 md:py-24 px-5 md:px-[8%] text-center overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gold/10 blur-[140px] animate-floatSlow" />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[550px] h-[550px] rounded-full bg-emerald/10 blur-[150px] animate-floatSlow"
          style={{ animationDelay: "-3s" }}
        />
      </div>

      <div className="relative max-w-wrap mx-auto">
        <Reveal>
          <div className="eyebrow mb-2">★ TOP PICKS</div>
          <h2 className="font-display font-bold text-[2.2rem] md:text-[2.8rem] leading-tight">
            <span className="gradient-gold-text drop-shadow-[0_0_20px_rgba(255,94,132,0.25)]">{title}</span>
            &nbsp;<Heart className="w-5 h-5 fill-gold text-gold inline-block align-middle -mt-1.5 animate-pulse" />
          </h2>
          <p className="text-ink/60 text-sm sm:text-base mt-2 max-w-lg mx-auto leading-relaxed">{subtitle}</p>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7 max-w-wrap mx-auto text-left">
          {products.slice(0, 4).map((p, i) => {
            const categoryName = categories.find((c) => c.id === p.category_id)?.name || "";

            return (
              <Reveal key={p.id} delay={(i % 5) as any} className="h-full">
                <ProductCard product={p} categoryName={categoryName} />
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-12">
          <Link
            href="/shop"
            className="group relative inline-flex items-center justify-center overflow-hidden px-9 py-4 rounded-full bg-cream-deep border-2 border-gold/25 text-ink font-bold text-sm tracking-wide shadow-sm hover:border-gold hover:shadow-[0_8px_30px_rgba(255,94,132,0.15)] hover:-translate-y-0.5 transition-all duration-300"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-[120%] skew-x-12 bg-gradient-to-r from-transparent via-gold/10 to-transparent transition-transform duration-[900ms] ease-out group-hover:translate-x-[120%]" />
            VIEW ALL PRODUCTS
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
