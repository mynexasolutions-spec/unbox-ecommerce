"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Truck, RotateCcw, Lock, Headphones, ShieldCheck as ShieldCat } from "lucide-react";

interface Slide {
  image_url: string;
  is_active: boolean;
  title?: string;
  title_line2?: string;
  badge_text?: string;
  subtitle?: string;
  button_text?: string;
  button_link?: string;
  secondary_button_text?: string;
  secondary_button_link?: string;
}

interface HeroSettings {
  badge_text?: string | null;
  fallback_title_line1?: string | null;
  fallback_title_line2?: string | null;
  fallback_subtitle?: string | null;
  secondary_button_text?: string | null;
  secondary_button_link?: string | null;
  trust_tag_1?: string | null;
  trust_tag_2?: string | null;
  trust_tag_3?: string | null;
  testimonial_quote?: string | null;
  testimonial_author?: string | null;
  testimonial_initial?: string | null;
  new_badge_label?: string | null;
  bestseller_badge_label?: string | null;
  trust_item_1_title?: string | null;
  trust_item_1_desc?: string | null;
  trust_item_2_title?: string | null;
  trust_item_2_desc?: string | null;
  trust_item_3_title?: string | null;
  trust_item_3_desc?: string | null;
  trust_item_4_title?: string | null;
  trust_item_4_desc?: string | null;
  trust_item_5_title?: string | null;
  trust_item_5_desc?: string | null;
}

// Diagonal gold light-sweep, revealed on hover.
function Shine() {
  return (
    <span className="pointer-events-none absolute inset-0 -translate-x-[120%] skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-[900ms] ease-out group-hover:translate-x-[120%]" />
  );
}

