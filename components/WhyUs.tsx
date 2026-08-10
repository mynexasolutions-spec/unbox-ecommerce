import Reveal from "./Reveal";
import { Smile, Gift, ShieldCheck, Heart } from "lucide-react";

const features = [
  { icon: Smile, title: "Actually Fun", desc: "Stuff that makes people smile", bg: "bg-[#fff3e0]", color: "text-[#fb8c00]" },
  { icon: Gift, title: "Gift-Worthy", desc: "Birthday, date night or no reason", bg: "bg-[#fce4ec]", color: "text-[#e91e63]" },
  { icon: ShieldCheck, title: "Quality Checked", desc: "Curated with usability in mind", bg: "bg-[#e3f2fd]", color: "text-[#1e88e5]" },
  { icon: Heart, title: "Easy to Love", desc: "Simple shopping, clear pricing", bg: "bg-[#e8f5e9]", color: "text-[#43a047]" },
];

export default function WhyUs() {
  return (
    <section className="relative py-10 md:py-14 px-5 md:px-[8%] text-center bg-[#fffdf9]">
      <div className="max-w-wrap mx-auto">
        <Reveal>
          <h2 className="font-display font-semibold text-[1.8rem] md:text-[2rem] text-ink">
            WHY UNBOX SOCIETY?
          </h2>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-6 md:gap-x-6 md:gap-y-0 max-w-xs sm:max-w-sm md:max-w-none mx-auto place-items-center">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 5) as any} className="flex flex-col items-center text-center max-w-[170px]">
              <div className={`w-[60px] h-[60px] rounded-full flex items-center justify-center mb-3 ${f.bg}`}>
                <f.icon className={`w-6 h-6 ${f.color}`} />
              </div>
              <h4 className="font-bold text-[14px] text-ink mb-1">{f.title}</h4>
              <p className="text-[12px] text-ink/50">{f.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
