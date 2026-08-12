"use client";

import { useState, useEffect } from "react";
import Reveal from "./Reveal";
import { SITE } from "@/lib/data";
import { submitInquiry } from "@/actions/contact";
import { createClient } from "@/lib/supabase/client";
import {
  Mail,
  Phone,
  Copy,
  Check,
  ChevronDown,
  Clock,
  ArrowUpRight,
  Instagram,
  Facebook,
  Youtube,
  Send,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  User,
  MessageSquareText,
} from "lucide-react";

const INQUIRY_TOPICS = [
  { id: "product", label: "Product Help" },
  { id: "bulk", label: "Bulk & Gifting" },
  { id: "order", label: "Order Status" },
  { id: "general", label: "General Query" },
];

const FAQS = [
  {
    q: "Do you ship pan-India?",
    a: "Yes, we proudly ship across all of India. Delivery typically takes 2-4 business days for metro cities and 5-7 business days for the rest of India.",
  },
  {
    q: "What is your return policy?",
    a: "We offer a 7-day return window for items that are unused and in their original packaging. Please refer to our Refund & Cancellation policy for full details.",
  },
  {
    q: "Are your toys safe for young children?",
    a: "Yes! Every toy we sell is tested for non-toxic, BPA-free materials. If you need help picking an age-appropriate toy, message us on WhatsApp and we'll be happy to guide you.",
  },
  {
    q: "Do you offer bulk or corporate gifting?",
    a: "Yes, we do. We can put together custom gift boxes for birthdays, events, and corporate gifting. Reach out via the form below or WhatsApp for bulk pricing.",
  },
];

// Diagonal gold light-sweep, revealed on hover — the signature "premium card" touch.
function Shine() {
  return (
    <span className="pointer-events-none absolute inset-0 -translate-x-[120%] skew-x-12 bg-gradient-to-r from-transparent via-gold/10 to-transparent transition-transform duration-[1100ms] ease-out group-hover:translate-x-[120%]" />
  );
}

