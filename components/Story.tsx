import Image from "next/image";
import Reveal from "./Reveal";
import { Heart } from "lucide-react";

export default function Story() {
  return (
    <section id="story" className="relative py-12 md:py-16 bg-cream">
      <div className="max-w-wrap mx-auto px-5 md:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative max-w-[460px] mx-auto">
              <div className="relative aspect-[5/6] rounded-[32px] overflow-hidden shadow-soft bg-gradient-to-br from-cream-deep via-white to-gold-pale flex items-center justify-center">
                <span className="text-[7rem] leading-none select-none">🧸</span>
              </div>
              <div className="absolute -bottom-2 md:-bottom-8 -left-4 md:-left-8 bg-white rounded-2xl shadow-card px-5 py-4 max-w-[200px] border border-cream-line">
                <p className="font-display font-bold text-2xl text-emerald leading-none">
                  50,000+
                </p>
                <p className="text-xs text-ink/60 font-medium mt-1">
                  Happy little customers
                </p>
              </div>
            </div>
          </Reveal>

          <div className="order-1 lg:order-2 flex flex-col items-center text-center lg:py-4">
            <Reveal>
              <div className="inline-flex items-center gap-2 eyebrow justify-center">
                <Heart className="w-4 h-4 text-gold" />
                Our Story
              </div>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="section-heading mt-4">
                Unboxed with love,
                <br />
                built for imagination.
              </h2>
            </Reveal>
            <Reveal delay={2}>
              <p className="section-sub mt-5 max-w-[520px] mx-auto">
                Unboxing Society started with a simple idea: every toy a child opens
                should feel like a tiny celebration. We hand-pick soft toys,
                educational kits, building blocks and STEM toys that are safe,
                durable and genuinely fun — tested for non-toxic, BPA-free
                materials before they ever reach your doorstep.
              </p>
            </Reveal>
            <Reveal delay={3}>
              <p className="section-sub mt-4 max-w-[520px] mx-auto">
                We pack and dispatch every order with care, and we stand behind
                every toy we sell — because watching a child light up when they
                unbox something new is exactly why we do this.
              </p>
            </Reveal>
            <Reveal delay={4} className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-4 w-full">
              <div className="flex flex-col items-center">
                <p className="font-display font-bold text-2xl text-emerald">
                  200+
                </p>
                <p className="text-xs text-ink/60 font-medium mt-0.5">
                  Toys in our collection
                </p>
              </div>
              <div className="flex flex-col items-center">
                <p className="font-display font-bold text-2xl text-emerald">
                  28
                </p>
                <p className="text-xs text-ink/60 font-medium mt-0.5">
                  States we ship to
                </p>
              </div>
              <div className="flex flex-col items-center">
                <p className="font-display font-bold text-2xl text-emerald">
                  50,000+
                </p>
                <p className="text-xs text-ink/60 font-medium mt-0.5">
                  Happy parents
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
