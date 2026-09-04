"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { navLinks, SITE } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/context/CartContext";
import CartDrawer from "./CartDrawer";
import dbData from "@/lib/db.json";
import { Search, User, ShoppingBag, LayoutGrid, Sparkles, ArrowRight, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { getShippingSettings } from "@/actions/admin/shipping";
import { getAnnouncement } from "@/actions/admin/announcements";


const DEFAULT_ANNOUNCEMENT =
  "✨ FREE SHIPPING ON ORDERS ABOVE ₹1,999  |  EXTRA ₹150 OFF ON PREPAID ORDERS";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [mobileCollectionOpen, setMobileCollectionOpen] = useState(false);
  const { cartCount, isCartOpen, openCart, closeCart } = useCart();
  const [user, setUser] = useState<any>(null);
  const isAdmin = user && (user.email === 'admin@unboxsociety.com' || user.user_metadata?.role === 'admin');
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>(dbData.categories);
  const [shipping, setShipping] = useState<any>(null);
  const [announcement, setAnnouncement] = useState<string>(DEFAULT_ANNOUNCEMENT);
  const [showBar, setShowBar] = useState(true);
  const [siteInfo, setSiteInfo] = useState<{ email: string; phone: string }>({
    email: SITE.email,
    phone: SITE.phone,
  });

  useEffect(() => {
    const supabase = createClient();
    if (supabase) {
      supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setCategories(data);
          }
        })
        .catch(() => {});

      supabase
        .from("site_settings")
        .select("key, value")
        .then(({ data }) => {
          if (data && data.length > 0) {
            const map: Record<string, string> = {};
            data.forEach((row: any) => (map[row.key] = row.value));
            setSiteInfo({
              email: map["email"] || SITE.email,
              phone: map["phone"] || SITE.phone,
            });
          }
        })
        .catch(() => {});
    }

    getShippingSettings()
      .then((data) => setShipping(data))
      .catch((err) => console.error("Error loading header shipping settings:", err));

    getAnnouncement()
      .then((data: any) => {
        if (data?.is_active && data?.message) {
          setAnnouncement(data.message);
          setShowBar(true);
        } else {
          setShowBar(false);
        }
      })
      .catch(() => {
        setShowBar(false);
      });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currentSearch = params.get("search");
    if (currentSearch) setSearchQuery(currentSearch);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setOpen(false);
      setShowMobileSearch(false);
    }
  };

  useEffect(() => {
    const checkUserSession = () => {
      const value = `; ${document.cookie}`
      const parts = value.split(`; gulshan-user-session=`)
      if (parts.length === 2) {
        const val = parts.pop()?.split(';').shift()
        if (val) {
          try {
            const session = JSON.parse(decodeURIComponent(val))
            setUser({ id: session.id, email: session.email, user_metadata: { role: session.role, full_name: session.full_name } })
            return
          } catch (e) {}
        }
      }

      const mockAdmin = document.cookie.includes('mock-admin-logged-in=true')
      if (mockAdmin) {
        setUser({ id: 'mock-admin-id', email: 'admin@unboxsociety.com', user_metadata: { role: 'admin' } })
        return
      }

      setUser(null)
    }

    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (data?.user) {
          setUser(data.user);
        }
      }).catch(() => { });
    }

    window.addEventListener('gulshan-login-status-change', checkUserSession)
    return () => {
      window.removeEventListener('gulshan-login-status-change', checkUserSession)
    }
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      {/* Sticky container for both announcement bar and header navigation */}
      <div className="sticky top-0 inset-x-0 z-[99999] flex flex-col">
        {/* Top Announcement Bar */}
        {showBar && (
          <div className="bg-gold text-white text-center py-2 px-4 text-[11px] md:text-[13px] font-bold tracking-wide border-b border-cream-line">
            {announcement}
          </div>
        )}

        <header className="bg-cream border-b border-cream-line shadow-[0_2px_20px_rgba(0,0,0,0.4)] px-5 md:px-[8%]">
        <div className="max-w-wrap mx-auto flex items-center justify-between h-[68px] md:h-[76px]">
          {/* Mobile hamburger */}
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => {
              setOpen((v) => !v);
              setShowMobileSearch(false);
            }}
            className="lg:hidden relative h-10 w-10 flex items-center justify-center text-ink shrink-0 rounded-full hover:bg-cream-deep transition-colors"
          >
            <span className="sr-only">Menu</span>
            {open ? (
              <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          <a href="/" className="flex items-center shrink-0">
            <Image
              src="/logo.png"
              alt="Unbox Society logo"
              width={180}
              height={56}
              className="h-12 w-auto md:h-16 md:w-auto object-contain"
              priority
              unoptimized
            />
          </a>

          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              if (link.label === "Shop") {
                return (
                  <div key={link.href} className="relative group py-2">
                    <a
                      href={link.href}
                      className="font-body text-[15px] font-semibold text-ink/80 hover:text-emerald transition-colors flex items-center gap-1"
                    >
                      Shop All
                      <svg className="w-4 h-4 text-ink/40 group-hover:text-emerald transition-transform group-hover:rotate-180 duration-200" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </a>

                    {/* Dropdown Menu */}
                    <div className="absolute top-full left-0 mt-0.5 w-[240px] origin-top-left scale-95 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-hover:scale-100 transition-all duration-300 backdrop-blur-xl bg-white/80 border border-white/90 rounded-[1.5rem] shadow-[0_20px_45px_rgba(255,94,132,0.14)] p-3.5 z-50 text-left overflow-hidden">
                      {/* Ambient background sheen inside dropdown */}
                      <span className="pointer-events-none absolute inset-0 rounded-[1.5rem] bg-gradient-to-tr from-gold/5 via-transparent to-white/15" />
                      
                      <div className="relative z-10">
                        <div className="flex items-center gap-1.5 px-3 mb-2.5">
                          <Sparkles className="w-3 h-3 text-gold animate-pulse" />
                          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">Categories</p>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {categories.map((cat: any) => (
                            <a
                              key={cat.id}
                              href={`/shop?category=${cat.id}`}
                              className="group/item relative block px-3 py-2 rounded-xl text-sm font-semibold text-ink/75 hover:bg-gold/10 hover:text-gold hover:pl-7 transition-all duration-300"
                            >
                              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-gold opacity-0 scale-50 transition-all duration-300 group-hover/item:opacity-100 group-hover/item:scale-100">
                                ♥
                              </span>
                              {cat.name}
                            </a>
                          ))}
                          <div className="my-2 h-[1px] bg-gradient-to-r from-transparent via-cream-line/80 to-transparent" />
                          <a
                            href="/shop"
                            className="group/item relative block px-3 py-2 rounded-xl text-sm font-bold text-gold hover:bg-gold/10 hover:pl-7 transition-all duration-300"
                          >
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-gold opacity-0 scale-50 transition-all duration-300 group-hover/item:opacity-100 group-hover/item:scale-100">
                              ♥
                            </span>
                            <div className="flex items-center justify-between">
                              <span>Shop All Products</span>
                              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/item:translate-x-1" />
                            </div>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              }
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-body text-[15px] font-semibold text-ink/80 hover:text-emerald transition-colors relative group"
                >
                  {link.label}
                  <span className="absolute left-0 -bottom-1.5 h-[1.5px] w-0 bg-gold group-hover:w-full transition-all duration-300" />
                </a>
              )
            })}
            <a
              href={user ? "/account" : "/login?redirect=/account"}
              className="font-body text-[15px] font-semibold text-ink/80 hover:text-emerald transition-colors relative group"
            >
              Track Order
              <span className="absolute left-0 -bottom-1.5 h-[1.5px] w-0 bg-gold group-hover:w-full transition-all duration-300" />
            </a>
          </nav>

          <div className="hidden lg:flex items-center gap-5">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search toys..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 bg-cream border border-cream-line rounded-full py-2 pl-4 pr-9 text-sm focus:outline-none focus:ring-1 focus:ring-emerald transition-all"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-emerald transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </form>

            <a href="/account" title="My Account" className="text-ink/70 hover:text-emerald transition-colors">
              <User className="w-[22px] h-[22px]" />
            </a>

            {isAdmin && (
              <a href="/admin" title="Admin Dashboard" className="text-ink/70 hover:text-emerald transition-colors">
                <LayoutGrid className="w-[22px] h-[22px]" />
              </a>
            )}

            <button
              onClick={() => openCart()}
              className="relative text-ink/70 hover:text-emerald transition-colors"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-[22px] h-[22px]" />
              <span className="absolute -top-2 -right-2 w-[18px] h-[18px] bg-[#d63031] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            {user ? (
              <button
                onClick={async () => {
                  const supabase = createClient();
                  await supabase.auth.signOut();
                  localStorage.removeItem('gulshan-customer-profile');
                  setUser(null);
                  window.location.reload();
                }}
                className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-rose-500 text-white font-body font-semibold text-sm tracking-wide hover:bg-rose-600 transition-colors shadow-sm hover:shadow-[0_4px_12px_rgba(244,63,94,0.2)]"
              >
                Logout
              </button>
            ) : (
              <a
                href="/login"
                className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-emerald text-cream font-body font-semibold text-sm tracking-wide hover:bg-emerald-deep transition-colors shadow-sm"
              >
                Login
              </a>
            )}
          </div>

          {/* Mobile search & cart */}
          <div className="lg:hidden flex items-center gap-1">
            <button
              onClick={() => {
                setShowMobileSearch((v) => !v);
                setOpen(false);
              }}
              className={`relative h-10 w-10 flex items-center justify-center rounded-full text-ink hover:text-emerald transition-all shrink-0 ${showMobileSearch ? "bg-cream-deep text-emerald" : ""}`}
              title="Search Toys"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => openCart()}
              className="relative h-10 w-10 flex items-center justify-center rounded-full text-ink hover:text-emerald transition-all shrink-0"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-[16px] h-[16px] bg-[#d63031] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Dropdown */}
        {showMobileSearch && (
          <div className="lg:hidden bg-cream-deep border-t border-cream-line px-5 py-3 shadow-md animate-fade-in">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search toys..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-cream border border-cream-line rounded-full py-2.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-emerald transition-all"
                autoFocus
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-emerald transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile menu panel */}
        <div
          className={`lg:hidden fixed inset-x-0 top-0 bottom-0 bg-cream z-[9999] transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] overflow-y-auto ${open ? "block opacity-100 pointer-events-auto" : "hidden opacity-0 pointer-events-none"
            }`}
        >

          <nav className="flex flex-col px-6 pt-4 gap-1">
            {/* Close button row */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-ink/30">Menu</span>
              <button
                onClick={() => setOpen(false)}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-cream-deep border border-cream-line text-ink/60 hover:text-rose-500 hover:border-rose-300 hover:bg-rose-50 transition-all"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSearch} className="relative mb-4">
              <input
                type="text"
                placeholder="Search toys..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-cream border border-cream-line rounded-full py-2.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-emerald transition-all"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-emerald transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </form>

            {navLinks.map((link, i) => {
              if (link.label === "Shop") {
                return (
                  <div key={link.href} className="border-b border-cream-line py-3.5">
                    <button
                      onClick={() => setMobileCollectionOpen(!mobileCollectionOpen)}
                      className="w-full flex items-center justify-between font-display text-xl font-semibold text-ink text-left"
                    >
                      <span>Shop All</span>
                      <svg className={`w-6 h-6 text-gold transition-transform duration-200 ${mobileCollectionOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {mobileCollectionOpen && (
                      <div className="pl-4 mt-3 space-y-4 animate-fade-in flex flex-col">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                          {categories.map((cat: any) => (
                            <a
                              key={cat.id}
                              href={`/shop?category=${cat.id}`}
                              onClick={() => setOpen(false)}
                              className="text-base font-semibold text-ink/75 hover:text-gold"
                            >
                              {cat.name}
                            </a>
                          ))}
                        </div>
                        <div className="my-1 border-t border-cream-line/60" />
                        <a
                          href="/shop"
                          onClick={() => setOpen(false)}
                          className="text-base font-bold text-gold flex items-center justify-between pr-4 group/mob-all"
                        >
                          <span>Shop All Products</span>
                          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/mob-all:translate-x-1" />
                        </a>
                      </div>
                    )}
                  </div>
                )
              }
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="font-display text-xl font-semibold text-ink py-3.5 border-b border-cream-line"
                  style={{ transitionDelay: `${i * 40}ms` }}
                >
                  {link.label}
                </a>
              )
            })}
            <a
              href={user ? "/account" : "/login?redirect=/account"}
              onClick={() => setOpen(false)}
              className="font-display text-xl font-semibold text-ink py-3.5 border-b border-cream-line"
            >
              Track Order
            </a>
            {user && (
              <>
                {isAdmin && (
                  <a
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="font-display text-xl font-semibold text-gold py-3.5 border-b border-cream-line flex items-center justify-between"
                  >
                    <span>Admin Dashboard</span>
                    <LayoutGrid className="w-5 h-5" />
                  </a>
                )}
                <a
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="font-display text-xl font-semibold text-gold py-3.5 border-b border-cream-line flex items-center justify-between"
                >
                  <span>My Account</span>
                  <User className="w-5 h-5" />
                </a>
              </>
            )}
            {user ? (
              <button
                onClick={async () => {
                  const supabase = createClient();
                  await supabase.auth.signOut();
                  localStorage.removeItem('gulshan-customer-profile');
                  setUser(null);
                  setOpen(false);
                  window.location.reload();
                }}
                className="mt-7 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-rose-500 text-white font-body font-semibold text-base shadow-sm hover:bg-rose-600 transition-colors"
              >
                Logout
              </button>
            ) : (
              <a
                href="/login"
                onClick={() => setOpen(false)}
                className="mt-7 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-emerald text-cream font-body font-semibold text-base shadow-sm"
              >
                Login/Register
              </a>
            )}
            <div className="mt-8 mb-8 text-sm text-ink/60 font-body">
              <p>{siteInfo.phone}</p>
              <p className="mt-1">{siteInfo.email}</p>
            </div>
          </nav>
        </div>
        </header>
      </div>



      <CartDrawer isOpen={isCartOpen} onClose={closeCart} shipping={shipping} />
    </>
  );
}
