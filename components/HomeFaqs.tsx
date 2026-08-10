import Reveal from "./Reveal";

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

export default function HomeFaqs({ faqs }: { faqs: HomeFaq[] }) {
  const items = faqs && faqs.length > 0 ? faqs : DEFAULT_FAQS;

  return (
    <section id="faqs" className="relative py-10 md:py-14 px-5 md:px-[8%] text-center">
      <div className="max-w-wrap mx-auto">
        <Reveal>
          <h2 className="font-display font-semibold text-[1.8rem] md:text-[2rem] text-ink">
            GOT QUESTIONS?
          </h2>
          <p className="text-ink/50 text-sm mt-1.5">Everything you need to know before you shop</p>
        </Reveal>

        <div className="mt-8 max-w-2xl mx-auto space-y-3 text-left">
          {items.map((faq, idx) => (
            <Reveal key={faq.id || idx} delay={(idx % 4) as 0 | 1 | 2 | 3}>
              <details className="group bg-white border border-cream-line rounded-2xl overflow-hidden shadow-[0_4px_15px_rgba(0,0,0,0.03)] open:bg-cream-deep/30 transition-colors">
                <summary className="font-display font-semibold text-ink text-[15px] px-5 py-4 cursor-pointer flex justify-between items-center outline-none list-none hover:text-emerald transition-colors">
                  {faq.question}
                  <span className="text-ink/50 transition-transform group-open:rotate-180 group-open:text-emerald shrink-0 ml-3">
                    <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </summary>
                <div className="px-5 pb-5 text-ink/65 text-sm leading-relaxed border-t border-cream-line/50 mx-5 pt-3">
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
