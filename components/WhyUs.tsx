import Reveal from "./Reveal";
import { ShieldCheck, Leaf, Gem, Gift, Smile, Heart } from "lucide-react";

const features = [
  { icon: ShieldCheck, title: "100% Child Safe", desc: "Non Toxic Material", bg: "bg-[#e3f2fd]", color: "text-[#1e88e5]" },
  { icon: Leaf, title: "BPA Free", desc: "Safe For Babies", bg: "bg-[#e8f5e9]", color: "text-[#43a047]" },
  { icon: Gem, title: "Premium Quality", desc: "Durable & Long Lasting", bg: "bg-[#fff8e1]", color: "text-[#ffa000]" },
  { icon: Gift, title: "Perfect Gift", desc: "For All Occasions", bg: "bg-[#fce4ec]", color: "text-[#e91e63]" },
  { icon: Smile, title: "Loved by 50,000+", desc: "Happy Customers", bg: "bg-[#fff3e0]", color: "text-[#fb8c00]" },
];

export default function WhyUs() {
  return (
    <section className="relative py-10 md:py-14 px-5 md:px-[8%] text-center bg-[#fffdf9]">
      <div className="max-w-wrap mx-auto">
        <Reveal>
          <h2 className="font-display font-semibold text-[1.8rem] md:text-[2rem] text-ink">
            WHY PARENTS LOVE US&nbsp;<Heart className="w-6 h-6 fill-emerald text-emerald inline-block align-middle -mt-1" />
          </h2>
        </Reveal>

        <div className="mt-8 flex flex-wrap justify-center gap-8 md:gap-6">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 5) as any} className="flex flex-col items-center max-w-[170px]">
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
