"use client"

import React, { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { validateCoupon } from '@/actions/admin/coupons'
import { createShiprocketCheckoutToken } from '@/actions/shiprocket-checkout'
import { Tag, ShoppingBag, Loader2, Plus, Minus, X, Zap } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import Script from 'next/script'

// Shiprocket Custom Checkout — hosted checkout launched via HeadlessCheckout.addToCart.
// Per Shiprocket's own integration guidance, our site should hand off straight to their
// checkout (which collects address + payment itself) rather than collecting shipping
// details on our side first — that used to mean customers filled the same address twice.
declare global {
  interface Window {
    HeadlessCheckout?: {
      addToCart: (
        event: Event,
        token: string,
        options: { fallbackUrl: string; isInitiatedFromApp?: boolean }
      ) => void
    }
  }
}

// Shiprocket's checkout script reads this hidden input to know which storefront
// domain the checkout was launched from — required per their integration guide.
const SELLER_DOMAIN = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.unboxsociety.in').hostname
  } catch {
    return 'www.unboxsociety.in'
  }
})()

type ShippingSettings = {
  flat_rate: number
  free_threshold: number
}

export default function CheckoutForm({
  shipping,
  hasCoupons = false,
  isLoggedIn,
}: {
  shipping: ShippingSettings
  hasCoupons?: boolean
  isLoggedIn: boolean
}) {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useCart()
  const { showToast } = useToast()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const submitEventRef = useRef<Event | null>(null)

  // Cart is loaded from localStorage on the client only, so it's always empty during
  // SSR — checking `cart.length` before mount would make the "Buy Now" button's
  // disabled state mismatch between server and client hydration.
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  // Shiprocket's hosted checkout stylesheet — loaded once, alongside the shopify.js
  // <Script> tag already rendered further down.
  useEffect(() => {
    const href = 'https://checkout-ui.shiprocket.com/assets/styles/shopify.css'
    if (document.head.querySelector(`link[href="${href}"]`)) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    document.head.appendChild(link)
  }, [])

  // Coupon State
  const [couponCode, setCouponCode] = useState('')
  const [activeCoupon, setActiveCoupon] = useState<any>(null)
  const [couponError, setCouponError] = useState('')
  const [couponSuccess, setCouponSuccess] = useState('')

  // Calculate checkout details
  const subtotal = cartTotal
  const giftWrapTotal = cart.reduce((sum, item) => sum + (item.giftWrap ? (item.giftWrapFee ?? 0) * item.quantity : 0), 0)
  const shippingFee = subtotal >= (shipping.free_threshold ?? 1999) ? 0 : (shipping.flat_rate ?? 99)

  let discount = 0
  if (activeCoupon) {
    if (activeCoupon.type === 'percentage') {
      discount = Math.round((subtotal * activeCoupon.value) / 100)
    } else {
      discount = activeCoupon.value
    }
  }

  const grandTotal = Math.max(0, subtotal + giftWrapTotal + shippingFee - discount)

  // Handle Coupon Apply
  const handleApplyCoupon = async () => {
    setCouponError('')
    setCouponSuccess('')

    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code.')
      return
    }

    const res = await validateCoupon(couponCode, subtotal)
    if (!res.success) {
      setCouponError(res.error || 'Invalid coupon code')
      setActiveCoupon(null)
    } else {
      setActiveCoupon(res.coupon)
      setCouponSuccess(`Coupon Applied! Discount: ${res.coupon.type === 'percentage' ? `${res.coupon.value}%` : `₹${res.coupon.value}`}`)
    }
  }

  const handleBuyNow = (e: React.FormEvent) => {
    e.preventDefault()
    submitEventRef.current = e.nativeEvent

    if (cart.length === 0) {
      showToast('Your cart is empty', 'error')
      return
    }
    if (!isLoggedIn) {
      router.push('/login?redirect=/checkout')
      return
    }
    if (!window.HeadlessCheckout) {
      showToast('Checkout is still loading, please try again in a moment.', 'error')
      return
    }

    startTransition(async () => {
      const items = cart.map((item) => ({
        variantId: item.variant_id || item.cartItemId,
        productId: item.id,
        quantity: item.quantity,
        price: item.price + (item.giftWrap ? item.giftWrapFee ?? 0 : 0),
        name: item.name,
        imageUrl: item.image_url,
      }))

      const redirectUrl = `${window.location.origin}/order-confirmation`
      const coupon = activeCoupon ? { code: activeCoupon.code, amount: discount } : null

      const res = await createShiprocketCheckoutToken(items, redirectUrl, coupon)

      if (!res.success || !res.token) {
        showToast(res.error || 'Failed to start checkout. Please try again.', 'error')
        return
      }

      window.HeadlessCheckout!.addToCart(submitEventRef.current || new Event('submit'), res.token, {
        fallbackUrl: `${window.location.origin}/checkout`,
        isInitiatedFromApp: false,
      })
    })
  }

  return (
    <form onSubmit={handleBuyNow} className="max-w-xl mx-auto space-y-6">
      <input type="hidden" id="sellerDomain" value={SELLER_DOMAIN} />
      <Script src="https://checkout-ui.shiprocket.com/assets/js/channels/shopify.js" strategy="lazyOnload" />

      {/* Order Summary */}
      <div className="bg-cream-deep rounded-3xl p-6 border border-cream-line shadow-card space-y-6">
        <h2 className="text-lg font-bold text-ink uppercase tracking-wider flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-gold" /> Order Summary
        </h2>

        <div className="divide-y divide-cream-line max-h-96 overflow-y-auto pr-1">
          {!mounted || cart.length === 0 ? (
            <p className="text-sm text-ink/50 py-4">Your cart is empty.</p>
          ) : (
            cart.map((item) => (
              <div key={item.cartItemId} className="flex gap-4 py-4 items-start">
                <Link
                  href={`/shop/${item.id}`}
                  className="relative w-20 h-24 rounded-xl overflow-hidden shrink-0 border border-cream-line/50 hover:opacity-90 transition-opacity"
                >
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/shop/${item.id}`} className="hover:text-emerald transition-colors">
                      <h4 className="font-semibold text-ink text-sm leading-snug line-clamp-2">{item.name}</h4>
                    </Link>
                    <span className="font-semibold text-emerald text-base shrink-0">
                      ₹{((item.price + (item.giftWrap ? (item.giftWrapFee ?? 0) : 0)) * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-ink/40 flex items-center gap-1.5 flex-wrap">
                    {item.variant_name ? `${item.variant_name} • ` : ''}
                    {item.originalPrice && item.originalPrice > item.price ? (
                      <>
                        <span className="line-through text-ink/30">₹{item.originalPrice.toLocaleString('en-IN')}</span>
                        <span className="font-semibold text-emerald">₹{item.price.toLocaleString('en-IN')} each</span>
                        <span className="text-[10px] font-bold text-orange-500">
                          ({Math.round((1 - item.price / item.originalPrice) * 100)}% OFF)
                        </span>
                      </>
                    ) : (
                      <>₹{item.price} each</>
                    )}
                  </p>
                  {item.giftWrap && (
                    <p className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-1 rounded-full">
                      🎁 Gift Wrapped (+₹{item.giftWrapFee?.toLocaleString('en-IN')})
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    {item.isBundle ? (
                      <span className="px-3 py-1 text-[11px] font-bold text-emerald bg-emerald/10 border border-emerald/20 rounded-full">
                        Bundle Qty: {item.quantity}
                      </span>
                    ) : (
                      <div className="flex items-center border border-cream-line rounded-full p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                          className="p-1 text-ink/60 hover:text-emerald rounded-full hover:bg-cream transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-semibold text-ink">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          className="p-1 text-ink/60 hover:text-emerald rounded-full hover:bg-cream transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-ink/30 hover:text-red-500 transition-colors"
                      aria-label="Remove item"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pricing calculations */}
        <div className="border-t border-cream-line pt-4 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-ink/60">Subtotal</span>
            <span className="font-bold text-ink">₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          {giftWrapTotal > 0 && (
            <div className="flex justify-between text-xs">
              <span className="text-ink/60">🎁 Gift Wrap Fee</span>
              <span className="font-bold text-ink">₹{giftWrapTotal.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-xs">
            <span className="text-ink/60">Shipping</span>
            <span className="font-bold text-ink">
              {shippingFee === 0 ? <span className="text-emerald font-semibold uppercase">Free</span> : `₹${shippingFee}`}
            </span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-xs text-emerald">
              <span>Discount ({activeCoupon?.code})</span>
              <span className="font-bold">-₹{discount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-sm border-t border-cream-line pt-3">
            <span className="font-bold text-ink">Grand Total</span>
            <span className="font-display font-bold text-lg text-emerald">₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending || (mounted && cart.length === 0)}
          className="w-full py-4 px-6 bg-emerald text-cream font-body font-bold rounded-full shadow-card hover:bg-emerald-deep transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <ShoppingBag className="w-5 h-5" />
              Buy Now • ₹{grandTotal.toLocaleString('en-IN')}
            </>
          )}
        </button>
        <p className="text-center text-xs text-ink/40">
          {isLoggedIn
            ? "You'll enter your delivery address and choose a payment method on the next screen."
            : "You'll need to log in first — your cart will be waiting when you get back."}
        </p>
      </div>

      {/* Coupons Form */}
      {hasCoupons && (
        <div className="bg-cream-deep rounded-3xl p-6 border border-cream-line shadow-card space-y-4">
          <h3 className="text-sm font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
            <Tag className="w-4 h-4 text-gold" /> Have a Coupon?
          </h3>

          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleApplyCoupon()
                }
              }}
              placeholder="Enter coupon code"
              className="flex-1 px-3.5 py-2 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-xs uppercase"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-4 py-2 bg-emerald hover:bg-emerald-deep text-cream text-xs font-bold rounded-xl transition-all"
            >
              Apply
            </button>
          </div>

          {couponError && <p className="text-xs text-red-500">{couponError}</p>}
          {couponSuccess && <p className="text-xs text-emerald font-semibold">{couponSuccess}</p>}
        </div>
      )}
    </form>
  )
}
