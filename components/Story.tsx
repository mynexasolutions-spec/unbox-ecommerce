import Image from "next/image";
import Reveal from "./Reveal";
import { Heart } from "lucide-react";

export default function Story() {
  return (
    <section id="story" className="relative py-14 md:py-20 bg-cream-deep/30 border-y border-cream-line overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-gold/10 blur-[130px] animate-floatSlow" />
        <div
          className="absolute bottom-[5%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald/10 blur-[140px] animate-floatSlow"
          style={{ animationDelay: "-3s" }}
        />
      </div>

      <div className="relative max-w-wrap mx-auto px-5 md:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal className="relative order-2 lg:order-1">
            <div className="relative max-w-[460px] mx-auto">
              <div className="relative aspect-square rounded-[32px] overflow-hidden shadow-soft border border-gold/10 bg-[#95d2fc]">
                <Image
                  src="/aboutimg.png"
                  alt="Unbox Society Story"
                  fill
                  className="object-contain p-6"
                  sizes="(max-width: 768px) 100vw, 460px"
                  priority
                />
              </div>
              <div className="absolute -bottom-2 md:-bottom-8 -left-4 md:-left-8 bg-cream-deep rounded-2xl shadow-card px-5 py-4 max-w-[200px] border border-gold/20">
                <p className="font-display font-bold text-2xl text-emerald leading-none">
                  Made for Two
                </p>
                <p className="text-xs text-ink/60 font-medium mt-1">
                  Wherever they are
                </p>
              </div>
            </div>
          </Reveal>

          <div className="order-1 lg:order-2 flex flex-col items-center text-center lg:py-4">
            <Reveal>
              <div className="inline-flex items-center gap-2 eyebrow justify-center">
                <Heart className="w-4 h-4 text-gold fill-gold" />
                Our Story
              </div>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="section-heading mt-4">
                Distance is just numbers
                <br />
                <span className="gradient-gold-text">when love shows up anyway.</span>
              </h2>
            </Reveal>
            <Reveal delay={2}>
              <p className="section-sub mt-5 max-w-[520px] mx-auto">
                Unbox Society started with a very real problem: being far from
                someone you love, and wanting them to feel it anyway. We built a
                gifting store made for long-distance couples — so a boyfriend in
                one city can surprise his girlfriend in another, and it still
                feels like he's right there with her.
              </p>
            </Reveal>
            <Reveal delay={3}>
              <p className="section-sub mt-4 max-w-[520px] mx-auto">
                Every gift is hand-picked to say what miles can't — plushies that
                hug back, glowing lamps that connect two rooms, little surprises
                that arrive exactly when they're needed most. We pack every order
                with the same care we'd want someone to send to the person we
                miss.
              </p>
            </Reveal>

            <Reveal delay={4} className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-4 w-full">
              <div className="flex flex-col items-center">
                <p className="font-display font-bold text-2xl text-emerald">
                  10,000+
                </p>
                <p className="text-xs text-ink/60 font-medium mt-0.5">
                  Happy couples gifted
                </p>
              </div>
              <div className="flex flex-col items-center">
                <p className="font-display font-bold text-2xl text-emerald">
                  28
                </p>
                <p className="text-xs text-ink/60 font-medium mt-0.5">
                  States we deliver love to
                </p>
              </div>
              <div className="flex flex-col items-center">
                <p className="font-display font-bold text-2xl text-emerald">
                  Handpicked
                </p>
                <p className="text-xs text-ink/60 font-medium mt-0.5">
                  Every single gift
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
