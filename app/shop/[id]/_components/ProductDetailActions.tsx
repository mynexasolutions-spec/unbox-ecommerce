'use client'

import React, { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { useRouter } from 'next/navigation'
import { SITE } from '@/lib/data'
import { ShoppingBag, CreditCard, Plus, Minus, MessageSquare, ShieldCheck, Truck, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export type ProductVariant = {
  id: string
  variant_name: string
  price: number
  original_price: number | null
  stock_quantity: number
}

type ProductItem = {
  id: string
  name: string
  image_url: string
  category_name?: string
  variants: ProductVariant[]
  fallback_price?: number | null
  fallback_old_price?: number | null
  show_bundle_checkout?: boolean
  bundle_buy2_text?: string | null
  bundle_buy1_text?: string | null
  bundle_buy1_discount?: number | null
  gift_wrap_price?: number | null
  gift_wrap_enabled?: boolean
  stock_alert_text?: string | null
}

export default function ProductDetailActions({ product, selectedColor = null }: { product: ProductItem, selectedColor?: string | null }) {
  const { addToCart, updateQuantity, cart } = useCart()
  const { showToast } = useToast()
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants.length > 0 ? product.variants[0] : null
  )
  const [giftWrap, setGiftWrap] = useState(false)
  const [whatsappNumber, setWhatsappNumber] = useState("918796459447")
  const [displayPhone, setDisplayPhone] = useState("+91 87964 59447")

  React.useEffect(() => {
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
      .catch(() => {});
  }, []);

  const handleCheckoutBundle = (qty = quantity, type: "single" | "bundle2" | "bundle1" = "single") => {
    let itemPrice = currentPrice;
    let nameSuffix = "";
    const buy1DiscountPct = product.bundle_buy1_discount != null ? Number(product.bundle_buy1_discount) : 20;
    const wrapFee = product.gift_wrap_price != null ? Number(product.gift_wrap_price) : 100;
    
    if (type === "bundle2") {
      qty = 2;
      nameSuffix = " (Buy 2 - Get Free Surprise Gift Bundle)";
    } else if (type === "bundle1") {
      qty = 1;
      itemPrice = currentPrice * (1 - buy1DiscountPct / 100);
      nameSuffix = ` (Buy 1 - ${buy1DiscountPct}% Flat Off)`;
    }

    const cartItem = {
      id: product.id,
      name: product.name + nameSuffix,
      price: itemPrice,
      originalPrice: type === "bundle1" ? currentPrice : undefined,
      image_url: product.image_url,
      category_name: product.category_name || "Catalog",
      variant_id: `${selectedVariant?.id || 'default'}-${selectedColor || 'default'}`,
      variant_name: `${getDisplayName(selectedVariant?.variant_name || '')}${selectedColor ? ` (${selectedColor})` : ''}`,
      isBundle: type === "bundle1" || type === "bundle2",
      giftWrap,
      giftWrapFee: giftWrap ? wrapFee : 0,
    };

    for (let i = 0; i < qty; i++) {
      addToCart(cartItem, { openDrawer: false });
    }

    router.push("/checkout");
  };

  // Filter variants based on selectedColor if they are named like "Color - Size" or "Color Size"
  const filteredVariants = React.useMemo(() => {
    if (!selectedColor) return product.variants

    const colorLower = selectedColor.toLowerCase().trim()
    const matching = product.variants.filter(v => 
      v.variant_name.toLowerCase().includes(colorLower)
    )

    if (matching.length > 0) return matching
    return product.variants
  }, [product.variants, selectedColor])

  // Automatically update selected variant when the filtered variants change (e.g., when switching colors)
  React.useEffect(() => {
    if (filteredVariants.length > 0) {
      // If current selected variant is not in the filtered list, switch to the first matching one
      if (!selectedVariant || !filteredVariants.some(v => v.id === selectedVariant.id)) {
        const firstInStock = filteredVariants.find(v => v.stock_quantity > 0)
        setSelectedVariant(firstInStock || filteredVariants[0])
      }
    } else {
      setSelectedVariant(null)
    }
  }, [filteredVariants])

  // Check if currently selected variant (or product) is out of stock
  const isOutOfStock = selectedVariant
    ? selectedVariant.stock_quantity <= 0
    : product.variants.length === 0
      ? false  // no variants means stock is handled at product level (assume in stock)
      : product.variants.every(v => v.stock_quantity <= 0)

  // Get clean display name for the variant button (e.g., "Black - M" -> "M")
  const getDisplayName = (variantName: string) => {
    if (!selectedColor) return variantName
    const colorLower = selectedColor.toLowerCase().trim()
    if (variantName.toLowerCase().includes(colorLower)) {
      const regex = new RegExp(colorLower + '\\s*[-/|:\\s]*\\s*', 'i')
      const clean = variantName.replace(regex, '').trim()
      return clean || variantName
    }
    return variantName
  }

  // Use the selected variant price, or fall back to the product's base price
  // (products without any variants configured would otherwise show ₹0)
  const currentPrice = selectedVariant ? selectedVariant.price : (product.fallback_price ?? 0)
  const currentOldPrice = selectedVariant ? selectedVariant.original_price : (product.fallback_old_price ?? null)

  // Find if this exact item+variant+color is already in cart
  const cartItemId = `${product.id}-${selectedVariant?.id || 'default'}-${selectedColor || 'default'}`
  const cartItem = cart.find(item => item.cartItemId === cartItemId)
  const currentQty = cartItem ? cartItem.quantity : 0

  const handleAdd = (openDrawer: boolean = true) => {
    if (product.variants.length > 0 && !selectedVariant) {
      showToast("Please select a size/variant first.", "error")
      return
    }

    if (selectedVariant && selectedVariant.stock_quantity < quantity) {
      showToast("Not enough stock available for this variant.", "error")
      return
    }

    const wrapFee = product.gift_wrap_price != null ? Number(product.gift_wrap_price) : 100

    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: product.id,
        name: product.name,
        price: currentPrice,
        image_url: product.image_url,
        category_name: product.category_name,
        variant_id: `${selectedVariant?.id || 'default'}-${selectedColor || 'default'}`,
        variant_name: `${getDisplayName(selectedVariant?.variant_name || '')}${selectedColor ? ` (${selectedColor})` : ''}`,
        giftWrap,
        giftWrapFee: giftWrap ? wrapFee : 0,
      }, { openDrawer })
    }
    if (openDrawer) {
      showToast(`${quantity} × ${product.name} added to cart successfully!`, "success")
    }
  }

  const handleBuyNow = () => {
    handleAdd(false)
    router.push('/checkout')
  }

  if (product.show_bundle_checkout) {
    const buy1DiscountPct = product.bundle_buy1_discount != null ? Number(product.bundle_buy1_discount) : 20;
    const wrapFee = product.gift_wrap_price != null ? Number(product.gift_wrap_price) : 100;

    return (
      <div className="space-y-5">
        
        {/* Dynamic Price Display */}
        <div className="flex items-baseline gap-3 flex-wrap">
          {currentOldPrice && (
            <span className="text-ink/35 text-base md:text-lg line-through font-semibold">
              ₹{currentOldPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          )}
          <span className="text-2xl md:text-3xl font-black text-orange-500 tracking-tight">
            ₹{currentPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          {currentOldPrice && currentOldPrice > currentPrice && (
            <span className="bg-gradient-to-r from-orange-500 to-orange-400 text-white text-[9.5px] font-black tracking-widest uppercase px-2.5 py-1 rounded shadow-sm shadow-orange-500/20 ml-2">
              SAVE ₹{(currentOldPrice - currentPrice).toLocaleString("en-IN", { minimumFractionDigits: 0 })}
            </span>
          )}
        </div>

        {/* Variant Selector */}
        {filteredVariants.length > 0 && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[11px] uppercase tracking-wider font-bold text-ink/50">Select Size / Variant</span>
              {selectedVariant && (
                <span className="text-[11px] font-bold text-orange-500">{selectedVariant.stock_quantity > 0 ? "In Stock" : "Out of Stock"}</span>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2.5">
              {filteredVariants.map(variant => (
                <button
                  key={variant.id}
                  onClick={() => setSelectedVariant(variant)}
                  disabled={variant.stock_quantity <= 0}
                  className={`relative min-w-[3.5rem] h-11 px-4 rounded-xl text-[14px] font-bold flex items-center justify-center transition-all duration-300 border-2 overflow-hidden ${
                    selectedVariant?.id === variant.id
                      ? "border-orange-500 text-orange-500 bg-orange-50/5 shadow-xs scale-[1.02]"
                      : "border-cream-line text-ink/75 hover:border-orange-500/40 hover:bg-orange-50/5 hover:text-orange-500"
                  } ${variant.stock_quantity <= 0 ? "opacity-40 cursor-not-allowed bg-stone-50 text-ink/40 border-cream-line line-through" : ""}`}
                >
                  {getDisplayName(variant.variant_name)}
                  {selectedVariant?.id === variant.id && (
                    <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-orange-500 rounded-bl-lg" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status & Urgency / Out of Stock */}
        {isOutOfStock ? (
          <div className="mt-3 flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <span className="text-red-500 text-lg">🚫</span>
            <div>
              <p className="text-sm font-extrabold text-red-600">Out of Stock</p>
              <p className="text-[11px] text-red-400 mt-0.5">This item is currently unavailable. Please check back later.</p>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-2.5 text-[11.5px] font-extrabold text-ink/80 bg-gradient-to-r from-orange-500/5 to-transparent border-l-4 border-orange-500 px-3.5 py-2.5 rounded-r-xl shadow-xs">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-orange-500"></span>
            </span>
            <span>{product.stock_alert_text || "Fast Selling! Only a few left in stock."}</span>
          </div>
        )}

        {/* Direct Bundle CTAs */}
        {(product.bundle_buy2_text || product.bundle_buy1_text) && (
          <div className="mt-3.5 flex flex-col md:flex-row items-stretch gap-2.5">
            {product.bundle_buy2_text && (
              <button
                onClick={() => handleCheckoutBundle(2, "bundle2")}
                disabled={selectedVariant ? selectedVariant.stock_quantity <= 0 : false}
                className="group relative overflow-hidden text-center rounded-xl bg-orange-500 text-white font-extrabold py-3 px-3 hover:bg-orange-600 transition-all duration-300 hover:shadow-[0_8px_20px_rgba(255,94,132,0.25)] hover:-translate-y-0.5 active:translate-y-0 transform text-[11px] md:text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed w-full md:flex-1 md:whitespace-nowrap"
              >
                {product.bundle_buy2_text}
              </button>
            )}
            {product.bundle_buy1_text && (
              <button
                onClick={() => handleCheckoutBundle(1, "bundle1")}
                disabled={selectedVariant ? selectedVariant.stock_quantity <= 0 : false}
                className="text-center rounded-xl border-2 border-orange-500 bg-white hover:bg-orange-50/15 text-orange-500 text-[11px] md:text-xs font-extrabold py-2.5 px-3 hover:border-orange-600 hover:scale-[1.005] hover:shadow-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed w-full md:flex-1 md:whitespace-nowrap"
              >
                {product.bundle_buy1_text}
              </button>
            )}
          </div>
        )}

        {/* Gift wrap custom card */}
        {product.gift_wrap_enabled !== false && (
          <label className="mt-3.5 flex items-center justify-between bg-white border border-dashed border-orange-500/35 hover:border-orange-500/80 rounded-xl p-2.5 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={giftWrap}
                onChange={(e) => setGiftWrap(e.target.checked)}
                className="rounded border-orange-500/30 text-orange-500 focus:ring-orange-500 bg-white h-4 w-4 cursor-pointer"
              />
              <span className="text-[12px] font-extrabold text-ink/90 flex items-center gap-1.5">
                🎁 Make it a Gift Wrap (+ ₹{wrapFee})
              </span>
            </div>
            <span className="border border-dashed border-orange-500 text-orange-500 text-[9.5px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-orange-50/50 flex items-center gap-1 shadow-sm shrink-0">
              Special Touch 💝
            </span>
          </label>
        )}

        {/* Quantity Selector + Buy Now CTA */}
        <div className="mt-4 flex flex-col gap-1.5">
          <span className="text-[10px] font-black text-ink/45 uppercase tracking-wider">
            Quantity ({currentQty} in cart)
          </span>
          <div className="flex gap-3 items-center">
            <div className="flex items-center border border-orange-200/80 rounded-xl bg-stone-50/50 h-[46px] px-2 shrink-0 shadow-sm">
              <button 
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="p-1.5 text-ink/50 hover:text-orange-500 transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center font-display font-black text-ink text-xs">
                {quantity}
              </span>
              <button 
                onClick={() => setQuantity(q => q + 1)}
                className="p-1.5 text-ink/50 hover:text-orange-500 transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <button
              onClick={() => handleCheckoutBundle(quantity, "single")}
              disabled={selectedVariant ? selectedVariant.stock_quantity <= 0 : false}
              className="group relative overflow-hidden flex-1 h-[46px] rounded-xl bg-orange-500 text-white text-[13px] font-extrabold hover:bg-orange-600 hover:shadow-[0_8px_20px_rgba(255,94,132,0.25)] hover:-translate-y-0.5 active:translate-y-0 transform transition-all duration-300 flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              BUY NOW
            </button>
          </div>
        </div>

        {/* Live WhatsApp note */}
        <a 
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi! I'd like to enquire about " + product.name + ".")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 text-center text-[10px] font-bold text-orange-500 hover:text-orange-600 transition-colors tracking-wide leading-relaxed uppercase flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-orange-500 shrink-0 animate-pulse" /> WHATSAPP US ON {displayPhone} FOR ANY QUERY. WE HAPPY TO HELP YOU 💖
        </a>

        {/* Trust Mini Cards */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-orange-100 pt-4 text-center">
          {[
            { icon: ShieldCheck, title: "Top Quality", desc: "Premium Grade" },
            { icon: Truck, title: "Fast Shipping", desc: "Express Dispatch" },
            { icon: Lock, title: "COD Available", desc: "Pay on Delivery" }
          ].map((item, idx) => (
            <div key={idx} className="bg-orange-50/15 border border-orange-200/40 rounded-xl p-2 flex flex-col items-center text-center transition-all duration-300 hover:border-orange-500/40">
              <item.icon className="w-4 h-4 text-orange-500 mb-1" />
              <span className="text-[9px] font-extrabold text-ink uppercase tracking-wider">{item.title}</span>
              <span className="text-[8px] text-ink/40 mt-0.5">{item.desc}</span>
            </div>
          ))}
        </div>

        {/* Footer security tag */}
        <p className="mt-3.5 text-center text-[8.5px] font-bold text-ink/35 tracking-wider uppercase">
          All payment modes available  |  100% Secured Checkout
        </p>

      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Dynamic Price Display */}
      <div className="flex items-center justify-between pt-3 border-t border-cream-line/50">
        <div className="flex items-baseline gap-3">
          <span className="font-display font-extrabold text-3xl text-gold">
            ₹{currentPrice.toLocaleString('en-IN')}
          </span>
          {currentOldPrice && (
            <span className="text-ink/40 text-lg line-through">
              ₹{currentOldPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>
      </div>

      {/* Variant Selector */}
      {filteredVariants.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[13px] uppercase tracking-wider font-bold text-ink/60">Select Size / Variant</span>
            {selectedVariant && (
              <span className="text-xs font-semibold text-gold">{selectedVariant.stock_quantity > 0 ? "In Stock" : "Out of Stock"}</span>
            )}
          </div>
          
          <div className="flex flex-wrap gap-3">
            {filteredVariants.map(variant => (
              <button
                key={variant.id}
                onClick={() => setSelectedVariant(variant)}
                disabled={variant.stock_quantity <= 0}
                className={`relative min-w-[3.5rem] h-12 px-4 rounded-xl text-[15px] font-bold flex items-center justify-center transition-all duration-300 border-2 overflow-hidden ${
                  selectedVariant?.id === variant.id
                    ? "border-gold text-gold bg-gold/5 shadow-sm scale-[1.02]"
                    : "border-cream-line text-ink/70 hover:border-gold/40 hover:bg-gold/5 hover:text-gold"
                } ${variant.stock_quantity <= 0 ? "opacity-40 cursor-not-allowed bg-cream-deep text-ink/40 border-cream-line line-through" : ""}`}
              >
                {getDisplayName(variant.variant_name)}
                {selectedVariant?.id === variant.id && (
                  <div className="absolute top-0 right-0 w-3 h-3 bg-gold rounded-bl-xl" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-4 pt-4 border-t border-cream-line/50">
        {/* Out of Stock Banner */}
        {isOutOfStock && (
          <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <span className="text-red-500 text-lg">🚫</span>
            <div>
              <p className="text-sm font-extrabold text-red-600">Out of Stock</p>
              <p className="text-[11px] text-red-400 mt-0.5">This item is currently unavailable. Please check back later.</p>
            </div>
          </div>
        )}
        {/* Info text if in cart */}
        {currentQty > 0 && (
          <div className="flex">
            <span className="text-xs font-semibold text-gold bg-gold/5 border border-gold/10 px-3 py-1.5 rounded-full">
              {currentQty} currently in your cart
            </span>
          </div>
        )}

        {/* Quantity control */}
        <div className="flex items-center gap-4">
          <span className="text-[13px] uppercase tracking-wider font-bold text-ink/65">Quantity</span>
          <div className="flex items-center border border-cream-line bg-cream-deep rounded-full p-1 shadow-sm">
            <button
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="p-1.5 hover:text-gold text-ink/60 transition-colors rounded-full hover:bg-cream-line"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 font-semibold text-ink text-sm">{quantity}</span>
            <button
              onClick={() => setQuantity(q => q + 1)}
              className="p-1.5 hover:text-gold text-ink/60 transition-colors rounded-full hover:bg-cream-line"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Gift wrap custom card */}
        {product.gift_wrap_enabled !== false && (
          <label className="flex items-center justify-between bg-white border border-dashed border-gold/40 hover:border-gold/80 rounded-xl p-2.5 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={giftWrap}
                onChange={(e) => setGiftWrap(e.target.checked)}
                className="rounded border-gold/30 text-gold focus:ring-gold bg-white h-4 w-4 cursor-pointer"
              />
              <span className="text-[12px] font-extrabold text-ink/90 flex items-center gap-1.5">
                🎁 Make it a Gift Wrap (+ ₹{product.gift_wrap_price != null ? product.gift_wrap_price : 100})
              </span>
            </div>
            <span className="border border-dashed border-gold text-gold text-[9.5px] font-black px-2 py-0.5 rounded uppercase tracking-wider bg-gold/5 flex items-center gap-1 shadow-sm shrink-0">
              Special Touch 💝
            </span>
          </label>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3">
          <button
            onClick={() => handleAdd()}
            disabled={(product.variants.length > 0 && !selectedVariant) || (selectedVariant ? selectedVariant.stock_quantity <= 0 : false)}
            className="w-full py-3.5 px-4 border-2 border-gold/30 hover:border-gold text-gold font-body font-bold rounded-full hover:bg-gold/10 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-4.5 h-4.5" /> Add to Cart
          </button>

          <button
            onClick={handleBuyNow}
            disabled={(product.variants.length > 0 && !selectedVariant) || (selectedVariant ? selectedVariant.stock_quantity <= 0 : false)}
            className="group/buy relative w-full overflow-hidden py-3.5 px-4 bg-gold hover:bg-gold-light text-cream-deep font-body font-bold rounded-full shadow-[0_4px_18px_rgba(212,175,55,0.3)] hover:shadow-[0_6px_22px_rgba(212,175,55,0.45)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-[120%] skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-[800ms] ease-out group-hover/buy:translate-x-[120%]" />
            <CreditCard className="w-4.5 h-4.5" /> Buy Now
          </button>
        </div>
      </div>
    </div>
  )
}
