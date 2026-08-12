import Reveal from "./Reveal";
import { HelpCircle } from "lucide-react";

export type HomeFaq = {
  id?: string;
  question: string;
  answer: string;
};

// Shown when no global FAQs have been configured in the database yet.
const DEFAULT_FAQS: HomeFaq[] = [
  {
    question: "How long does shipping take?",
    answer:
      "We typically process and ship orders within 2-3 business days. Delivery times vary based on your location.",
  },
  {
    question: "What is your return policy?",
    answer:
      "We offer a 7-day return policy for unused items in their original packaging.",
  },
  {
    question: "Do you offer cash on delivery?",
    answer:
      "Yes, cash on delivery is available on most pin codes across India.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Once your order ships, you'll receive a tracking link via email or SMS so you can follow its journey.",
  },
];

interface HomeFaqsProps {
  faqs: HomeFaq[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

export default function HomeFaqs({
  faqs,
  eyebrow = "★ HAVE A QUESTION?",
  title = "GOT QUESTIONS?",
  subtitle = "Everything you need to know before you surprise your favorite person.",
}: HomeFaqsProps) {
  const items = faqs && faqs.length > 0 ? faqs : DEFAULT_FAQS;

  return (
    <section id="faqs" className="relative py-20 md:py-28 px-5 md:px-[8%] text-center bg-cream border-t border-cream-line/30 overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[-15%] w-[600px] h-[600px] rounded-full bg-gold/5 blur-[160px]" />
        <div className="absolute bottom-[10%] right-[-15%] w-[600px] h-[600px] rounded-full bg-emerald/5 blur-[160px]" />
      </div>

      <div className="relative max-w-wrap mx-auto z-10">
        <Reveal>
          <div className="eyebrow mb-3 flex items-center justify-center gap-2">
            <HelpCircle className="w-4.5 h-4.5 text-gold" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="font-display font-bold text-[2.2rem] md:text-[3rem] leading-tight mb-4 uppercase">
            <span className="gradient-gold-text drop-shadow-[0_0_25px_rgba(255,94,132,0.25)]">{title}</span>
          </h2>
          <div className="mx-auto h-px w-20 bg-gradient-to-r from-transparent via-gold/45 to-transparent mb-6" />
          <p className="text-ink/65 text-sm sm:text-base mt-2 max-w-lg mx-auto leading-relaxed mb-12">
            {subtitle}
          </p>
        </Reveal>

        <div className="mt-10 flex flex-col gap-4 max-w-[820px] mx-auto text-left">
          {items.map((faq, idx) => (
            <Reveal key={faq.id || idx} delay={(idx % 4) as 0 | 1 | 2 | 3}>
              <details className="group backdrop-blur-md bg-white/45 border border-white/60 open:border-gold/55 rounded-2xl overflow-hidden shadow-[0_8px_20px_rgba(255,94,132,0.05)] open:bg-white/90 transition-all duration-300 hover:border-gold/35">
                <summary className="font-body font-semibold text-ink text-[16px] sm:text-[18px] px-6 py-5 cursor-pointer flex justify-between items-center outline-none list-none [&::-webkit-details-marker]:hidden transition-colors duration-300 group-hover:text-gold select-none">
                  <span className="pr-4 leading-relaxed">{faq.question}</span>
                  <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold/5 border border-gold/25 text-gold transition-all duration-300 group-open:rotate-180 group-open:bg-gold group-open:text-white shadow-[0_0_12px_rgba(255,94,132,0.15)]">
                    <svg fill="none" height="12" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" width="12">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </summary>
                <div className="px-6 pb-6 text-ink/75 text-[14.5px] sm:text-[15.5px] leading-relaxed border-t border-cream-line/35 pt-5 font-light">
                  {faq.answer}
                </div>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
