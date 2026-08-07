import Image from "next/image";
import Reveal from "./Reveal";

interface Category {
  id: string;
  name: string;
  description: string;
  image_url: string;
  count?: number;
}

export default function Categories({ categories = [] }: { categories?: Category[] }) {
  return (
    <section id="categories" className="relative py-10 md:py-14 px-5 md:px-[8%] text-center">
      <div className="max-w-wrap mx-auto">
        <Reveal>
          <h2 className="font-display font-semibold text-[1.8rem] md:text-[2rem] text-ink">
            SHOP BY CATEGORY
          </h2>
          <p className="text-ink/50 text-sm mt-1.5">
            Explore our wide collection of educational &amp; fun toys
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-[1100px] mx-auto">
          {categories.slice(0, 8).map((cat, i) => (
            <Reveal key={cat.id} delay={(i % 5) as any}>
              <a
                href={`/shop?category=${cat.id}`}
                className="group block h-full bg-white rounded-[20px] p-4 text-center shadow-[0_8px_20px_rgba(0,0,0,0.04)] border border-cream-line/70 hover:-translate-y-2 hover:shadow-[0_12px_28px_rgba(255,107,129,0.18)] hover:border-cream-line transition-all duration-300"
              >
                <div className="relative w-full aspect-square rounded-2xl bg-cream overflow-hidden mb-3">
                  {cat.image_url ? (
                    <Image
                      src={cat.image_url}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 768px) 45vw, 220px"
                      className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.08]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🧸</div>
                  )}
                </div>
                <h3 className="font-display font-bold text-[15px] text-ink group-hover:text-emerald transition-colors">
                  {cat.name}
                </h3>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
