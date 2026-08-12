"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Star, Truck, Lock, ShieldCheck, Heart, Sparkles, Minus, Plus, Gift, Check, MessageSquare, Flame } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { getFeaturedProductIcon } from "@/lib/featuredProductIcons";
import { createClient } from "@/lib/supabase/client";

interface FeatureItem {
  id: string;
  icon: string;
  label: string;
}

interface FeaturedProductProps {
  badgeText?: string | null;
  imageUrl: string;
  productName?: string | null;
  tagline?: string | null;
  price?: number | null;
  oldPrice?: number | null;
  buttonText?: string | null;
  buttonLink?: string | null;
  viewAllLink?: string | null;
  features: FeatureItem[];
  bundleBuy2Text?: string | null;
  bundleBuy1Text?: string | null;
  bundleBuy1Discount?: number | null;
  giftWrapPrice?: number | null;
  stockAlertText?: string | null;
  images?: string[] | null;
}

function Shine() {
  return (
    <span className="pointer-events-none absolute inset-0 -translate-x-[100%] group-hover:translate-x-[100%] transition-transform duration-[1000ms] ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12 z-10" />
  );
}

export default function FeaturedProduct({
  badgeText,
  imageUrl,
  productName,
  tagline,
  price,
  oldPrice,
  buttonText,
  buttonLink,
  viewAllLink,
  features,
  bundleBuy2Text,
  bundleBuy1Text,
  bundleBuy1Discount,
  giftWrapPrice,
  stockAlertText,
  images,
}: FeaturedProductProps) {
  const { cart, addToCart } = useCart();
  const router = useRouter();

  const [quantity, setQuantity] = useState(1);
  const [giftWrap, setGiftWrap] = useState(false);
  const [activeImage, setActiveImage] = useState(imageUrl);
  const [displayPhone, setDisplayPhone] = useState("+91 87964 59447");
  const [whatsappNumber, setWhatsappNumber] = useState("918796459447");

  const productImages = Array.from(new Set([imageUrl, ...(images || [])])).filter(Boolean);

  const handlePrevImage = () => {
    const currentIndex = productImages.indexOf(activeImage);
    const prevIndex = (currentIndex - 1 + productImages.length) % productImages.length;
    setActiveImage(productImages[prevIndex]);
  };

  const handleNextImage = () => {
    const currentIndex = productImages.indexOf(activeImage);
    const nextIndex = (currentIndex + 1) % productImages.length;
    setActiveImage(productImages[nextIndex]);
  };

  const finalPrice = price || 0;
  const originalPrice = oldPrice || 0;
  const discountAmount = originalPrice - finalPrice;

  // Find quantity of this product in cart
  const featuredCartItem = (cart || []).find((item) => item.id === "00000000-0000-0000-0000-000000000000");
  const quantityInCart = featuredCartItem ? featuredCartItem.quantity : 0;

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase
      .from("site_settings")
      .select("key, value")
      .eq("key", "phone")
      .single()
      .then(({ data }) => {
        if (data && data.value) {
          setDisplayPhone(data.value);
          const digits = data.value.replace(/\D/g, "");
          if (digits.length === 10) {
            setWhatsappNumber(`91${digits}`);
          } else {
            setWhatsappNumber(digits);
          }
        }
      })
      .catch(() => { });
  }, []);

  const handleCheckout = (qty = quantity, type: "single" | "bundle2" | "bundle1" = "single") => {
    let itemPrice = finalPrice;
    let nameSuffix = "";
    const buy1DiscountPct = bundleBuy1Discount != null ? Number(bundleBuy1Discount) : 20;
    const wrapFee = giftWrapPrice != null ? Number(giftWrapPrice) : 100;

    if (type === "bundle2") {
      qty = 2;
      nameSuffix = " (Buy 2 - Get Free Surprise Gift Bundle)";
    } else if (type === "bundle1") {
      qty = 1;
      itemPrice = finalPrice * (1 - buy1DiscountPct / 100);
      nameSuffix = ` (Buy 1 - ${buy1DiscountPct}% Flat Off)`;
    }

    const cartItem = {
      id: "00000000-0000-0000-0000-000000000000",
      name: (productName || "Featured Product") + nameSuffix,
      price: itemPrice + (giftWrap ? wrapFee : 0),
      image_url: activeImage,
      category_name: "Featured",
    };

    for (let i = 0; i < qty; i++) {
      addToCart(cartItem);
    }

    router.push("/checkout");
  };

  return (
    <section className="relative py-16 md:py-24 px-4 sm:px-6 md:px-[8%] border-t border-orange-100 bg-[#fffbfc] overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[-15%] w-[450px] md:w-[600px] h-[450px] md:h-[600px] rounded-full bg-orange-100/40 blur-[120px] pointer-events-none animate-pulse" />
        <div className="absolute bottom-[10%] right-[-15%] w-[450px] md:w-[600px] h-[450px] md:h-[600px] rounded-full bg-orange-100/40 blur-[120px] pointer-events-none animate-pulse" />
      </div>

      <div className="relative max-w-wrap mx-auto bg-white border border-orange-100/80 rounded-3xl p-6 md:p-10 lg:p-14 shadow-[0_24px_70px_rgba(255,94,132,0.06)] hover:shadow-[0_30px_90px_rgba(255,94,132,0.12)] transition-shadow duration-700">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Left Column: Image Showcase (Span 5 on Desktop) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="group relative aspect-square w-full rounded-2xl overflow-hidden border border-orange-200/50 shadow-md hover:border-orange-500/50 bg-white transition-all duration-500">
              <Shine />

              {/* Floating Pill Badge */}
              <span className="absolute top-4 left-4 bg-orange-500 text-white text-[9px] md:text-[10px] font-black tracking-widest uppercase px-3.5 py-1.5 rounded-full shadow-[0_4px_14px_rgba(255,94,132,0.25)] z-20">
                {badgeText || "Best Gift For Her 🎁"}
              </span>

              <Image
                src={activeImage}
                alt={productName || "Featured product showcase"}
                fill
                sizes="(max-width: 1024px) 100vw, 450px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                priority
              />
            </div>

            {/* Thumbnail selector */}
            {productImages.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-2">
                <button
                  onClick={handlePrevImage}
                  className="flex items-center justify-center w-9 h-9 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50 hover:border-orange-505 shadow-sm transition-all duration-300 shrink-0"
                >
                  &lt;
                </button>
                <div className="flex gap-2 overflow-x-auto pb-1 max-w-[240px] md:max-w-[320px] no-scrollbar">
                  {productImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`relative w-12 h-12 md:w-16 md:h-16 rounded-xl overflow-hidden border-2 transition-all duration-300 shrink-0 bg-white ${activeImage === img ? "border-orange-500 scale-105 shadow-sm" : "border-cream-line opacity-60 hover:opacity-100"}`}
                    >
                      <Image src={img} alt={`thumbnail-${idx}`} fill className="object-contain p-1" />
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleNextImage}
                  className="flex items-center justify-center w-9 h-9 rounded-full border border-orange-200 text-orange-500 hover:bg-orange-50 hover:border-orange-505 shadow-sm transition-all duration-300 shrink-0"
                >
                  &gt;
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Checkout Info (Span 7 on Desktop) */}
          <div className="lg:col-span-7 flex flex-col text-left">

            {/* Title & Review Count */}
            <h1 className="font-display font-extrabold text-3xl md:text-4xl lg:text-[2.5rem] text-ink leading-tight tracking-tight">
              {productName || "Breathing Companion"}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mt-4">
              <div className="flex gap-0.5 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.3)]" />
                ))}
              </div>
              <span className="text-ink/80 text-xs md:text-sm font-bold">
                4.9/5 based on <span className="text-orange-500 underline font-black">650+ verified Reviews</span>
              </span>

              {/* Mini reviewer avatars */}
              <div className="flex -space-x-1.5 ml-1">
                {[
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&h=64&q=80",
                  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&h=64&q=80",
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=64&h=64&q=80"
                ].map((url, idx) => (
                  <div key={idx} className="relative w-5.5 h-5.5 rounded-full border-2 border-white overflow-hidden shadow-sm">
                    <Image src={url} alt="reviewer" fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>

            {/* Proudly Crafted Label */}
            <div className="inline-flex mt-4 self-start items-center gap-1.5 bg-orange-50 border border-orange-200/40 px-3.5 py-1.5 rounded-full text-[9px] font-black tracking-widest text-orange-500 uppercase">
              🇺🇸 PROUDLY MADE IN USA
            </div>

            {/* Feature highlights grid card layout */}
            {features.length > 0 && (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-orange-100/60 py-6">
                {features.map((f) => {
                  const isLucideIcon = [
                    "moon", "battery", "hand", "gift", "sparkles", "shield", "truck", "zap", "heart", "clock", "volume", "award", "lock", "package", "wifi", "palette"
                  ].includes(f.icon?.toLowerCase());

                  return (
                    <div key={f.id} className="flex items-center gap-3.5 bg-orange-50/15 border border-orange-100/30 rounded-2xl p-3.5 hover:bg-white hover:border-orange-400/40 hover:shadow-[0_8px_25px_rgba(255,94,132,0.04)] transition-all duration-300 group/item">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100/40 text-orange-500 font-semibold group-hover/item:scale-105 transition-transform duration-300 shadow-sm">
                        {isLucideIcon ? (
                          (() => {
                            const Icon = getFeaturedProductIcon(f.icon);
                            return <Icon className="w-5 h-5 text-orange-500" />;
                          })()
                        ) : (
                          <span className="text-base leading-none">{f.icon || "✨"}</span>
                        )}
                      </span>
                      <span className="text-[13.5px] font-bold text-ink/80 leading-snug">
                        {f.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pricing Card block */}
            <div className="mt-7 flex flex-col gap-1.5 text-left">
              <div className="flex items-baseline gap-3 flex-wrap">
                {oldPrice && (
                  <span className="text-ink/35 text-lg line-through font-semibold">
                    ₹{originalPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                )}
                <span className="text-3xl md:text-4xl font-black text-orange-500 tracking-tight">
                  ₹{finalPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                {discountAmount > 0 && (
                  <span className="bg-gradient-to-r from-orange-500 to-orange-400 text-white text-[10px] md:text-[11px] font-black tracking-widest uppercase px-3.5 py-1.5 rounded-lg shadow-sm shadow-orange-500/25 ml-2">
                    SAVE ₹{discountAmount.toLocaleString("en-IN", { minimumFractionDigits: 0 })}
                  </span>
                )}
              </div>
              <div className="text-[11px] font-black text-orange-500/80 tracking-wider uppercase mt-1 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-ping" />
                SUMMER SALE IS LIVE
              </div>
            </div>

            {/* Status & Urgency */}
            <div className="mt-5 flex items-center gap-3 text-[12.5px] font-extrabold text-ink/80 bg-gradient-to-r from-orange-500/5 to-transparent border-l-4 border-orange-500 px-4 py-3.5 rounded-r-xl shadow-sm">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              <span>{stockAlertText || "Fast Selling! Only a few left in stock."}</span>
            </div>

            {/* Direct Bundle CTAs */}
            <div className="mt-6 flex flex-col gap-3.5">
              <button
                onClick={() => handleCheckout(2, "bundle2")}
                className="group relative overflow-hidden w-full text-center rounded-xl bg-orange-500 text-white font-extrabold py-4 hover:bg-orange-600 transition-all duration-300 hover:shadow-[0_12px_28px_rgba(255,94,132,0.3)] hover:-translate-y-0.5 active:translate-y-0 transform text-sm md:text-base tracking-wide flex items-center justify-center gap-2"
              >
                {bundleBuy2Text || "BUY 2 (GET FREE SURPRISE GIFT)"}
              </button>
              <button
                onClick={() => handleCheckout(1, "bundle1")}
                className="w-full text-center rounded-xl border-2 border-orange-500 bg-white hover:bg-orange-50/15 text-orange-500 text-[13.5px] md:text-sm font-extrabold py-3.5 hover:border-orange-600 hover:scale-[1.005] hover:shadow-sm transition-all duration-300"
              >
                {bundleBuy1Text || "BUY 1 ( 20% FLAT OFF )"}
              </button>
            </div>

            {/* Gift wrap custom card */}
            <label className="mt-5 flex items-center justify-between bg-white border border-dashed border-orange-500/35 hover:border-orange-500/80 rounded-xl p-3.5 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="rounded border-orange-500/30 text-orange-500 focus:ring-orange-500 bg-white h-4.5 w-4.5 cursor-pointer"
                />
                <span className="text-[13px] font-extrabold text-ink/90 flex items-center gap-2">
                  🎁 Make it a Gift Wrap (+ ₹{giftWrapPrice != null ? giftWrapPrice : 100})
                </span>
              </div>
              <span className="border border-dashed border-orange-500 text-orange-500 text-[10px] font-black px-2.5 py-1 rounded uppercase tracking-wider bg-orange-50/50 flex items-center gap-1 shadow-sm shrink-0">
                Special Touch 💝
              </span>
            </label>

            {/* Quantity Selector + Buy Now CTA */}
            <div className="mt-6 flex flex-col gap-2">
              <span className="text-[11px] font-black text-ink/45 uppercase tracking-wider">
                Quantity ({quantityInCart} in cart)
              </span>
              <div className="flex gap-3.5 items-center">
                <div className="flex items-center border border-orange-200/80 rounded-xl bg-stone-50/50 h-[52px] px-2.5 shrink-0 shadow-sm">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="p-2 text-ink/50 hover:text-orange-500 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-display font-black text-ink text-sm">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="p-2 text-ink/50 hover:text-orange-500 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => handleCheckout(quantity, "single")}
                  className="group relative overflow-hidden flex-1 h-[52px] rounded-xl bg-orange-500 text-white text-[14px] font-extrabold hover:bg-orange-600 hover:shadow-[0_12px_28px_rgba(255,94,132,0.3)] hover:-translate-y-0.5 active:translate-y-0 transform transition-all duration-300 flex items-center justify-center gap-2 shadow-md"
                >
                  BUY NOW
                </button>
              </div>
            </div>

            {/* Live WhatsApp note */}
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi! I'd like to enquire about " + (productName || "Breathing Stitch") + ".")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 text-center text-[10px] md:text-[11px] font-bold text-orange-500 hover:text-orange-600 transition-colors tracking-wide leading-relaxed uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-orange-500 shrink-0 animate-pulse" /> WHATSAPP US ON {displayPhone} FOR ANY QUERY. WE HAPPY TO HELP YOU 💖
            </a>

            {/* Trust Mini Cards */}
            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-orange-100 pt-6 text-center">
              {[
                { icon: ShieldCheck, title: "Top Quality", desc: "Premium Grade" },
                { icon: Truck, title: "Fast Shipping", desc: "Express Dispatch" },
                { icon: Lock, title: "COD Available", desc: "Pay on Delivery" }
              ].map((item, idx) => (
                <div key={idx} className="bg-orange-50/20 border border-orange-200/50 rounded-xl p-3 flex flex-col items-center text-center transition-all duration-300 hover:border-orange-500/40">
                  <item.icon className="w-4.5 h-4.5 text-orange-500 mb-1.5" />
                  <span className="text-[10px] font-extrabold text-ink uppercase tracking-wider">{item.title}</span>
                  <span className="text-[9px] text-ink/40 mt-0.5">{item.desc}</span>
                </div>
              ))}
            </div>

            {/* Footer security tag */}
            <p className="mt-4 text-center text-[9px] md:text-[10px] font-bold text-ink/35 tracking-wider uppercase">
              All payment modes available  |  100% Secured Checkout
            </p>

          </div>

        </div>

      </div>
    </section>
  );
}
