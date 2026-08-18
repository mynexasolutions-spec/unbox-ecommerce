"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { navLinks, SITE } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { Facebook, Instagram, Youtube, Send, ShieldCheck } from "lucide-react";

type FooterCategory = { id: string; name: string };
type SiteInfo = { email: string; phone: string; instagram: string; facebook: string };

export default function Footer() {
  const [categories, setCategories] = useState<FooterCategory[]>([]);
  const [siteInfo, setSiteInfo] = useState<SiteInfo>({
    email: SITE.email,
    phone: SITE.phone,
    instagram: '#',
    facebook: '#',
  });

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase
      .from("categories")
      .select("id, name")
      .eq("is_active", true)
      .then(({ data }: { data: FooterCategory[] | null }) => {
        setCategories((data || []).slice(0, 5));
      })
      .catch(() => setCategories([]));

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

  return (
    <footer className="relative bg-gradient-to-b from-[#FFF0F3] to-[#FFE3E8] text-ink border-t border-cream-line pt-16 pb-8 px-5 md:px-[8%] overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full bg-gold/5 blur-[130px] opacity-60" />
        <div className="absolute top-[-10%] right-[-5%] w-[450px] h-[450px] rounded-full bg-emerald/5 blur-[130px] opacity-60" />
      </div>

      <div className="relative max-w-wrap mx-auto z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.4fr] gap-10 mb-14">
          {/* Brand */}
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="Unbox Society logo"
                width={46}
                height={46}
                className="h-11 w-11 object-contain filter drop-shadow-[0_0_10px_rgba(255,94,132,0.25)]"
              />
              <span className="font-display font-extrabold text-xl tracking-wide">
                <span className="gradient-gold-text">Unbox</span> Society
              </span>
            </div>
            <p className="text-ink/60 text-sm leading-relaxed max-w-xs font-semibold">
              Fun finds, giftable surprises &amp; things worth unboxing. Connecting hearts across the miles.
            </p>
            <div className="flex gap-3">
              <a
                href={siteInfo.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full border border-gold/20 bg-gold/5 text-gold flex items-center justify-center hover:bg-gold hover:text-white hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(255,94,132,0.3)] transition-all duration-300"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={siteInfo.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full border border-gold/20 bg-gold/5 text-gold flex items-center justify-center hover:bg-gold hover:text-white hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(255,94,132,0.3)] transition-all duration-300"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-[15px] font-bold tracking-widest uppercase text-gold mb-5">Quick Links</h4>
            <ul className="space-y-3 font-body font-semibold text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-ink/75 hover:text-gold transition-colors duration-200">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/policies/refund" className="text-ink/75 hover:text-gold transition-colors duration-200">
                  Refund &amp; Exchange Policy
                </a>
              </li>
              <li>
                <a href="/policies/shipping" className="text-ink/75 hover:text-gold transition-colors duration-200">
                  Shipping Policy
                </a>
              </li>
              <li>
                <a href="/policies/privacy" className="text-ink/75 hover:text-gold transition-colors duration-200">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/policies/terms" className="text-ink/75 hover:text-gold transition-colors duration-200">
                  Terms &amp; Conditions
                </a>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-[15px] font-bold tracking-widest uppercase text-gold mb-5">Categories</h4>
            <ul className="space-y-3 font-body font-semibold text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <a href={`/shop?category=${cat.id}`} className="text-ink/75 hover:text-gold transition-colors duration-200">
                    {cat.name}
                  </a>
                </li>
              ))}
              <li>
                <a href="/shop" className="text-ink/75 hover:text-gold transition-colors duration-200 font-medium text-gold/90">
                  {categories.length > 0 ? "View All Products" : "Shop All"}
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-5">
            <div>
              <h4 className="font-display text-[15px] font-bold tracking-widest uppercase text-gold mb-4">Newsletter</h4>
              <p className="text-ink/60 text-sm font-semibold">Subscribe to receive updates, access to exclusive deals, and more.</p>
            </div>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex gap-2"
            >
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Email address"
                className="w-full rounded-full border border-cream-line/80 bg-white/90 text-ink text-sm px-4 py-3 placeholder:text-ink/40 focus:outline-none focus:border-gold/60 focus:ring-1 focus:ring-gold/30 transition-all duration-300"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="shrink-0 rounded-full bg-gold hover:bg-gold-light text-white p-3 hover:-translate-y-0.5 hover:shadow-[0_4px_15px_rgba(255,94,132,0.4)] transition-all duration-300"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>
            <ul className="space-y-2.5 text-sm text-ink/75 font-semibold">
              <li>
                <a href={`mailto:${siteInfo.email}`} className="hover:text-gold transition-colors duration-200 break-all">{siteInfo.email}</a>
              </li>
              <li>
                <a href={`tel:${siteInfo.phone}`} className="hover:text-gold transition-colors duration-200">{siteInfo.phone}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-cream-line/50 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-ink/50 font-semibold tracking-wide">
            &copy; {new Date().getFullYear()}{" "}
            <span className="gradient-gold-text font-extrabold">Unbox Society</span>
            {" "}· All rights reserved.
          </p>
          <p className="text-[11px] text-ink/35 font-semibold tracking-wide">
            Made with <span className="text-gold">♥</span> for couples who care
          </p>
          <div className="flex items-center gap-2 border border-gold/20 bg-gold/8 py-1.5 px-3 rounded-full text-gold shadow-[0_0_12px_rgba(255,94,132,0.08)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">100% Secure</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