// Thin gold hairline that fades in across the top edge of a card on hover.
function TopGlow() {
  return (
    <span className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
  );
}

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedTopic, setSelectedTopic] = useState(INQUIRY_TOPICS[0].id);
  const [message, setMessage] = useState("");
  const [siteInfo, setSiteInfo] = useState({
    email: SITE.email,
    phone: SITE.phone,
    instagram: '#',
    facebook: '#',
  });

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("site_settings")
      .select("key, value")
      .then(({ data }: { data: { key: string; value: string }[] | null }) => {
        if (!data) return;
        const map: Record<string, string> = {};
        data.forEach((row) => (map[row.key] = row.value));
        setSiteInfo({
          email: map['email'] || SITE.email,
          phone: map['phone'] || SITE.phone,
          instagram: map['instagram'] || '#',
          facebook: map['facebook'] || '#',
        });
      })
      .catch(() => {});
  }, []);

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(siteInfo.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const fullName = (formData.get("full-name") as string || "").trim();
    const [firstName, ...rest] = fullName.split(/\s+/);
    formData.set("first-name", firstName || "");
    formData.set("last-name", rest.join(" ") || firstName || "");

    const topicLabel = INQUIRY_TOPICS.find((t) => t.id === selectedTopic)?.label || "";
    const phoneVal = formData.get("phone") as string;
    const msg = formData.get("message") as string;
    const prefixLines = [`Topic: ${topicLabel}`];
    if (phoneVal) prefixLines.push(`Phone: ${phoneVal}`);
    formData.set("message", `${prefixLines.join("\n")}\n\n${msg}`);

    try {
      const res = await submitInquiry(formData);
      if (res.success) {
        setSuccess(true);
        (e.target as HTMLFormElement).reset();
        setMessage("");
      } else {
        setError(res.error || "Failed to send message.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="grain relative py-16 md:py-24 px-5 md:px-[8%] overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[8%] left-[-12%] w-[550px] h-[550px] rounded-full bg-gold/10 blur-[130px] animate-floatSlow" />
        <div
          className="absolute top-[42%] right-[-12%] w-[620px] h-[620px] rounded-full bg-emerald/10 blur-[160px] animate-floatSlow"
          style={{ animationDelay: "-2s" }}
        />
        <div
          className="absolute bottom-[10%] left-[22%] w-[500px] h-[500px] rounded-full bg-gold/10 blur-[140px] animate-floatSlow"
          style={{ animationDelay: "-4s" }}
        />
        {/* Faint floating spark particles */}
        {[
          { top: "18%", left: "8%", size: 3, delay: "0s" },
          { top: "30%", left: "92%", size: 2, delay: "-1.5s" },
          { top: "62%", left: "6%", size: 2, delay: "-3s" },
          { top: "78%", left: "88%", size: 3, delay: "-4.5s" },
          { top: "48%", left: "50%", size: 2, delay: "-2.2s" },
        ].map((p, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-gold/50 animate-floatSlow"
            style={{ top: p.top, left: p.left, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: "7s" }}
          />
        ))}
      </div>

      <div className="relative max-w-wrap mx-auto">
        {/* Hero Header */}
        <div className="relative mx-auto max-w-3xl text-center mb-14 sm:mb-20">
          <Reveal>
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-gold/20 bg-cream-deep/80 px-3 sm:px-4 py-1.5 backdrop-blur-md mb-7 shadow-[0_0_25px_rgba(255,94,132,0.1)]">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
              </span>
              <span className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-wide sm:tracking-wider text-ink/80">
                Support Desk Active <span className="mx-1 text-gold/40">•</span> Usually replies in &lt; 2 hrs
              </span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-ink leading-[1.02]">
              Contact <span className="gradient-gold-text drop-shadow-[0_0_25px_rgba(255,94,132,0.25)]">Us</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-ink/60 max-w-xl mx-auto font-light leading-relaxed">
              Have a question about a toy, an order, or a bulk gifting request? We're a message away — and we
              actually reply fast.
            </p>
          </Reveal>
        </div>

        {/* Main Grid Section */}
        <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Column: Direct Channels & Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 lg:col-span-5">
            {/* Email Card */}
            <Reveal delay={0} className="h-full">
              <div className="group relative overflow-hidden rounded-[2rem] border border-gold/10 bg-gradient-to-br from-cream-deep to-cream-deep/70 p-6 transition-all duration-500 hover:border-gold/40 hover:shadow-[0_15px_35px_rgba(255,94,132,0.18)] hover:-translate-y-1.5 h-full flex flex-col justify-between">
                <TopGlow />
                <Shine />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/10 text-gold ring-1 ring-gold/20 group-hover:scale-110 group-hover:ring-gold/40 transition-all duration-500">
                      <span className="absolute inset-0 rounded-2xl bg-gold/20 opacity-0 blur-md group-hover:opacity-100 transition-opacity duration-500" />
                      <Mail className="relative h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">Email Us</span>
                      <p className="font-display mt-0.5 text-base sm:text-lg text-ink group-hover:text-gold transition-colors break-all">
                        {siteInfo.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCopyEmail}
                    title="Copy Email"
                    className="relative rounded-xl border border-cream-line bg-cream/60 p-2.5 text-ink/60 hover:border-gold/40 hover:text-gold hover:scale-110 transition-all shrink-0"
                  >
                    {copiedEmail ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
                <div className="relative mt-6 flex items-center justify-between border-t border-cream-line/60 pt-4 text-sm text-ink/50">
                  <span>For questions & support</span>
                  <a href={`mailto:${siteInfo.email}`} className="inline-flex items-center gap-1 text-gold hover:text-gold-light font-medium">
                    Send email <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </Reveal>

            {/* WhatsApp Card */}
            <Reveal delay={1} className="h-full">
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block relative overflow-hidden rounded-[2rem] border border-gold/10 bg-gradient-to-br from-cream-deep to-cream-deep/70 p-6 transition-all duration-500 hover:border-green-500/40 hover:shadow-[0_10px_45px_-15px_rgba(34,197,94,0.3)] hover:-translate-y-1.5 h-full flex flex-col justify-between"
              >
                <TopGlow />
                <Shine />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-500/10 text-green-400 ring-1 ring-green-500/20 group-hover:scale-110 group-hover:ring-green-400/40 transition-all duration-500">
                      <span className="absolute inset-0 rounded-2xl bg-green-400/20 opacity-0 blur-md group-hover:opacity-100 transition-opacity duration-500" />
                      <Phone className="relative h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-green-400">WhatsApp Support</span>
                      <p className="font-display mt-0.5 text-base sm:text-lg text-ink group-hover:text-green-300 transition-colors break-all">
                        {siteInfo.phone}
                      </p>
                    </div>
                  </div>
                  <span className="relative rounded-xl border border-green-500/20 bg-green-500/10 p-2.5 text-green-400 group-hover:scale-110 transition-transform shrink-0">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <div className="relative mt-6 flex items-center justify-between border-t border-cream-line/60 pt-4 text-sm text-ink/50">
                  <span>Quick help & chat</span>
                  <span className="text-green-400 font-medium group-hover:underline">Chat now &rarr;</span>
                </div>
              </a>
            </Reveal>

            {/* Business Hours */}
            <Reveal delay={2} className="h-full">
              <div className="group relative overflow-hidden rounded-[2rem] border border-gold/10 bg-gradient-to-br from-cream-deep to-cream-deep/70 p-6 hover:-translate-y-1.5 transition-all duration-500 hover:border-gold/30 hover:shadow-[0_15px_35px_rgba(255,94,132,0.15)] h-full flex flex-col justify-between">
                <TopGlow />
                <div className="relative flex items-center gap-4">
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/10 text-gold ring-1 ring-gold/20 group-hover:scale-110 transition-transform duration-500">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Support Hours</span>
                    <p className="font-display mt-0.5 text-base text-ink">Mon – Sat, 10 AM – 7 PM IST</p>
                  </div>
                </div>
                <p className="relative mt-4 text-sm sm:text-base leading-relaxed text-ink/60 font-light">
                  If you message us outside these hours, we'll get back to you the next morning.
                </p>
              </div>
            </Reveal>

            {/* Follow Us */}
            <Reveal delay={3} className="h-full">
              <div className="group relative overflow-hidden rounded-[2rem] border border-gold/10 bg-gradient-to-br from-cream-deep to-cream-deep/70 p-6 hover:-translate-y-1.5 transition-all duration-500 hover:border-gold/30">
                <TopGlow />
                <span className="relative text-[10px] font-semibold uppercase tracking-wider text-ink/50 block mb-4">Follow Us</span>
                <div className="relative flex items-center gap-3">
                  <a href={siteInfo.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cream-line text-ink/60 transition-all hover:-translate-y-1 hover:border-gold hover:text-gold hover:shadow-[0_6px_20px_-6px_rgba(255,94,132,0.35)] bg-cream/40">
                    <Instagram className="h-4.5 w-4.5" />
                  </a>
                  <a href={siteInfo.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cream-line text-ink/60 transition-all hover:-translate-y-1 hover:border-gold hover:text-gold hover:shadow-[0_6px_20px_-6px_rgba(255,94,132,0.35)] bg-cream/40">
                    <Facebook className="h-4.5 w-4.5" />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <Reveal delay={1}>
              {success ? (
                <div className="relative overflow-hidden rounded-[2rem] border border-gold/25 bg-gradient-to-br from-cream-deep to-cream-deep/80 p-8 text-center md:p-14 animate-fadeUp">
                  <div className="absolute -right-14 -top-14 h-48 w-48 rounded-full bg-gold/10 blur-3xl" />
                  <div className="absolute -left-14 -bottom-14 h-48 w-48 rounded-full bg-emerald/10 blur-3xl" />
                  <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold/10 text-gold ring-8 ring-gold/5">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <span className="eyebrow mt-7 inline-flex justify-center w-full">Message Received</span>
                  <h3 className="font-display mt-3 text-3xl text-ink font-medium">Thank You for Reaching Out</h3>
                  <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-ink/60 font-light">
                    We've received your message. Our team will review it and reply in a few hours.
                  </p>
                  <div className="mt-9 flex flex-wrap justify-center gap-3">
                    <button
                      onClick={() => setSuccess(false)}
                      className="rounded-full border border-gold/30 bg-cream px-8 py-3 text-xs font-semibold uppercase tracking-wider text-ink hover:border-gold hover:bg-gold/5 hover:-translate-y-0.5 transition-all"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-[2rem] border border-gold/10 bg-gradient-to-br from-cream-deep via-cream-deep to-cream/40 p-6 shadow-2xl md:p-10 hover:border-gold/25 transition-all duration-500">
                  <div className="pointer-events-none absolute -left-12 top-0 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />
                  <div className="pointer-events-none absolute -right-12 bottom-0 h-56 w-56 rounded-full bg-emerald/5 blur-3xl" />

                  <div className="relative mb-8">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mb-2">
                      <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-gold">
                        <Sparkles className="h-3.5 w-3.5" /> Send a Message
                      </span>
                      <span className="flex items-center gap-1.5 text-xs text-gold/60 font-light">
                        <ShieldCheck className="h-4 w-4 text-gold/80" /> Support Team
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl text-ink font-light">How can we help you?</h3>
                  </div>

                  <form onSubmit={handleSubmit} className="relative space-y-6">
                    {error && (
                      <div className="rounded-2xl border border-red-500/25 bg-red-950/30 p-4 text-xs text-red-300 flex items-center gap-2 animate-fadeUp">
                        <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse shrink-0" />
                        {error}
                      </div>
                    )}

                    {/* Topic Pills */}
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-ink/50 mb-3">
                        Select Topic
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {INQUIRY_TOPICS.map((topic) => (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => setSelectedTopic(topic.id)}
                            className={`rounded-full px-5 py-2.5 text-xs transition-all duration-300 ${
                              selectedTopic === topic.id
                                ? "bg-gold text-white font-semibold shadow-[0_4px_16px_rgba(255,94,132,0.35)] scale-[1.03]"
                                : "border border-gold/10 bg-cream/45 text-ink/65 hover:border-gold/30 hover:text-ink hover:-translate-y-0.5"
                            }`}
                          >
                            {topic.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label htmlFor="full-name" className="block text-[10px] font-semibold uppercase tracking-wider text-ink/50 mb-2">
                          Your Name <span className="text-gold">*</span>
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/50" />
                          <input
                            id="full-name"
                            name="full-name"
                            type="text"
                            required
                            placeholder="e.g. Priya"
                            className="w-full rounded-2xl border border-cream-line bg-white pl-11 pr-4 py-4 text-sm text-ink placeholder:text-ink/45 transition-all duration-500 focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold/30 hover:border-gold/30 shadow-[0_2px_8px_rgba(0,0,0,0.01)]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="email" className="block text-[10px] font-semibold uppercase tracking-wider text-ink/50 mb-2">
                            Email Address <span className="text-gold">*</span>
                          </label>
                          <div className="relative">
                            <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/50" />
                            <input
                              id="email"
                              name="email"
                              type="email"
                              required
                              placeholder="priya@example.com"
                              className="w-full rounded-2xl border border-cream-line bg-white pl-11 pr-4 py-4 text-sm text-ink placeholder:text-ink/45 transition-all duration-500 focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold/30 hover:border-gold/30 shadow-[0_2px_8px_rgba(0,0,0,0.01)]"
                            />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="phone" className="block text-[10px] font-semibold uppercase tracking-wider text-ink/50 mb-2">
                            Phone / WhatsApp
                          </label>
                          <div className="relative">
                            <Phone className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/50" />
                            <input
                              id="phone"
                              name="phone"
                              type="tel"
                              placeholder="+91 98765 43210"
                              className="w-full rounded-2xl border border-cream-line bg-white pl-11 pr-4 py-4 text-sm text-ink placeholder:text-ink/45 transition-all duration-500 focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold/30 hover:border-gold/30 shadow-[0_2px_8px_rgba(0,0,0,0.01)]"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label htmlFor="message" className="block text-[10px] font-semibold uppercase tracking-wider text-ink/50">
                            Your Message <span className="text-gold">*</span>
                          </label>
                          <span className="text-[10px] text-ink/30">{message.length} / 500 chars</span>
                        </div>
                        <div className="relative">
                          <MessageSquareText className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-gold/50" />
                          <textarea
                            id="message"
                            name="message"
                            required
                            rows={4}
                            maxLength={500}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Tell us what toy you're looking for..."
                            className="w-full rounded-2xl border border-cream-line bg-white pl-11 pr-4 py-4 text-sm text-ink placeholder:text-ink/45 transition-all duration-500 focus:border-gold focus:bg-white focus:outline-none focus:ring-1 focus:ring-gold/30 resize-none hover:border-gold/30 shadow-[0_2px_8px_rgba(0,0,0,0.01)]"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative w-full sm:w-fit inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gold text-white px-9 py-4 text-xs font-semibold tracking-widest uppercase transition-all duration-500 disabled:opacity-60 shadow-[0_4px_20px_rgba(255,94,132,0.25)] hover:bg-gold-light hover:shadow-[0_8px_30px_rgba(255,94,132,0.4)] hover:-translate-y-0.5"
                    >
                      <span className="pointer-events-none absolute inset-0 -translate-x-[120%] skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-[900ms] ease-out group-hover:translate-x-[120%]" />
                      {loading ? (
                        <>
                          <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Sending Message...
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}
            </Reveal>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 sm:mt-28 border-t border-cream-line pt-14 sm:pt-20">
          <Reveal className="text-center max-w-xl mx-auto mb-10 sm:mb-16">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold mb-3 block">FAQs</span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-ink">
              Frequently Asked Questions
            </h2>
            <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mt-4" />
          </Reveal>

          <div className="mx-auto max-w-3xl space-y-4">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Reveal key={idx} delay={(idx % 4) as 0 | 1 | 2 | 3}>
                  <div
                    className={`group overflow-hidden rounded-[1.5rem] border bg-cream-deep/60 transition-all duration-300 ${
                      isOpen ? "border-gold/40 shadow-[0_10px_35px_-15px_rgba(212,175,55,0.3)]" : "border-cream-line hover:border-gold/20"
                    }`}
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center gap-4 p-6 text-left transition-colors hover:bg-cream-deep"
                    >
                      <span
                        className={`shrink-0 flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-semibold transition-all duration-300 ${
                          isOpen ? "bg-emerald text-cream" : "bg-gold/10 text-gold"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 font-display text-base sm:text-lg text-ink font-medium pr-4">{faq.q}</span>
                      <ChevronDown
                        className={`h-4.5 w-4.5 shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-6 pl-[4.5rem] text-sm sm:text-base leading-relaxed text-ink/60 font-light animate-fadeUp">
                        {faq.a}
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
