"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { SITE } from "@/lib/data";
import { ShieldCheck, Award, Truck, RotateCcw, Lock, Headphones, ShieldCheck as ShieldCat } from "lucide-react";

interface Slide {
  image_url: string;
  is_active: boolean;
  title?: string;
  subtitle?: string;
  button_text?: string;
  button_link?: string;
}

const trustItems = [
  { icon: Truck, title: "Free Shipping", desc: "Above ₹1,999" },
  { icon: RotateCcw, title: "Easy Returns", desc: "Hassle Free Returns" },
  { icon: ShieldCat, title: "Quality Checked", desc: "Curated With Care" },
  { icon: Lock, title: "Secure Payment", desc: "100% Secure Payment" },
  { icon: Headphones, title: "24/7 Support", desc: "We're Here to Help" },
];

export default function Hero({ slides = [] }: { slides?: Slide[] }) {
  const activeSlides = (slides || []).filter((slide: any) => slide.is_active);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (activeSlides.length < 2) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const currentSlide = activeSlides[index];

  return (
    <>
      <section className="relative overflow-hidden py-10 md:py-14 px-5 md:px-[8%] bg-[url('/hero_bg.png')] bg-cover bg-center">
        <div className="max-w-wrap mx-auto flex flex-col lg:grid lg:grid-cols-[1fr_1.2fr] items-center gap-10 lg:gap-12 min-h-[420px]">
          {/* Content */}
          <div key={index} className="max-w-[520px] lg:max-w-none z-[2] text-center lg:text-left animate-fade-in">
            <div className="inline-flex items-center gap-1.5 bg-white px-4 py-1.5 rounded-full text-[13px] font-bold shadow-[0_4px_12px_rgba(0,0,0,0.05)] mb-5">
              <span className="text-gold">★</span> Fun Finds. Giftable Surprises.
            </div>

            <h1 className="font-display font-semibold leading-[1.15] text-[2.4rem] sm:text-5xl md:text-[3.2rem] text-ink">
              {currentSlide?.title ? (
                currentSlide.title
              ) : (
                <>
                  Unbox Your Next
                  <br />
                  <span className="text-emerald">Obsession.</span>
                </>
              )}
            </h1>

            <p className="mt-4 mb-5 text-ink/60 text-base leading-relaxed max-w-[440px] mx-auto lg:mx-0">
              {currentSlide?.subtitle || "Weird. Wonderful. Impossible to scroll past. Discover fun finds, gifts & little things that make life more fun."}
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-8">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold bg-white px-3 py-1.5 rounded-full border border-cream-line text-ink/70">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald" /> Quality Checked
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold bg-white px-3 py-1.5 rounded-full border border-cream-line text-ink/70">
                <Award className="w-3.5 h-3.5 text-emerald" /> Gift-Worthy
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <a
                href={currentSlide?.button_link || "/shop"}
                className="w-full sm:w-auto text-center inline-flex items-center justify-center px-7 py-3 rounded-full bg-emerald text-white font-bold text-sm tracking-wide shadow-[0_4px_15px_rgba(255,107,129,0.4)] hover:bg-emerald-deep hover:-translate-y-0.5 transition-all"
              >
                {currentSlide?.button_text || "SHOP THE FUN →"}
              </a>
              <a
                href="/shop?featured=true"
                className="w-full sm:w-auto text-center inline-flex items-center justify-center px-6 py-3 rounded-full bg-white border border-cream-line text-ink font-bold text-sm tracking-wide shadow-sm hover:-translate-y-0.5 transition-all"
              >
                EXPLORE BESTSELLERS
              </a>
            </div>
          </div>

          {/* Image */}
          <div className="relative w-full max-w-[440px] lg:max-w-none lg:w-full flex justify-center">
            {activeSlides.length > 0 ? (
              <div className="relative w-full aspect-[4/3] lg:aspect-[5/4] rounded-[20px] lg:rounded-none overflow-hidden lg:overflow-visible shadow-[0_15px_25px_rgba(0,0,0,0.08)] lg:shadow-none">
                {activeSlides.map((slide, i) => (
                  <div
                    key={i}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                      i === index ? "opacity-100 z-[1]" : "opacity-0 z-0"
                    }`}
                  >
                    <Image
                      src={slide.image_url}
                      alt="Unbox Society featured product"
                      fill
                      sizes="(max-width: 1024px) 90vw, 800px"
                      className="object-cover lg:object-contain"
                      priority={i === 0}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative w-full aspect-[4/3] rounded-[20px] overflow-hidden shadow-[0_15px_25px_rgba(0,0,0,0.08)] bg-gradient-to-br from-cream-deep via-white to-gold-pale flex items-center justify-center lg:rounded-none lg:shadow-none">
                <span className="text-[6rem] sm:text-[7rem] leading-none select-none">🧸🚗🎁</span>
              </div>
            )}

            {activeSlides.length > 1 && (
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
                {activeSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    aria-label={`Go to hero slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      i === index ? "w-6 bg-emerald" : "w-1.5 bg-ink/20"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust Features Bar */}
      <div className="relative z-10 -mt-5 mx-5 md:mx-[8%] mb-8 md:mb-12 bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.04)] py-6 md:px-8 overflow-hidden">
        {/* Desktop / tablet: static grid */}
        <div className="hidden md:grid max-w-wrap mx-auto grid-cols-5 gap-4">
          {trustItems.map((item) => (
            <div key={item.title} className="flex items-center gap-3 justify-start text-left">
              <item.icon className="w-7 h-7 text-ink/70 shrink-0" />
              <div>
                <h4 className="text-[12px] font-extrabold uppercase tracking-wide text-ink">{item.title}</h4>
                <p className="text-[11px] text-ink/50">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile: continuous right-to-left marquee */}
        <div className="marquee-row md:hidden relative overflow-hidden">
          <div className="marquee-track gap-8">
            {[...trustItems, ...trustItems].map((item, i) => (
              <div key={i} className="flex items-center gap-2.5 shrink-0 pr-2">
                <item.icon className="w-6 h-6 text-ink/70 shrink-0" />
                <div>
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wide text-ink whitespace-nowrap">{item.title}</h4>
                  <p className="text-[10px] text-ink/50 whitespace-nowrap">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
