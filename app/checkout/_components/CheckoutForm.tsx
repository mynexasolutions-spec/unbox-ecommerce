"use client"

import React, { useState, useEffect, useRef, useTransition } from 'react'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { validateCoupon } from '@/actions/admin/coupons'
import { processCheckout } from '@/actions/checkout'
import { createShiprocketCheckoutToken } from '@/actions/shiprocket-checkout'
import { sendEmailOtp, verifyEmailOtp } from '@/actions/auth'
import { Truck, Tag, CreditCard, ShoppingBag, ShieldCheck, CheckCircle2, Lock, Eye, EyeOff, Plus, Minus, X, Loader2, Zap } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import Script from 'next/script'
import { createClient } from '@/lib/supabase/client'

// Shiprocket Custom Checkout — hosted checkout launched via HeadlessCheckout.addToCart
// when "Online Payment" is selected and the form is submitted.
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
  cod_charge?: number
  online_discount?: number
  online_discount_scope?: 'all' | 'specific'
  cod_enabled?: boolean
  online_payment_enabled?: boolean
}

export default function CheckoutForm({ shipping, isLoggedIn, hasCoupons = false }: { shipping: ShippingSettings, isLoggedIn: boolean, hasCoupons?: boolean }) {
  const { cart, cartTotal, clearCart, updateQuantity, removeFromCart } = useCart()
  const { showToast } = useToast()
  const [pending, startTransition] = useTransition()
  const submitEventRef = useRef<Event | null>(null)

  // Shiprocket's hosted checkout stylesheet — loaded once, alongside the shopify.js
  // <Script> tag already rendered further down in the form.
  useEffect(() => {
    const href = 'https://checkout-ui.shiprocket.com/assets/styles/shopify.css'
    if (document.head.querySelector(`link[href="${href}"]`)) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    document.head.appendChild(link)
  }, [])

  // Shipping Address Form State
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  })

  // OTP States for Guest Checkout
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [otpPending, setOtpPending] = useState(false)
  const [resendTimer, setResendTimer] = useState(60)
  const [otpError, setOtpError] = useState('')

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (otpSent && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [otpSent, resendTimer])

  useEffect(() => {
    if (otpSent) {
      setResendTimer(60)
    }
  }, [otpSent])

  // Temporarily lower header z-index and freeze scrolling when OTP modal is open
  useEffect(() => {
    const header = document.querySelector('header')
    if (otpSent && !isLoggedIn) {
      if (header) {
        header.style.zIndex = '0'
      }
      document.body.style.overflow = 'hidden'
    } else {
      if (header) {
        header.style.zIndex = ''
      }
      document.body.style.overflow = ''
    }
    return () => {
      if (header) {
        header.style.zIndex = ''
      }
      document.body.style.overflow = ''
    }
  }, [otpSent, isLoggedIn])

  // Coupon State
  const [couponCode, setCouponCode] = useState('')
  const [activeCoupon, setActiveCoupon] = useState<any>(null)
  const [couponError, setCouponError] = useState('')
  const [couponSuccess, setCouponSuccess] = useState('')

  // Per-product prepaid discount overrides (only fetched when scope is 'specific')
  const [productDiscountOverrides, setProductDiscountOverrides] = useState<Record<string, { enabled: boolean; amount: number | null }>>({})
  const cartProductIds = cart.map((item) => item.id).sort().join(',')

  useEffect(() => {
    if (shipping.online_discount_scope !== 'specific' || !cartProductIds) {
      setProductDiscountOverrides({})
      return
    }
    const supabase = createClient()
    if (!supabase) return
    supabase
      .from('products')
      .select('id, prepaid_discount_enabled, prepaid_discount_amount')
      .in('id', cartProductIds.split(','))
      .then(({ data }) => {
        const map: Record<string, { enabled: boolean; amount: number | null }> = {}
        ;(data || []).forEach((p: any) => {
          map[p.id] = { enabled: !!p.prepaid_discount_enabled, amount: p.prepaid_discount_amount ?? null }
        })
        setProductDiscountOverrides(map)
      })
  }, [shipping.online_discount_scope, cartProductIds])

  // Payment Method — default to first available method
  const codAvailable = shipping.cod_enabled !== false
  const onlineAvailable = shipping.online_payment_enabled !== false
  const defaultMethod = onlineAvailable ? 'Online Payment' : 'Cash on Delivery'
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'Online Payment'>(defaultMethod)

  // Success Modal State
  const [placedOrder, setPlacedOrder] = useState<any>(null)

  // Prefill from localStorage on mount (Only if logged in)
  useEffect(() => {
    if (typeof window !== 'undefined' && isLoggedIn) {
      const savedData = localStorage.getItem('gulshan-customer-profile')
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData)
          setProfile({
            fullName: parsed.fullName || '',
            email: parsed.email || '',
            phone: parsed.phone || '',
            alternatePhone: parsed.alternatePhone || '',
            street: parsed.street || '',
            city: parsed.city || '',
            state: parsed.state || '',
            zipCode: parsed.zipCode || '',
          })
        } catch (e) {
          console.error(e)
        }
      }
    }
  }, [isLoggedIn])

  // Load user profile and default address from database if logged in
  useEffect(() => {
    if (isLoggedIn) {
      const supabase = createClient()
      if (supabase) {
        supabase.auth.getUser().then(async ({ data }) => {
          if (data?.user) {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', data.user.id)
              .single()
              
            const { data: addressData } = await supabase
              .from('addresses')
              .select('*')
              .eq('user_id', data.user.id)
              .order('is_default', { ascending: false })
              .limit(1)
              .maybeSingle()

            setProfile({
              fullName: profileData?.full_name || '',
              email: data.user.email || '',
              phone: addressData?.phone || profileData?.phone || '',
              alternatePhone: addressData?.alternate_phone || '',
              street: addressData?.address_line_1 || '',
              city: addressData?.city || '',
              state: addressData?.state || '',
              zipCode: addressData?.postal_code || '',
            })
          }
        }).catch((err) => console.error('Failed to load profile in checkout:', err))
      }
    }
  }, [isLoggedIn])

  // Calculate checkout details
  const subtotal = cartTotal
  const giftWrapTotal = cart.reduce((sum, item) => sum + (item.giftWrap ? (item.giftWrapFee ?? 0) * item.quantity : 0), 0)
  const shippingFee = subtotal >= (shipping.free_threshold ?? 1999) ? 0 : (shipping.flat_rate ?? 99)
  const codFee = paymentMethod === 'Cash on Delivery' ? (shipping.cod_charge ?? 50) : 0
  
  let discount = 0
  if (activeCoupon) {
    if (activeCoupon.type === 'percentage') {
      discount = Math.round((subtotal * activeCoupon.value) / 100)
    } else {
      discount = activeCoupon.value
    }
  }

  const onlineDiscountFlat = shipping.online_discount ?? 0
  const onlineDiscountScope = shipping.online_discount_scope ?? 'all'
  const onlineDiscountAmount = paymentMethod === 'Online Payment'
    ? (onlineDiscountScope === 'specific'
        ? cart.reduce((sum, item) => {
            const override = productDiscountOverrides[item.id]
            if (!override?.enabled) return sum
            const amount = override.amount ?? onlineDiscountFlat
            const lineTotal = item.price * item.quantity
            return sum + Math.min(lineTotal, amount)
          }, 0)
        : Math.min(subtotal, onlineDiscountFlat))
    : 0

  const grandTotal = Math.max(0, subtotal + giftWrapTotal + shippingFee + codFee - discount - onlineDiscountAmount)

  // Prepaid discount amount for a single cart line (used to show a per-item badge)
  const getItemPrepaidDiscount = (item: { id: string; price: number; quantity: number }) => {
    const lineTotal = item.price * item.quantity
    if (onlineDiscountScope === 'specific') {
      const override = productDiscountOverrides[item.id]
      if (!override?.enabled) return 0
      return Math.min(lineTotal, override.amount ?? onlineDiscountFlat)
    }
    return onlineDiscountFlat > 0 ? Math.min(lineTotal, onlineDiscountFlat) : 0
  }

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

  // "Online Payment" now launches Shiprocket's hosted checkout gateway instead of
  // collecting payment in-page. Shiprocket creates the order on their end and our
  // existing webhook (app/api/shiprocket/order-webhook) records it once paid.
  const handleShiprocketCheckout = async () => {
    if (!window.HeadlessCheckout) {
      showToast('Payment gateway is still loading, please try again in a moment.', 'error')
      return
    }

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
      showToast(res.error || 'Failed to start payment. Please try again.', 'error')
      return
    }

    localStorage.setItem('gulshan-customer-profile', JSON.stringify(profile))

    window.HeadlessCheckout.addToCart(submitEventRef.current || new Event('submit'), res.token, {
      fallbackUrl: `${window.location.origin}/checkout`,
      isInitiatedFromApp: false,
    })
  }

  // Execute checkout and place order
  const executeOrderPlacement = async () => {
    if (paymentMethod === 'Online Payment') {
      await handleShiprocketCheckout()
      return
    }

    const addressString = `${profile.street}, ${profile.city}, ${profile.state} - ${profile.zipCode}`

    // Save profile to localstorage on order place
    localStorage.setItem('gulshan-customer-profile', JSON.stringify(profile))

    const res: any = await processCheckout(profile, cart, 'COD')

    if (!res.success) {
      showToast(res.error || 'Failed to place order.', 'error')
    } else {
      setPlacedOrder({
        order_number: res.order_number,
        id: res.orderId,
        total: grandTotal,
        items: [...cart],
        shippingAddress: addressString,
        discountAmount: onlineDiscountAmount
      })
      clearCart()
    }
  }

  // Handle Checkout Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submitEventRef.current = e.nativeEvent
    if (cart.length === 0) {
      showToast('Your cart is empty', 'error')
      return
    }

    if (!profile.fullName || !profile.email || !profile.phone || !profile.street || !profile.city || !profile.state || !profile.zipCode) {
      showToast('Please fill out all shipping details.', 'error')
      return
    }

    if (!isLoggedIn) {
      if (!otpSent) {
        setOtpPending(true)
        startTransition(async () => {
          const res = await sendEmailOtp(profile.email, 'REGISTER', profile.fullName)
          setOtpPending(false)
          if (res?.error) {
            showToast(res.error, 'error')
          } else {
            setOtpSent(true)
            showToast('Verification code sent to ' + profile.email, 'success')
          }
        })
        return
      } else {
        if (!otpCode || otpCode.length !== 6) {
          showToast('Please enter a valid 6-digit verification code.', 'error')
          return
        }
        setOtpPending(true)
        startTransition(async () => {
          const res = await verifyEmailOtp(profile.email, otpCode, 'NO_REDIRECT', profile.fullName, profile.phone)
          if (res?.error) {
            setOtpPending(false)
            setOtpError(res.error)
            showToast(res.error, 'error')
          } else if (res?.success) {
            try {
              window.dispatchEvent(new Event('gulshan-login-status-change'))
              await executeOrderPlacement()
              setOtpSent(false)
            } catch (e: any) {
              showToast(e.message || 'Error processing checkout', 'error')
            } finally {
              setOtpPending(false)
            }
          } else {
            setOtpPending(false)
          }
        })
        return
      }
    }

    startTransition(async () => {
      await executeOrderPlacement()
    })
  }

  if (placedOrder) {
    return (
      <div className="relative max-w-xl mx-auto overflow-hidden rounded-[2.5rem] border border-gold/15 bg-gradient-to-b from-cream-deep via-cream to-cream px-6 sm:px-14 pt-10 pb-12 text-center shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] animate-fade-in -mt-16 md:-mt-24">
        {/* Decorative glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.12),transparent_65%)] pointer-events-none" />
        <div className="absolute -left-20 -top-20 w-72 h-72 rounded-full bg-gold/10 blur-[100px] pointer-events-none" />
        <div className="absolute -right-16 -bottom-16 w-72 h-72 rounded-full bg-emerald/10 blur-[100px] pointer-events-none" />

        <div className="relative">
          <div className="mx-auto mb-5 relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-emerald/20 animate-ping" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-emerald/30 bg-emerald/10 shadow-[0_0_40px_rgba(5,150,105,0.25)]">
              <CheckCircle2 className="h-8 w-8 text-emerald" strokeWidth={1.5} />
            </div>
          </div>

          <p className="eyebrow justify-center flex items-center gap-2">
            <span className="h-px w-6 bg-gold/50" /> Order Confirmed <span className="h-px w-6 bg-gold/50" />
          </p>
          <h2 className="font-display mt-4 text-4xl sm:text-5xl font-semibold gradient-gold-text">
            Thank You!
          </h2>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
          <p className="mt-6 text-base sm:text-lg text-ink/70 font-light max-w-md mx-auto leading-relaxed">
            Your order has been placed successfully. Thank you for shopping with Unbox Society.
          </p>

          {placedOrder.discountAmount > 0 && (
            <div className="mt-5 inline-flex items-center gap-2 bg-gradient-to-r from-emerald to-emerald-deep text-white px-4 py-2 rounded-full shadow-lg shadow-emerald/30">
              <Zap className="w-4 h-4 fill-current shrink-0" />
              <span className="text-xs font-black uppercase tracking-wide">
                You saved ₹{placedOrder.discountAmount.toLocaleString('en-IN')} paying online
              </span>
            </div>
          )}

          {/* Order meta card */}
          <div className="mt-8 p-5 bg-white/70 backdrop-blur-md rounded-2xl border border-cream-line text-left space-y-3 shadow-[0_8px_25px_rgba(0,0,0,0.02)]">
            <div className="flex justify-between text-xs">
              <span className="text-ink/50 uppercase font-semibold tracking-wider">Order Number</span>
              <span className="font-bold text-gold">{placedOrder.order_number}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-ink/50 uppercase font-semibold tracking-wider">Grand Total</span>
              <span className="font-bold text-ink">₹{placedOrder.total.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-ink/50 uppercase font-semibold tracking-wider">Payment Method</span>
              <span className="font-bold text-ink">{paymentMethod}</span>
            </div>
            {placedOrder.shippingAddress && (
              <div className="flex justify-between gap-4 text-xs pt-3 border-t border-cream-line">
                <span className="text-ink/50 uppercase font-semibold tracking-wider shrink-0">Delivering To</span>
                <span className="font-bold text-ink text-right">{placedOrder.shippingAddress}</span>
              </div>
            )}
          </div>

          {/* Ordered items */}
          {placedOrder.items?.length > 0 && (
            <div className="mt-4 p-5 bg-white/70 backdrop-blur-md rounded-2xl border border-cream-line text-left shadow-[0_8px_25px_rgba(0,0,0,0.02)]">
              <p className="text-[11px] uppercase font-bold tracking-wider text-ink/40 mb-3">
                Items Ordered ({placedOrder.items.length})
              </p>
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {placedOrder.items.map((item: any) => (
                  <div key={item.cartItemId} className="flex items-center gap-3">
                    <div className="relative w-12 h-14 rounded-lg overflow-hidden shrink-0 border border-cream-line/50 bg-cream">
                      <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">{item.name}</p>
                      <p className="text-[11px] text-ink/40">Qty {item.quantity}</p>
                    </div>
                    <span className="text-xs font-bold text-emerald shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="w-full sm:w-fit inline-flex items-center justify-center py-3.5 px-10 bg-gold text-cream-deep font-body font-black text-sm tracking-wide rounded-full shadow-[0_4px_25px_rgba(212,175,55,0.35)] hover:bg-gold-light hover:-translate-y-0.5 transition-all"
            >
              Shop
            </Link>
            <Link
              href="/account"
              className="w-full sm:w-fit inline-flex items-center justify-center py-3.5 px-10 border border-gold/30 text-ink font-body font-bold text-sm tracking-wide rounded-full hover:border-gold/60 hover:text-gold hover:-translate-y-0.5 transition-all"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <input type="hidden" id="sellerDomain" value={SELLER_DOMAIN} />
      <Script src="https://checkout-ui.shiprocket.com/assets/js/channels/shopify.js" strategy="lazyOnload" />

      {/* Left Column: Shipping Address & Payment Form */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-cream-deep rounded-3xl p-6 md:p-8 border border-cream-line shadow-card space-y-6">
          <h2 className="text-lg font-bold text-ink uppercase tracking-wider flex items-center gap-2">
            <Truck className="w-5 h-5 text-gold" /> Shipping Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                maxLength={50}
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                placeholder="e.g. Sumaiya Khan"
                className="w-full px-4 py-2.5 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                disabled={isLoggedIn}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="e.g. sumaiya@example.com"
                className={`w-full px-4 py-2.5 rounded-xl border border-cream-line text-sm transition-all focus:outline-none ${
                  isLoggedIn 
                    ? 'bg-cream/10 text-ink/50 cursor-not-allowed' 
                    : 'bg-cream/20 text-ink focus:ring-2 focus:ring-emerald/20 focus:border-emerald'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                required
                maxLength={10}
                pattern="\d{10}"
                title="Please enter exactly 10 digits"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value.replace(/\D/g, '') })}
                placeholder="e.g. 9876543210"
                className="w-full px-4 py-2.5 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                Alternate Phone Number <span className="text-ink/30 normal-case font-medium">(Optional)</span>
              </label>
              <input
                type="text"
                maxLength={10}
                pattern="\d{10}"
                title="Please enter exactly 10 digits"
                value={profile.alternatePhone}
                onChange={(e) => setProfile({ ...profile, alternatePhone: e.target.value.replace(/\D/g, '') })}
                placeholder="e.g. 9876543210"
                className="w-full px-4 py-2.5 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                Street Address
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={profile.street}
                onChange={(e) => setProfile({ ...profile, street: e.target.value })}
                placeholder="e.g. Apartment number, street name"
                className="w-full px-4 py-2.5 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  placeholder="e.g. New Delhi"
                  className="w-full px-4 py-2.5 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  placeholder="e.g. Delhi"
                  className="w-full px-4 py-2.5 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink/60 uppercase tracking-wider mb-1.5">
                ZIP / PIN Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                title="Please enter a valid 6-digit PIN code"
                value={profile.zipCode}
                onChange={(e) => setProfile({ ...profile, zipCode: e.target.value.replace(/\D/g, '') })}
                placeholder="e.g. 110001"
                className="w-full px-4 py-2.5 rounded-xl border border-cream-line bg-cream/20 text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 focus:border-emerald transition-all text-sm"
              />
            </div>
          </div>
        </div>



        <div className="bg-cream-deep rounded-3xl p-6 md:p-8 border border-cream-line shadow-card space-y-6">
          <h2 className="text-lg font-bold text-ink uppercase tracking-wider flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-gold" /> Payment Option
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {codAvailable && (
              <label className={`flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                paymentMethod === 'Cash on Delivery'
                  ? 'border-emerald bg-emerald/5'
                  : 'border-cream-line bg-cream-deep hover:border-emerald/40'
              }`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'Cash on Delivery'}
                  onChange={() => setPaymentMethod('Cash on Delivery')}
                  className="sr-only"
                />
                <span className="font-bold text-ink text-sm">Cash on Delivery (+₹{shipping.cod_charge ?? 50})</span>
                <span className="text-xs text-ink/50 mt-1">Pay COD charge & product value at your doorstep.</span>
              </label>
            )}

            {onlineAvailable && (
              <label className={`flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                paymentMethod === 'Online Payment'
                  ? 'border-emerald bg-emerald/5'
                  : 'border-cream-line bg-cream-deep hover:border-emerald/40'
              }`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'Online Payment'}
                  onChange={() => setPaymentMethod('Online Payment')}
                  className="sr-only"
                />
                <span className="font-bold text-ink text-sm">
                  Online Payment {onlineDiscountScope === 'specific'
                    ? (cart.some((item) => getItemPrepaidDiscount(item) > 0) ? '(Discount on select items)' : '')
                    : (shipping.online_discount ? `(₹${shipping.online_discount} Off)` : '')}
                </span>
                <span className="text-xs text-ink/50 mt-1">Pay securely via UPI, Cards, or Netbanking.</span>
              </label>
            )}

            {!codAvailable && !onlineAvailable && (
              <div className="col-span-2 p-4 rounded-2xl border-2 border-red-200 bg-red-50 text-red-600 text-sm font-medium">
                ⚠️ No payment methods are currently available. Please contact support.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Order Summary & Coupon Codes (sticky so the order + Place Order button stay in view) */}
      <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28 lg:self-start">
        {/* Order Summary */}
        <div className="bg-cream-deep rounded-3xl p-6 border border-cream-line shadow-card space-y-6">
          <h2 className="text-lg font-bold text-ink uppercase tracking-wider flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-gold" /> Order Summary
          </h2>

          <div className="divide-y divide-cream-line max-h-80 overflow-y-auto pr-1">
            {cart.length === 0 ? (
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
                    {getItemPrepaidDiscount(item) > 0 && (
                      <p className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-gradient-to-r from-emerald to-emerald-deep px-2 py-1 rounded-full shadow-sm shadow-emerald/30">
                        <Zap className="w-3 h-3 fill-current shrink-0" />
                        ₹{getItemPrepaidDiscount(item).toLocaleString('en-IN')} OFF ON PREPAID
                      </p>
                    )}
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
            {paymentMethod === 'Cash on Delivery' && (
              <div className="flex justify-between text-xs">
                <span className="text-ink/60">COD Charge</span>
                <span className="font-bold text-ink">₹{codFee}</span>
              </div>
            )}
            {onlineDiscountAmount > 0 && (
              <div className="flex justify-between text-xs text-emerald font-semibold">
                <span>Prepaid Order Discount</span>
                <span>-₹{onlineDiscountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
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
            disabled={pending || otpPending}
            className="w-full py-4 px-6 bg-emerald text-cream font-body font-bold rounded-full shadow-card hover:bg-emerald-deep transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {pending || otpPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <ShoppingBag className="w-5 h-5" />
                {isLoggedIn 
                  ? `Place Order • ₹${grandTotal.toLocaleString('en-IN')}` 
                  : (otpSent ? 'Confirm OTP & Place Order' : 'Verify Email & Place Order')}
              </>
            )}
          </button>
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
      </div>

    </form>

      {/* OTP Verification Modal */}
      {!isLoggedIn && otpSent && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-ink/80 backdrop-blur-2xl animate-fade-in">
          <div className="bg-cream-deep max-w-md w-full rounded-3xl p-6 sm:p-8 border border-gold/30 shadow-soft text-center space-y-6 relative overflow-y-auto max-h-[90vh] sm:max-h-none">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setOtpSent(false)}
              className="absolute right-4 top-4 p-2 rounded-full bg-red-950/40 text-red-400 hover:bg-red-900/40 hover:text-red-300 border border-red-900/40 transition-all duration-300 shadow-sm"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 bg-gold/10 text-gold rounded-full flex items-center justify-center mx-auto border border-gold/20 shadow-inner">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading text-2xl font-bold text-ink">Confirm Verification Code</h3>
              <p className="text-sm text-ink/75 mt-2 font-body px-1">
                We sent a 6-digit OTP code to <strong className="text-ink font-semibold">{profile.email}</strong>. Please enter it below to verify your account and complete your order.
              </p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, ''))
                    setOtpError('')
                  }}
                  placeholder="123456"
                  className="w-full px-4 py-3.5 rounded-xl border border-gold/30 bg-cream text-center tracking-[0.5em] font-heading font-bold text-2xl text-ink focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all shadow-inner"
                />
              </div>

              {otpError && (
                <div className="p-2.5 bg-red-950/40 text-red-400 rounded-xl text-xs border border-red-900/40 font-medium animate-pulse">
                  {otpError}
                </div>
              )}

              <div className="text-sm text-center font-body">
                {resendTimer > 0 ? (
                  <span className="text-ink/50 bg-cream/30 py-1 px-3 rounded-full border border-cream-line/30">
                    Resend code in <strong className="text-gold font-bold">{resendTimer}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      setOtpPending(true)
                      const res = await sendEmailOtp(profile.email, 'REGISTER', profile.fullName)
                      setOtpPending(false)
                      if (res?.error) {
                        showToast(res.error, 'error')
                      } else {
                        setResendTimer(60)
                        showToast('Verification code resent successfully.', 'success')
                      }
                    }}
                    className="text-gold hover:text-gold-dark hover:underline font-semibold transition-colors duration-200"
                  >
                    Resend Verification Code
                  </button>
                )}
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="flex-1 py-2.5 px-3.5 sm:py-3 sm:px-4 bg-cream border border-cream-line text-ink rounded-xl font-semibold hover:bg-cream-deep transition-all duration-300 text-xs sm:text-sm shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={otpPending || otpCode.length !== 6}
                  onClick={() => {
                    setOtpPending(true)
                    startTransition(async () => {
                      const res = await verifyEmailOtp(profile.email, otpCode, 'NO_REDIRECT', profile.fullName, profile.phone)
                      if (res?.error) {
                        setOtpPending(false)
                        setOtpError(res.error)
                        showToast(res.error, 'error')
                      } else if (res?.success) {
                        try {
                          window.dispatchEvent(new Event('gulshan-login-status-change'))
                          await executeOrderPlacement()
                          setOtpSent(false)
                        } catch (e: any) {
                          showToast(e.message || 'Error processing checkout', 'error')
                        } finally {
                          setOtpPending(false)
                        }
                      } else {
                        setOtpPending(false)
                      }
                    })
                  }}
                  className="flex-1 py-2.5 px-3.5 sm:py-3 sm:px-4 bg-emerald hover:bg-emerald-deep text-cream rounded-xl font-semibold transition-all duration-300 text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {otpPending ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : 'Verify & Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
