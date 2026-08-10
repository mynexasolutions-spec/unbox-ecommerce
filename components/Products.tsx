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
  badge?: string;
  rating?: number;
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
  title = "THE DOPAMINE DROP",
  subtitle = "Things that make your day slightly better.",
}: {
  products?: Product[];
  categories?: Category[];
  title?: string;
  subtitle?: string;
}) {
  return (
    <section id="products" className="relative py-10 md:py-14 px-5 md:px-[8%] text-center">
      <div className="max-w-wrap mx-auto">
        <Reveal>
          <h2 className="font-display font-semibold text-[1.8rem] md:text-[2rem] text-ink">
            {title}&nbsp;<Heart className="w-6 h-6 fill-emerald text-emerald inline-block align-middle -mt-1" />
          </h2>
          <p className="text-ink/50 text-sm mt-1.5">{subtitle}</p>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5 text-left">
          {products.slice(0, 10).map((p, i) => {
            const categoryName = categories.find((c) => c.id === p.category_id)?.name || "";

            return (
              <Reveal key={p.id} delay={(i % 5) as any} className="h-full">
                <ProductCard product={p} categoryName={categoryName} />
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-10">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-white border border-cream-line text-ink font-bold text-sm tracking-wide shadow-sm hover:-translate-y-0.5 transition-all"
          >
            VIEW ALL PRODUCTS
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
