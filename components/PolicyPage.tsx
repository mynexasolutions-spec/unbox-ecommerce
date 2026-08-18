import { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

export function PolicyPage({
  eyebrow = "Legal",
  title,
  intro,
  sections,
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  sections: { heading: string; content: ReactNode }[];
}) {
  return (
    <>
      <Header />
      <main className="grain relative overflow-x-hidden bg-cream min-h-screen flex flex-col">
        {/* Hero banner */}
        <section className="relative w-full py-14 md:py-20 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(212,175,55,0.18),transparent_70%)] border-b border-cream-line/30">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-[-30%] left-[-10%] w-[380px] h-[380px] rounded-full bg-gold/15 blur-[120px] animate-floatSlow" />
            <div
              className="absolute bottom-[-30%] right-[-10%] w-[420px] h-[420px] rounded-full bg-emerald/10 blur-[130px] animate-floatSlow"
              style={{ animationDelay: "-3s" }}
            />
          </div>
          <div className="relative z-10 text-center px-5">
            <div className="eyebrow justify-center inline-flex items-center gap-2 mb-3">
              <span className="h-px w-6 bg-gold/50" />
              {eyebrow}
              <span className="h-px w-6 bg-gold/50" />
            </div>
            <h1 className="font-display font-bold text-3xl md:text-5xl tracking-wide">
              <span className="gradient-gold-text drop-shadow-[0_0_20px_rgba(212,175,55,0.3)]">{title}</span>
            </h1>
            <p className="mt-4 text-ink/50 text-sm">
              Last updated: {new Date().toLocaleDateString("en-IN")}
            </p>
          </div>
        </section>

        <div className="relative flex-1 max-w-3xl mx-auto w-full px-5 py-14 md:py-20">
          {/* Ambient glow behind the content cards */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
            <div className="absolute top-[15%] left-[-15%] w-[420px] h-[420px] rounded-full bg-gold/5 blur-[140px]" />
            <div className="absolute bottom-[10%] right-[-15%] w-[420px] h-[420px] rounded-full bg-emerald/5 blur-[140px]" />
          </div>

          {intro && (
            <p className="relative text-ink/70 text-base leading-relaxed mb-10">{intro}</p>
          )}

          <div className="relative space-y-5">
            {sections.map((s, i) => (
              <div
                key={i}
                className="rounded-2xl border border-cream-line bg-cream-deep p-6 md:p-7 hover:border-gold/25 shadow-sm transition-all duration-300"
              >
                <h2 className="font-display font-bold text-lg md:text-xl text-ink mb-3 flex items-baseline gap-3">
                  <span className="text-gold font-black">{String(i + 1).padStart(2, "0")}</span>
                  {s.heading}
                </h2>
                <div className="text-ink/70 text-[15px] leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_li]:marker:text-gold [&_a]:text-gold [&_a]:font-semibold [&_a]:hover:underline [&_strong]:text-ink [&_strong]:font-semibold">
                  {s.content}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Footer />
        <FloatingWhatsApp />
      </main>
    </>
  );
}
