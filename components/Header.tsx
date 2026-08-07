"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { navLinks, SITE } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/context/CartContext";
import CartDrawer from "./CartDrawer";
import dbData from "@/lib/db.json";
import { Search, User, ShoppingBag, LayoutGrid } from "lucide-react";
import { useRouter } from "next/navigation";
import { getShippingSettings } from "@/actions/admin/shipping";
import { getAnnouncement } from "@/actions/admin/announcements";
import AnnouncementAdPopup from "./AnnouncementAdPopup";

const DEFAULT_ANNOUNCEMENT =
  "🎁 BUY 2 GET 1 FREE  |  EXTRA ₹150 OFF ON PREPAID ORDERS  |  FREE SHIPPING ABOVE ₹999";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [mobileCollectionOpen, setMobileCollectionOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { cartCount } = useCart();
  const [user, setUser] = useState<any>(null);
  const isAdmin = user && (user.email === 'admin@unboxingsociety.com' || user.user_metadata?.role === 'admin');
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const router = useRouter();
  const [shipping, setShipping] = useState<any>(null);
  const [announcement, setAnnouncement] = useState<string>(DEFAULT_ANNOUNCEMENT);
  const [showBar, setShowBar] = useState(true);
  const [ad, setAd] = useState<{
    enabled: boolean;
    imageUrlDesktop: string | null;
    imageUrlMobile: string | null;
    linkUrl: string | null;
  }>({ enabled: false, imageUrlDesktop: null, imageUrlMobile: null, linkUrl: null });

  useEffect(() => {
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
        setAd({
          enabled: !!data?.image_enabled,
          imageUrlDesktop: data?.image_url_desktop || null,
          imageUrlMobile: data?.image_url_mobile || null,
          linkUrl: data?.image_link_url || null,
        });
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
        setUser({ id: 'mock-admin-id', email: 'admin@unboxingsociety.com', user_metadata: { role: 'admin' } })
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
      {/* Top Announcement Bar */}
      {showBar && (
        <div className="bg-gradient-to-r from-[#ff758c] to-[#ff7eb3] text-white text-center py-2 px-4 text-[11px] md:text-[13px] font-bold tracking-wide">
          {announcement}
        </div>
      )}

      {/* Popup image ad, shown once per session when enabled */}
      <AnnouncementAdPopup
        enabled={ad.enabled}
        imageUrlDesktop={ad.imageUrlDesktop}
        imageUrlMobile={ad.imageUrlMobile}
        linkUrl={ad.linkUrl}
      />

      <header className="sticky top-0 inset-x-0 z-[99999] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="max-w-wrap mx-auto px-5 md:px-8 flex items-center justify-between h-[68px] md:h-[76px]">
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

          <a href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/logo-dark.webp"
              alt="Unboxing Society logo"
              width={48}
              height={48}
              className="h-10 w-10 md:h-12 md:w-12 object-contain"
              priority
            />
            <span className="font-display font-bold text-xl md:text-2xl tracking-tight">
              <span className="text-emerald">Unboxing</span>
              <span className="text-ink font-normal"> Society</span>
            </span>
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
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-[540px] bg-white border border-cream-line rounded-2xl shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 p-6 z-50">
                      <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                        <div>
                          <p className="px-1 mb-2 text-[11px] font-bold uppercase tracking-wider text-ink/40">Categories</p>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                            {dbData.categories.map((cat: any) => (
                              <a
                                key={cat.id}
                                href={`/shop?category=${cat.id}`}
                                className="block px-3 py-2 rounded-lg text-sm font-semibold text-ink/75 hover:bg-cream-deep hover:text-emerald transition-colors"
                              >
                                {cat.name}
                              </a>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="px-1 mb-2 text-[11px] font-bold uppercase tracking-wider text-ink/40">Discover</p>
                          <div className="space-y-2">
                            <a
                              href="/shop"
                              className="block p-3 rounded-xl bg-cream-deep/60 hover:bg-cream-deep transition-colors"
                            >
                              <span className="text-[10px] font-bold uppercase tracking-wider text-gold">New</span>
                              <p className="font-display font-semibold text-ink text-sm mt-0.5">New Arrivals</p>
                            </a>
                            <a
                              href="/shop?featured=true"
                              className="block p-3 rounded-xl bg-cream-deep/60 hover:bg-cream-deep transition-colors"
                            >
                              <span className="text-[10px] font-bold uppercase tracking-wider text-gold">Loved</span>
                              <p className="font-display font-semibold text-ink text-sm mt-0.5">Best Sellers</p>
                            </a>
                          </div>
                        </div>
                      </div>

                      <a
                        href="/shop"
                        className="mt-5 block text-center px-4 py-2.5 rounded-xl bg-emerald text-white text-sm font-bold hover:bg-emerald-deep transition-colors"
                      >
                        Shop All Toys
                      </a>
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
              href="/shop?featured=true"
              className="font-body text-[15px] font-semibold text-ink/80 hover:text-emerald transition-colors relative group"
            >
              Best Sellers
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

            <a href="/profile" title="My Account" className="text-ink/70 hover:text-emerald transition-colors">
              <User className="w-[22px] h-[22px]" />
            </a>

            {isAdmin && (
              <a href="/admin" title="Admin Dashboard" className="text-ink/70 hover:text-emerald transition-colors">
                <LayoutGrid className="w-[22px] h-[22px]" />
              </a>
            )}

            <button
              onClick={() => setCartOpen(true)}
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
                className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-emerald text-white font-body font-semibold text-sm tracking-wide hover:bg-emerald-deep transition-colors shadow-sm"
              >
                Logout
              </button>
            ) : (
              <a
                href="/login"
                className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-emerald text-white font-body font-semibold text-sm tracking-wide hover:bg-emerald-deep transition-colors shadow-sm"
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
              onClick={() => setCartOpen(true)}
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
                className="w-full bg-white border border-cream-line rounded-full py-2.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-emerald transition-all"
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
          className={`lg:hidden fixed inset-x-0 top-[60px] bottom-0 bg-white z-[9999] transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] overflow-y-auto ${open ? "block opacity-100 pointer-events-auto" : "hidden opacity-0 pointer-events-none"
            }`}
        >
          <nav className="flex flex-col px-6 pt-8 gap-1">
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
                          {dbData.categories.map((cat: any) => (
                            <a
                              key={cat.id}
                              href={`/shop?category=${cat.id}`}
                              onClick={() => setOpen(false)}
                              className="text-base font-semibold text-ink/75 hover:text-emerald"
                            >
                              {cat.name}
                            </a>
                          ))}
                        </div>
                        <div className="flex flex-col gap-3 pt-3 border-t border-cream-line/60">
                          <a
                            href="/shop"
                            onClick={() => setOpen(false)}
                            className="text-lg font-semibold text-ink/85 hover:text-emerald"
                          >
                            New Arrivals
                          </a>
                          <a
                            href="/shop?featured=true"
                            onClick={() => setOpen(false)}
                            className="text-lg font-bold text-emerald"
                          >
                            Best Sellers
                          </a>
                        </div>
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
                  href="/profile"
                  onClick={() => setOpen(false)}
                  className="font-display text-xl font-semibold text-gold py-3.5 border-b border-cream-line flex items-center justify-between"
                >
                  <span>Manage Profile</span>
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
                className="mt-7 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-emerald text-white font-body font-semibold text-base shadow-sm"
              >
                Logout
              </button>
            ) : (
              <a
                href="/login"
                onClick={() => setOpen(false)}
                className="mt-7 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-emerald text-white font-body font-semibold text-base shadow-sm"
              >
                Login/Register
              </a>
            )}
            <div className="mt-8 mb-8 text-sm text-ink/60 font-body">
              <p>{SITE.phone}</p>
              <p className="mt-1">{SITE.email}</p>
            </div>
          </nav>
        </div>
      </header>
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} shipping={shipping} />
    </>
  );
}
