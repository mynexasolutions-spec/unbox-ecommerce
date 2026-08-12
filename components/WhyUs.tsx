import Reveal from "./Reveal";
import { Smile, Gift, ShieldCheck, Heart, Truck } from "lucide-react";

const features = [
  { 
    icon: Heart, 
    title: "Actually Romantic", 
    desc: "Gifts that express true emotions and close the physical distance." 
  },
  { 
    icon: Gift, 
    title: "Curated With Love", 
    desc: "Premium hand-packed gifts with customizable personal notes." 
  },
  { 
    icon: Truck, 
    title: "Express Dispatch", 
    desc: "Safe, rapid Pan-India shipping with direct online tracking." 
  },
  { 
    icon: ShieldCheck, 
    title: "Forever Cuddly", 
    desc: "Double quality checked companions made to stay soft forever." 
  },
];

export default function WhyUs() {
  return (
    <section className="relative py-16 md:py-24 px-5 md:px-[8%] text-center bg-cream border-t border-cream-line/30">
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[150px]" />
        <div className="absolute bottom-[20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-gold/5 blur-[150px]" />
      </div>

      <div className="relative max-w-wrap mx-auto">
        <Reveal>
          <div className="eyebrow mb-2">★ THE UNBOX EXPERIENCE</div>
          <h2 className="font-display font-bold text-[2rem] md:text-[2.6rem] leading-tight mb-3">
            <span className="gradient-gold-text drop-shadow-[0_0_22px_rgba(255,94,132,0.25)]">WHY UNBOX SOCIETY?</span>
          </h2>
          <p className="text-ink/60 text-sm sm:text-base mt-2 max-w-lg mx-auto leading-relaxed mb-12">
            We design memories, not just products. Here is why partners trust us for their long-distance gifting.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-wrap mx-auto">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 4) as any}>
              <div className="group relative w-full bg-white/45 backdrop-blur-md border border-white/60 hover:border-gold/55 rounded-3xl p-6 sm:p-8 text-center shadow-[0_8px_30px_rgba(255,94,132,0.05)] hover:shadow-[0_15px_35px_rgba(255,94,132,0.18)] transition-all duration-500 hover:-translate-y-2 flex flex-col items-center overflow-hidden h-full">
                
                {/* Sweep reflection beam */}
                <span className="pointer-events-none absolute inset-0 -translate-x-[100%] group-hover:translate-x-[100%] transition-transform duration-[1000ms] ease-out bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 z-10" />
                
                {/* Glow background behind icon */}
                <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(255,94,132,0.08)_0%,transparent_70%)]" />

                {/* Icon Container */}
                <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gold/5 border border-gold/25 group-hover:border-gold/50 shadow-[0_0_20px_rgba(255,94,132,0.1)] group-hover:shadow-[0_0_25px_rgba(255,94,132,0.25)] transition-all duration-300 mb-6">
                  <f.icon className="w-7 h-7 text-gold drop-shadow-[0_0_6px_rgba(255,94,132,0.6)] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[8deg]" />
                </span>

                {/* Text Content */}
                <h4 className="font-display font-extrabold text-[17px] text-ink mb-3.5 group-hover:text-gold transition-colors duration-300 tracking-wider uppercase">
                   {f.title}
                </h4>
                <p className="text-[14px] text-ink/65 leading-relaxed font-body font-light">
                  {f.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
