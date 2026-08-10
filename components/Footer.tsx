"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { navLinks, SITE } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { Facebook, Instagram, Youtube, Send, ShieldCheck } from "lucide-react";

type FooterCategory = { id: string; name: string };

export default function Footer() {
  const [categories, setCategories] = useState<FooterCategory[]>([]);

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
  }, []);

  return (
    <footer className="bg-[#1e272e] text-[#d2dae2] pt-14 pb-6 px-5 md:px-[8%]">
      <div className="max-w-wrap mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.4fr] gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <Image
                src="/logo-light.webp"
                alt="Unbox Society logo"
                width={44}
                height={44}
                className="h-11 w-11 object-contain"
              />
              <span className="font-display font-bold text-lg">
                <span className="text-emerald">Unbox</span> Society
              </span>
            </div>
            <p className="text-[#808e9b] text-sm leading-relaxed max-w-xs mb-4">
              Fun finds, giftable surprises & things worth unboxing.
            </p>
            <div className="flex gap-3">
              {[Facebook, Instagram, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center hover:bg-emerald hover:-translate-y-0.5 transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-[15px] font-semibold tracking-wide uppercase mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-[#808e9b] text-sm hover:text-emerald transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/policies/privacy" className="text-[#808e9b] text-sm hover:text-emerald transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/policies/terms" className="text-[#808e9b] text-sm hover:text-emerald transition-colors">
                  Terms &amp; Conditions
                </a>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white text-[15px] font-semibold tracking-wide uppercase mb-4">Categories</h4>
            <ul className="space-y-2.5">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <a href={`/shop?category=${cat.id}`} className="text-[#808e9b] text-sm hover:text-emerald transition-colors">
                    {cat.name}
                  </a>
                </li>
              ))}
              <li>
                <a href="/shop" className="text-[#808e9b] text-sm hover:text-emerald transition-colors">
                  {categories.length > 0 ? "View All Products" : "Shop All"}
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white text-[15px] font-semibold tracking-wide uppercase mb-4">Newsletter</h4>
            <p className="text-[#808e9b] text-sm mb-3">Subscribe to receive updates, access to exclusive deals, and more.</p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex gap-2"
            >
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Email address"
                className="w-full rounded-full border border-[#485460] bg-[#2c3a47] text-white text-sm px-3.5 py-2.5 placeholder:text-[#808e9b] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="shrink-0 rounded-full bg-emerald text-white px-4 py-2.5 hover:bg-emerald-deep transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <ul className="mt-5 space-y-2 text-sm text-[#808e9b]">
              <li>
                <a href={`mailto:${SITE.email}`} className="hover:text-emerald transition-colors break-all">{SITE.email}</a>
              </li>
              <li>
                <a href={`tel:${SITE.phoneHref}`} className="hover:text-emerald transition-colors">{SITE.phone}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#808e9b]">
          <p>&copy; {new Date().getFullYear()} Unbox Society. All rights reserved.</p>
          <div className="flex items-center gap-3 text-lg">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[11px]">100% Secure Payments</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
