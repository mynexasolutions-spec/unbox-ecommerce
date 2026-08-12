import Image from "next/image";
import Reveal from "./Reveal";
import { Heart, Moon, Gift, Home, Sparkles, ShoppingBag } from "lucide-react";

interface Category {
  id: string;
  name: string;
  description?: string;
  image_url: string;
  count?: string;
}

function getCategoryIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("plush") || n.includes("soft") || n.includes("toy")) return Sparkles;
  if (n.includes("lamp") || n.includes("light") || n.includes("moon")) return Moon;
  if (n.includes("panda") || n.includes("animal")) return Sparkles;
  if (n.includes("her") || n.includes("girl") || n.includes("love") || n.includes("couple")) return Gift;
  if (n.includes("comfort") || n.includes("cozy") || n.includes("feel")) return Heart;
  if (n.includes("decor") || n.includes("room") || n.includes("home")) return Home;
  return ShoppingBag;
}

function Shine() {
  return (
    <span className="pointer-events-none absolute inset-0 -translate-x-[100%] group-hover:translate-x-[100%] transition-transform duration-[1000ms] ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 z-10" />
  );
}

export default function Categories({ categories = [] }: { categories?: Category[] }) {
  // Extract categories for bento positions
  const cat0 = categories[0]; // main left (large)
  const cat1 = categories[1]; // top right
  const cat2 = categories[2]; // mid right
  const cat3 = categories[3]; // bottom row 1
  const cat4 = categories[4]; // bottom row 2
  const cat5 = categories[5]; // bottom row 3

  const renderBadge = (cat: Category) => {
    const Icon = getCategoryIcon(cat.name);
    const countText = cat.count 
      ? cat.count.toLowerCase().replace("toys", "products").replace("toy", "product")
      : "Explore products";
    return (
      <div className="absolute bottom-5 left-5 backdrop-blur-md bg-white/70 border border-white/80 rounded-2xl px-4 py-2.5 text-left flex items-center gap-2.5 transition-all duration-300 group-hover:bg-gold group-hover:border-gold/30 group-hover:shadow-[0_8px_25px_rgba(255,94,132,0.35)] shadow-[0_8px_20px_rgba(255,94,132,0.08)]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold group-hover:bg-white/20 group-hover:text-white transition-all duration-300">
          <Icon className="w-[16px] h-[16px]" />
        </span>
        <div>
          <h3 className="font-display font-bold text-sm text-ink uppercase tracking-wider group-hover:text-white transition-colors duration-300">{cat.name}</h3>
          <p className="text-ink/65 text-[10px] mt-0.5 group-hover:text-white/85 transition-colors duration-300 font-semibold">{countText}</p>
        </div>
      </div>
    );
  };

  return (
    <section id="categories" className="relative py-16 md:py-24 px-5 md:px-[8%] text-center border-t border-cream-line/30 bg-cream">
      {/* Layered premium glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[20%] w-[450px] h-[450px] rounded-full bg-gold/10 blur-[130px] animate-floatSlow" />
        <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] rounded-full bg-emerald/80 blur-[140px] opacity-[0.06] animate-floatSlow" style={{ animationDelay: "-3s" }} />
      </div>

      <div className="relative max-w-wrap mx-auto">
        <Reveal>
          <div className="eyebrow mb-2">★ EXPLORE COLLECTIONS</div>
          <h2 className="font-display font-bold text-[2.2rem] md:text-[2.8rem] leading-tight">
            <span className="gradient-gold-text drop-shadow-[0_0_22px_rgba(255,94,132,0.25)]">Shop By Category</span>
            &nbsp;<Sparkles className="w-5 h-5 text-gold inline-block align-middle -mt-1.5 animate-pulse" />
          </h2>
          <p className="text-ink/65 text-sm sm:text-base mt-3 max-w-lg mx-auto leading-relaxed">
            Find the perfect gift in seconds.
          </p>
        </Reveal>

        {/* Bento Grid Top Area */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[1100px] mx-auto">
          {/* Main Large Left Card */}
          {cat0 && (
            <Reveal className="md:col-span-2 md:row-span-2">
              <a
                href={`/shop?category=${cat0.id}`}
                className="group relative block w-full aspect-[1.5] md:aspect-auto md:h-[440px] rounded-3xl overflow-hidden border border-cream-line/80 hover:border-gold/30 shadow-[0_10px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_30px_rgba(255,94,132,0.18)] transition-all duration-500"
              >
                <Shine />
                <Image
                  src={cat0.image_url || "/image.png"}
                  alt={cat0.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 750px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-105 group-hover:rotate-[0.5deg]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                {renderBadge(cat0)}
              </a>
            </Reveal>
          )}

          {/* Right Column Top Card */}
          {cat1 && (
            <Reveal>
              <a
                href={`/shop?category=${cat1.id}`}
                className="group relative block w-full aspect-[1.5] md:aspect-auto md:h-[210px] rounded-3xl overflow-hidden border border-cream-line/80 hover:border-gold/30 shadow-[0_10px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_30px_rgba(255,94,132,0.18)] transition-all duration-500"
              >
                <Shine />
                <Image
                  src={cat1.image_url || "/image.png"}
                  alt={cat1.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 360px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-105 group-hover:rotate-[0.5deg]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                {renderBadge(cat1)}
              </a>
            </Reveal>
          )}

          {/* Right Column Bottom Card */}
          {cat2 && (
            <Reveal>
              <a
                href={`/shop?category=${cat2.id}`}
                className="group relative block w-full aspect-[1.5] md:aspect-auto md:h-[210px] rounded-3xl overflow-hidden border border-cream-line/80 hover:border-gold/30 shadow-[0_10px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_30px_rgba(255,94,132,0.18)] transition-all duration-500"
              >
                <Shine />
                <Image
                  src={cat2.image_url || "/image.png"}
                  alt={cat2.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 360px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-105 group-hover:rotate-[0.5deg]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                {renderBadge(cat2)}
              </a>
            </Reveal>
          )}
        </div>

        {/* Bento Grid Bottom Row (3 Columns) */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-[1100px] mx-auto">
          {cat3 && (
            <Reveal>
              <a
                href={`/shop?category=${cat3.id}`}
                className="group relative block aspect-[1.5] rounded-3xl overflow-hidden border border-cream-line/80 hover:border-gold/30 shadow-[0_10px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_30px_rgba(255,94,132,0.18)] transition-all duration-500"
              >
                <Shine />
                <Image
                  src={cat3.image_url || "/image.png"}
                  alt={cat3.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 360px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-105 group-hover:rotate-[0.5deg]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                {renderBadge(cat3)}
              </a>
            </Reveal>
          )}

          {cat4 && (
            <Reveal>
              <a
                href={`/shop?category=${cat4.id}`}
                className="group relative block aspect-[1.5] rounded-3xl overflow-hidden border border-cream-line/80 hover:border-gold/30 shadow-[0_10px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_30px_rgba(255,94,132,0.18)] transition-all duration-500"
              >
                <Shine />
                <Image
                  src={cat4.image_url || "/image.png"}
                  alt={cat4.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 360px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-105 group-hover:rotate-[0.5deg]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                {renderBadge(cat4)}
              </a>
            </Reveal>
          )}

          {cat5 && (
            <Reveal>
              <a
                href={`/shop?category=${cat5.id}`}
                className="group relative block aspect-[1.5] rounded-3xl overflow-hidden border border-cream-line/80 hover:border-gold/30 shadow-[0_10px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_30px_rgba(255,94,132,0.18)] transition-all duration-500"
              >
                <Shine />
                <Image
                  src={cat5.image_url || "/image.png"}
                  alt={cat5.name}
                  fill
                  sizes="(max-width: 768px) 90vw, 360px"
                  className="object-cover transition-transform duration-[1000ms] group-hover:scale-105 group-hover:rotate-[0.5deg]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                {renderBadge(cat5)}
              </a>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
