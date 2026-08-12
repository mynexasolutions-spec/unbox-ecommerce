import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Story from "@/components/Story";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { SITE } from "@/lib/data";
import {
  Sparkles,
  ChevronDown,
  Heart,
  Package,
  Truck,
  Compass,
  ShieldCheck,
  Check,
  Quote,
  MessageSquare,
} from "lucide-react";

export const metadata = {
  title: "About Us | Unbox Society",
  description:
    "Unbox Society is a gifting store made for long-distance couples — surprise your boyfriend or girlfriend with a gift that arrives at their door, no matter the distance.",
};

const COMMITMENTS = [
  {
    icon: Heart,
    title: "Handpicked With Love",
    desc: "Every gift is chosen for how it makes someone feel, not just how it looks in a photo.",
  },
  {
    icon: Package,
    title: "Packed Like It's Precious",
    desc: "We wrap every order the same way we'd want something sent to someone we love.",
  },
  {
    icon: Truck,
    title: "Delivered Right On Time",
    desc: "A \"happy anniversary\" gift that shows up late doesn't feel very happy — so we don't let that happen.",
  },
  {
    icon: Sparkles,
    title: "Genuinely Affordable",
    desc: "You shouldn't need a big budget to make someone feel close. Our gifts start light on the wallet.",
  },
  {
    icon: Compass,
    title: "Made For Every Milestone",
    desc: "Birthdays, anniversaries, or a random Tuesday you just miss them — we've got a gift for the moment.",
  },
  {
    icon: MessageSquare,
    title: "Real Human Support",
    desc: "Talk to real humans on WhatsApp who care about your order and delivery as much as you do.",
  },
];

const STATS = [
  { icon: Heart, value: "10,000+", label: "Happy Couples Gifted" },
  { icon: Truck, value: "28", label: "States We Deliver Love To" },
  { icon: ShieldCheck, value: "100%", label: "Quality Checked Gifts" },
];