export default function Hero({ slides = [], settings = null }: { slides?: Slide[]; settings?: HeroSettings | null }) {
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

  const badgeText = currentSlide?.badge_text || settings?.badge_text || "Keep The Love Glowing";
  const secondaryButtonText = currentSlide?.secondary_button_text || settings?.secondary_button_text || "Explore Bestsellers";
  const secondaryButtonLink = currentSlide?.secondary_button_link || settings?.secondary_button_link || "/shop?featured=true";
  const trustTag1 = settings?.trust_tag_1 || "10,000+ Happy Partners";
  const trustTag2 = settings?.trust_tag_2 || "Fast Express Shipping";
  const trustTag3 = settings?.trust_tag_3 || "100% Secure Checkout";
  const testimonialQuote =
    settings?.testimonial_quote || "A perfect gift for my girlfriend! She hasn't stopped hugging it.";
  const testimonialAuthor = settings?.testimonial_author || "Harsh. Verified Buyer";
  const testimonialInitial = settings?.testimonial_initial || "H";
  const newBadgeLabel = settings?.new_badge_label || "New";
  const bestsellerBadgeLabel = settings?.bestseller_badge_label || "Bestseller";

  const trustItems = [
    { icon: Truck, title: settings?.trust_item_1_title || "Free Shipping", desc: settings?.trust_item_1_desc || "Above ₹1,999" },
    { icon: RotateCcw, title: settings?.trust_item_2_title || "Easy Returns", desc: settings?.trust_item_2_desc || "Hassle Free Returns" },
    { icon: ShieldCat, title: settings?.trust_item_3_title || "Quality Checked", desc: settings?.trust_item_3_desc || "Curated With Care" },
    { icon: Lock, title: settings?.trust_item_4_title || "Secure Payment", desc: settings?.trust_item_4_desc || "100% Secure Payment" },
    { icon: Headphones, title: settings?.trust_item_5_title || "24/7 Support", desc: settings?.trust_item_5_desc || "We're Here to Help" },
  ];

  return (
    <>
      <section className="grain relative overflow-hidden py-10 md:py-16 px-5 md:px-[8%] bg-cream bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(255,94,132,0.12),transparent_70%)] border-b border-cream-line/30">
        {/* Ambient grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,94,132,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,94,132,0.018)_1px,transparent_1px)] bg-[size:45px_45px] pointer-events-none opacity-70" />

        {/* Ambient glows + floating sparks */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-8%] w-[480px] h-[480px] rounded-full bg-gold/15 blur-[130px] animate-floatSlow" />
          <div
            className="absolute bottom-[-15%] right-[-8%] w-[520px] h-[520px] rounded-full bg-emerald/10 blur-[150px] animate-floatSlow"
            style={{ animationDelay: "-3s" }}
          />
          {[
            { top: "14%", left: "6%", delay: "0s" },
            { top: "68%", left: "3%", delay: "-2.5s" },
            { top: "22%", left: "48%", delay: "-4.5s" },
          ].map((p, i) => (
            <span
              key={i}
              className="absolute h-1.5 w-1.5 rounded-full bg-gold/50 animate-floatSlow"
              style={{ top: p.top, left: p.left, animationDelay: p.delay, animationDuration: "7s" }}
            />
          ))}
        </div>

        <div className="relative max-w-wrap mx-auto flex flex-col lg:grid lg:grid-cols-[1fr_1.2fr] items-center gap-12 lg:gap-16 min-h-[500px]">
          {/* Content */}
          <div key={index} className="max-w-[540px] lg:max-w-none z-[2] text-center lg:text-left animate-fade-in">
            <div className="group/badge inline-flex items-center gap-2.5 bg-cream-deep border border-gold/20 px-4 py-1.5 rounded-full text-[12px] font-black tracking-widest shadow-[0_4px_18px_rgba(255,94,132,0.1)] mb-6 text-gold transition-all duration-300 hover:bg-cream hover:border-gold/45">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-gold shadow-[0_0_8px_rgba(255,94,132,0.8)]"></span>
              </span>
              <span className="uppercase">{badgeText}</span>
            </div>

            <h1 className="font-display font-semibold leading-[1.2] text-[2.2rem] sm:text-5xl md:text-[3.6rem] text-ink pb-1">
              {currentSlide?.title || "Gifts That Feel Like"}
              <br />
              <span className="italic font-display gradient-pink-text drop-shadow-[0_0_28px_rgba(255,94,132,0.2)] px-3 py-1 -mx-3 inline-block">
                {currentSlide?.title_line2 || "A Real Warm Hug."}
              </span>
            </h1>

            <p className="mt-4 mb-6 text-ink/70 text-base sm:text-lg leading-relaxed max-w-[460px] mx-auto lg:mx-0">
              {currentSlide?.subtitle || "Distance is just numbers when someone means everything. Send your partner the ultimate reminder of your love—from breathing plushies that hug back to cozy glowing lamps."}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href={currentSlide?.button_link || "/shop"}
                className="group relative w-full sm:w-auto overflow-hidden text-center inline-flex items-center justify-center px-8 py-4 rounded-full bg-gold text-white font-black text-sm tracking-wide shadow-[0_4px_25px_rgba(255,94,132,0.35)] hover:bg-gold-light hover:shadow-[0_8px_35px_rgba(255,94,132,0.5)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <Shine />
                {currentSlide?.button_text || "SHOP COUPLES GIFTS"}
              </a>
              <a
                href={secondaryButtonLink}
                className="group relative w-full sm:w-auto overflow-hidden text-center inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-cream-deep border border-cream-line text-ink font-bold text-sm tracking-wide shadow-sm hover:border-gold/50 hover:shadow-[0_4px_20px_rgba(255,94,132,0.15)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <Shine />
                {secondaryButtonText}
              </a>
            </div>

            {/* Sub-CTA Trust Tags */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-5 mt-8 pt-6 border-t border-cream-line/40">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ink/60">
                <span className="text-gold text-sm drop-shadow-[0_0_6px_rgba(255,94,132,0.6)]">★</span> {trustTag1}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ink/60">
                <Truck className="w-4 h-4 text-gold" /> {trustTag2}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-ink/60">
                <Lock className="w-4 h-4 text-gold" /> {trustTag3}
              </span>
            </div>
          </div>

          {/* Overlapping Image Collage */}
          <div className="relative w-full max-w-[500px] lg:max-w-none lg:w-full min-h-[380px] sm:min-h-[460px] md:min-h-[500px] flex items-center justify-center lg:justify-end mt-6 lg:mt-0">
            {/* Glow ring behind the whole collage */}
            <div className="absolute inset-[6%] rounded-full bg-gold/10 blur-[90px] pointer-events-none" />

            {activeSlides.length > 0 ? (
              <div className="relative w-full aspect-[1.15] sm:aspect-[1.2] lg:w-[115%] xl:w-[120%]">
                {/* Card 1 (Top Center/Left) */}
                <div className="group absolute top-[0%] left-[6%] w-[40%] aspect-square rounded-[20px] sm:rounded-[24px] overflow-hidden border-[4px] sm:border-[5px] border-cream-deep hover:border-gold/30 shadow-[0_12px_24px_rgba(0,0,0,0.15)] z-[2] transition-all duration-500 hover:scale-[1.04] hover:shadow-[0_15px_40px_rgba(255,94,132,0.2)] bg-cream-deep animate-float-card1">
                  <Image
                    src={activeSlides[(index + 1) % activeSlides.length].image_url}
                    alt="Cute couples gift top"
                    fill
                    sizes="(max-width: 768px) 40vw, 300px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    priority
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent" />
                </div>

                {/* Card 2 (Bottom Left) */}
                <div className="group absolute bottom-[6%] left-[-2%] w-[36%] aspect-square rounded-[20px] sm:rounded-[24px] overflow-hidden border-[4px] sm:border-[5px] border-cream-deep hover:border-gold/30 shadow-[0_12px_24px_rgba(0,0,0,0.15)] z-[3] transition-all duration-500 hover:scale-[1.04] hover:shadow-[0_15px_40px_rgba(255,94,132,0.2)] bg-cream-deep animate-float-card2">
                  <Image
                    src={activeSlides[(index + 2) % activeSlides.length]?.image_url || activeSlides[index % activeSlides.length].image_url}
                    alt="Cute couples gift bottom"
                    fill
                    sizes="(max-width: 768px) 35vw, 250px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute top-2.5 right-2.5 bg-gold text-white font-black text-[8px] sm:text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-[0_2px_10px_rgba(255,94,132,0.3)]">
                    {newBadgeLabel}
                  </span>
                </div>

                {/* Card 3 (Bottom Right - Main Card) */}
                <div className="group absolute bottom-[0%] right-[0%] w-[52%] aspect-[0.95] rounded-[24px] sm:rounded-[28px] overflow-hidden border-[4px] sm:border-[5px] border-cream-deep hover:border-gold/30 shadow-[0_15px_30px_rgba(0,0,0,0.2)] z-[1] transition-all duration-500 hover:scale-[1.025] hover:shadow-[0_20px_50px_rgba(255,94,132,0.25)] bg-cream-deep animate-float-card3">
                  <Image
                    src={activeSlides[index % activeSlides.length].image_url}
                    alt="Bestselling couples gift main"
                    fill
                    sizes="(max-width: 1024px) 50vw, 450px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    priority
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 bg-cream-deep/90 backdrop-blur-md text-gold font-black text-[9px] sm:text-[10px] px-2.5 py-1.5 rounded-full border border-gold/30 shadow-[0_2px_15px_rgba(255,94,132,0.2)]">
                    ★ {bestsellerBadgeLabel}
                  </span>
                </div>

                {/* Testimonial Card */}
                <div className="absolute top-[-8%] lg:top-[5%] right-[2%] w-[52%] sm:w-[48%] md:w-[45%] backdrop-blur-md bg-white/45 border border-white/60 rounded-2xl p-4 sm:p-5 shadow-[0_15px_30px_rgba(255,94,132,0.12)] z-[4] transition-all hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(255,94,132,0.22)] hover:border-gold/50 duration-300 animate-float-testimonial">
                  <div className="flex gap-0.5 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-gold text-[11px] sm:text-xs drop-shadow-[0_0_6px_rgba(255,94,132,0.6)]">★</span>
                    ))}
                  </div>
                  <p className="text-[11px] sm:text-[13px] md:text-[14px] text-ink italic leading-relaxed font-body">
                    "{testimonialQuote}"
                  </p>
                  <div className="flex items-center gap-2 mt-3.5">
                    <div className="w-6 h-6 rounded-full bg-gold/10 flex items-center justify-center text-[10px] text-gold font-black border border-gold/30 shadow-[0_0_8px_rgba(255,94,132,0.2)]">
                      {testimonialInitial}
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-black text-ink/60 uppercase tracking-widest">{testimonialAuthor}</span>
                  </div>
                </div>

                {/* Sparkles */}
                <div className="absolute top-[18%] right-[35%] text-gold/50 animate-pulse text-xl drop-shadow-[0_0_6px_rgba(255,94,132,0.6)]">✦</div>
                <div className="absolute bottom-[42%] left-[45%] text-gold/40 animate-pulse text-lg drop-shadow-[0_0_6px_rgba(255,94,132,0.5)]">✦</div>
              </div>
            ) : (
              <div className="relative w-full aspect-[4/3] rounded-[20px] overflow-hidden shadow-[0_15px_25px_rgba(0,0,0,0.15)] bg-gradient-to-br from-cream-deep via-cream to-gold-pale flex items-center justify-center lg:rounded-none lg:shadow-none">
                <span className="text-[6rem] sm:text-[7rem] leading-none select-none">🧸🚗🎁</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust Features Bar */}
      <div className="relative z-10 -mt-6 px-5 md:px-[8%] mb-8 md:mb-12">
        <div className="max-w-wrap mx-auto bg-cream-deep border border-cream-line rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.06)] py-6 md:px-8 overflow-hidden transition-all duration-500 hover:border-gold/30 group/trust">
          {/* Ambient sweep glow */}
          <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_40%,rgba(255,94,132,0.04)_50%,transparent_60%)] bg-[length:200%_100%] animate-shimmer pointer-events-none" />

          {/* Desktop / tablet: static grid with vertical separators */}
          <div className="hidden md:grid grid-cols-5 gap-0">
            {trustItems.map((item, i) => (
              <div key={i} className="group flex items-center gap-4 justify-center text-left border-r border-gold/10 last:border-r-0 px-4">
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/5 ring-1 ring-gold/15 group-hover:bg-gold/15 group-hover:ring-gold/35 group-hover:scale-105 transition-all duration-300 shadow-[0_0_12px_rgba(255,94,132,0.05)]">
                  <item.icon className="w-[20px] h-[20px] text-gold/80 group-hover:text-gold transition-colors duration-300" />
                </span>
                <div>
                  <h4 className="text-[13px] font-black uppercase tracking-wider text-ink group-hover:text-gold transition-colors duration-300">{item.title}</h4>
                  <p className="text-[11px] text-ink/50 mt-0.5 group-hover:text-ink/80 transition-colors duration-300">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile: 2 columns per row layout */}
          <div className="md:hidden grid grid-cols-2 gap-3.5 px-1 py-1">
            {trustItems.slice(0, 4).map((item, i) => (
              <div key={i} className="flex flex-col items-center text-center justify-center gap-2 bg-cream-deep/60 px-2 py-4 rounded-2xl border border-gold/10 min-h-[105px]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold/5 ring-1 ring-gold/15">
                  <item.icon className="w-[18px] h-[18px] text-gold" />
                </span>
                <div>
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-ink leading-tight">{item.title}</h4>
                  <p className="text-[10px] text-ink/50 mt-0.5 leading-none">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
