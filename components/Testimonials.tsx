import Image from "next/image";
import Reveal from "./Reveal";
import { Star, Heart } from "lucide-react";
import { testimonials } from "@/lib/data";

const avatars = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
];

function TestimonialCard({ t, i }: { t: (typeof testimonials)[number]; i: number }) {
  return (
    <div className="h-full bg-white border border-cream-line rounded-2xl p-5 shadow-[0_4px_15px_rgba(0,0,0,0.03)]">
      <div className="flex items-center gap-3 mb-2.5">
        <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0">
          <Image src={avatars[i % avatars.length]} alt={t.name} fill className="object-cover" />
        </div>
        <div>
          <h5 className="font-bold text-[13px] text-ink">{t.name}</h5>
          <span className="text-[11px] text-ink/45">Verified Buyer</span>
        </div>
      </div>
      <div className="flex gap-0.5 text-gold mb-2.5">
        {Array.from({ length: 5 }).map((_, s) => (
          <Star key={s} className="w-3 h-3 fill-gold text-gold" />
        ))}
      </div>
      <p className="text-[13px] text-ink/65 leading-relaxed">"{t.quote}"</p>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section id="reviews" className="relative py-10 md:py-14 px-5 md:px-[8%] text-center">
      <div className="max-w-wrap mx-auto">
        <Reveal>
          <h2 className="font-display font-semibold text-[1.8rem] md:text-[2rem] text-ink">
            HAPPY CUSTOMERS&nbsp;<Heart className="w-6 h-6 fill-emerald text-emerald inline-block align-middle -mt-1" />
          </h2>
          <p className="text-ink/50 text-sm mt-1.5">Real Reviews From Real Parents</p>
        </Reveal>

        {/* Tablet / desktop: static grid */}
        <div className="hidden sm:grid mt-8 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={(i % 4) as 0 | 1 | 2 | 3}>
              <TestimonialCard t={t} i={i} />
            </Reveal>
          ))}
        </div>

        {/* Mobile: continuous right-to-left marquee */}
        <div className="sm:hidden mt-8 marquee-row relative overflow-hidden -mx-5">
          <div className="marquee-track gap-4 px-5 text-left">
            {[...testimonials, ...testimonials].map((t, i) => (
              <div key={i} className="w-[78vw] shrink-0">
                <TestimonialCard t={t} i={i} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