const WHY_US = [
  "Handpicked romantic & thoughtful gifts",
  "Pan-India fast, tracked shipping",
  "Secure, discreet packaging",
  "Easy 7-day returns",
  "Cash on delivery available",
  "Gift-wrap & personal notes on request",
  "Real humans on WhatsApp support",
  "Built for long-distance love",
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="overflow-x-hidden bg-cream min-h-screen flex flex-col">

      {/* Hero */}
      <section className="grain relative pt-14 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
          <Heart className="h-[65%] w-[65%] max-w-md text-gold" fill="currentColor" />
        </div>
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[5%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gold/10 blur-[130px] animate-floatSlow" />
          <div
            className="absolute bottom-[-10%] right-[-10%] w-[550px] h-[550px] rounded-full bg-emerald/10 blur-[150px] animate-floatSlow"
            style={{ animationDelay: "-2.5s" }}
          />
        </div>

        <div className="relative z-10 max-w-wrap mx-auto px-5 md:px-8 text-center">
          <span className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-gold/20 bg-cream-deep/80 backdrop-blur-md text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-gold mb-6 shadow-[0_0_25px_rgba(255,94,132,0.1)]">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            About Unbox Society
          </span>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight leading-[1.05] text-ink font-semibold">
            Gifts That Close
            <br />
            <span className="gradient-gold-text drop-shadow-[0_0_25px_rgba(212,175,55,0.35)]">The Distance.</span>
          </h1>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
          <p className="mt-8 text-base sm:text-lg text-ink/60 max-w-2xl mx-auto leading-relaxed">
            We started Unbox Society for one simple reason: being far from someone you love
            shouldn't mean they feel any less loved. Every gift here is picked, packed and
            shipped to make the distance feel a little smaller.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-gold text-white text-sm font-bold tracking-wide shadow-[0_4px_20px_rgba(255,94,132,0.3)] hover:shadow-[0_8px_30px_rgba(255,94,132,0.4)] hover:-translate-y-0.5 transition-all duration-300"
            >
              Shop Gifts
            </Link>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full border border-gold/45 bg-cream-deep text-ink text-sm font-bold tracking-wide hover:bg-gold/5 hover:border-gold hover:shadow-[0_8px_30px_rgba(255,94,132,0.15)] hover:-translate-y-0.5 transition-all duration-300"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden md:block">
          <ChevronDown className="w-5 h-5 text-ink/30 animate-bounce" strokeWidth={1.5} />
        </div>
      </section>

      <div className="flex-1">
        <Story />

        {/* Our Commitment */}
        <section className="relative py-16 sm:py-24 px-5 md:px-[8%]">
          <div className="max-w-wrap mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="eyebrow block mb-3">Why We Do This</span>
              <h2 className="section-heading">Our Commitment</h2>
              <div className="w-16 h-[1px] bg-gold/40 mx-auto mt-4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {COMMITMENTS.map((item) => (
                <div
                  key={item.title}
                  className="group relative overflow-hidden rounded-3xl border border-white/60 bg-white/45 backdrop-blur-md p-8 transition-all duration-500 hover:border-gold/55 hover:-translate-y-1.5 hover:shadow-[0_15px_40px_-15px_rgba(255,94,132,0.18)]"
                >
                  <span className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-gold/20 bg-gold/5 text-gold mb-6 group-hover:scale-110 transition-transform duration-500">
                    <span className="absolute inset-0 rounded-full bg-gold/20 opacity-0 blur-md group-hover:opacity-100 transition-opacity duration-500" />
                    <item.icon className="relative w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-xl text-ink font-medium mb-3">{item.title}</h3>
                  <p className="text-base leading-relaxed text-ink/65 font-light">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Showcase */}
        <section className="relative py-4 sm:py-8 px-5 md:px-[8%]">
          <div className="max-w-wrap mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-8 sm:gap-10 rounded-[2rem] sm:rounded-[2.5rem] border border-gold/15 bg-gradient-to-br from-cream-deep to-cream/60 shadow-2xl px-6 sm:px-8 py-12 sm:py-16 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,94,132,0.08),transparent_70%)] pointer-events-none" />
              {STATS.map((stat, idx) => (
                <div key={stat.label} className="relative group">
                  {idx > 0 && (
                    <div className="hidden sm:block absolute left-0 top-1/4 bottom-1/4 w-px bg-gold/10" />
                  )}
                  <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-gold/20 bg-gold/5 text-gold/70 shadow-[0_0_20px_rgba(255,94,132,0.08)] transition-all duration-300 group-hover:scale-110 group-hover:border-gold/50 group-hover:text-gold group-hover:shadow-[0_0_25px_rgba(255,94,132,0.25)]">
                    <stat.icon className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <p className="font-display text-4xl sm:text-5xl font-semibold tracking-tight gradient-gold-text group-hover:scale-105 transition-transform duration-300 inline-block">
                    {stat.value}
                  </p>
                  <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.15em] text-ink/40">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="relative py-16 sm:py-24 px-5 md:px-[8%]">
          <div className="max-w-wrap mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
              <div className="lg:col-span-5 text-center lg:text-left">
                <span className="eyebrow block mb-4 justify-center lg:justify-start inline-flex">Our Advantages</span>
                <h2 className="section-heading">
                  Why Choose <span className="gradient-gold-text">Unbox Society</span>
                </h2>
                <p className="section-sub mt-6">
                  We keep gifting simple — pick something they'll love, and trust us to handle the rest,
                  from packing to the doorstep.
                </p>
              </div>

              <div className="lg:col-span-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {WHY_US.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 p-4 rounded-xl bg-cream-deep border border-cream-line/50 hover:border-gold/30 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
                        <Check className="w-4 h-4" strokeWidth={2.5} />
                      </div>
                      <span className="text-sm sm:text-base text-ink/80 font-light">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Promise */}
        <section className="relative py-4 sm:py-8 px-5 md:px-[8%]">
          <div className="max-w-wrap mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group relative overflow-hidden rounded-[2rem] border border-gold/10 bg-cream-deep p-8 sm:p-12 transition-all duration-500 hover:border-gold/30 hover:-translate-y-1.5 shadow-xl flex flex-col justify-between">
              <Compass className="pointer-events-none absolute bottom-4 right-4 h-24 w-24 text-gold/[0.06]" strokeWidth={1} />
              <div>
                <span className="mb-2 block font-display text-sm text-gold/50 tracking-widest">01</span>
                <h3 className="font-display text-xl sm:text-2xl text-ink font-semibold mb-4">Our Vision</h3>
                <p className="text-base sm:text-lg leading-relaxed text-ink/60 font-light">
                  To make sure no relationship feels smaller because of the miles between it —
                  one thoughtful, on-time gift at a time.
                </p>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-[2rem] border border-gold/10 bg-cream-deep p-8 sm:p-12 transition-all duration-500 hover:border-gold/30 hover:-translate-y-1.5 shadow-xl flex flex-col justify-between">
              <Heart className="pointer-events-none absolute bottom-4 right-4 h-24 w-24 text-gold/[0.06]" strokeWidth={1} fill="currentColor" />
              <div>
                <span className="mb-2 block font-display text-sm text-gold/50 tracking-widest">02</span>
                <h3 className="font-display text-xl sm:text-2xl text-ink font-semibold mb-4">Our Promise</h3>
                <p className="text-base sm:text-lg leading-relaxed text-ink/60 font-light">
                  Every order ships like it's going to someone we love too —
                  because for you, it is.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing Quote / CTA */}
        <section className="relative py-16 sm:py-24 px-5 md:px-[8%]">
          <div className="max-w-wrap mx-auto">
            <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-cream-deep to-cream/60 border border-gold/20 px-6 sm:px-8 py-14 sm:py-20 md:py-24 text-center shadow-2xl">
              <div
                className="absolute inset-x-0 top-0 h-[2px] bg-[length:200%_200%] animate-shimmer"
                style={{ backgroundImage: "linear-gradient(90deg,#C2185B,#FF85A0,#FF5E84,#C2185B)" }}
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(212,175,55,0.08),transparent_60%)] pointer-events-none" />
              <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-gold/10 blur-[100px] pointer-events-none" />
              <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-emerald/10 blur-[100px] pointer-events-none" />

              <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
                <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-gold/20 bg-gold/5 shadow-[0_0_30px_rgba(212,175,55,0.12)]">
                  <Quote className="w-9 h-9 text-gold/70" />
                </div>
                <span className="eyebrow block mb-3">Our Promise</span>
                <p className="font-display text-2xl sm:text-3xl md:text-4xl italic text-gold leading-relaxed mb-8 max-w-xl font-light">
                  "Distance is just a number when someone still remembers to make you smile."
                </p>
                <div className="h-px w-12 bg-gold/50 mb-4" />
                <span className="text-sm uppercase tracking-widest text-gold font-semibold">Unbox Society</span>
                <span className="text-xs text-ink/40 mt-1 font-light tracking-wide">
                  Gifts That Feel Like A Real Warm Hug.
                </span>
                <div className="mt-10">
                  <Link
                    href="/shop"
                    className="inline-flex items-center justify-center px-9 py-4 rounded-full bg-emerald text-cream text-sm font-bold tracking-wide shadow-[0_4px_20px_rgba(212,175,55,0.3)] hover:bg-emerald-deep hover:scale-[1.03] hover:shadow-[0_4px_25px_rgba(212,175,55,0.4)] transition-all duration-300"
                  >
                    Shop Gifts Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
      <FloatingWhatsApp />
      </main>
    </>
  );
}
