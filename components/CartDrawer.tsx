'use client'

import React, { useEffect, useState } from 'react'
import { useCart } from '@/context/CartContext'
import { X, Trash2, Plus, Minus, ShoppingBag, Zap } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type CartDrawerProps = {
  isOpen: boolean
  onClose: () => void
  shipping?: any
}

export default function CartDrawer({ isOpen, onClose, shipping }: CartDrawerProps) {
  const { cart, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart()

  const flatRate = shipping?.flat_rate ?? 99
  const freeThreshold = shipping?.free_threshold ?? 1999
  const codCharge = shipping?.cod_charge ?? 49
  const onlineDiscount = shipping?.online_discount ?? 200
  const onlineDiscountScope = shipping?.online_discount_scope ?? 'all'

  // Per-product prepaid discount overrides (only needed when scope is 'specific')
  const [productDiscountOverrides, setProductDiscountOverrides] = useState<Record<string, { enabled: boolean; amount: number | null }>>({})
  const cartProductIds = cart.map((item) => item.id).sort().join(',')

  useEffect(() => {
    if (onlineDiscountScope !== 'specific' || !cartProductIds) {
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
  }, [onlineDiscountScope, cartProductIds])

  const getItemPrepaidDiscount = (item: { id: string; price: number; quantity: number }) => {
    const lineTotal = item.price * item.quantity
    if (onlineDiscountScope === 'specific') {
      const override = productDiscountOverrides[item.id]
      if (!override?.enabled) return 0
      return Math.min(lineTotal, override.amount ?? onlineDiscount)
    }
    return onlineDiscount > 0 ? Math.min(lineTotal, onlineDiscount) : 0
  }

  const cartPrepaidDiscountTotal = cart.reduce((sum, item) => sum + getItemPrepaidDiscount(item), 0)
  const cartGiftWrapTotal = cart.reduce((sum, item) => sum + (item.giftWrap ? (item.giftWrapFee ?? 0) * item.quantity : 0), 0)
  const cartShippingFee = cartTotal >= freeThreshold ? 0 : flatRate

  useEffect(() => {
    if (!isOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100000] overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm transition-opacity duration-300"
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        {/* Drawer Content */}
        <div className="w-screen max-w-md bg-cream-deep flex flex-col shadow-2xl border-l border-cream-line animate-slide-left">
          {/* Header */}
          <div className="h-16 border-b border-cream-line px-5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-emerald">
              <ShoppingBag className="w-5 h-5" />
              <span className="font-display font-semibold text-lg">My Cart ({cartCount})</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-ink/40 hover:text-ink transition-colors rounded-lg hover:bg-cream-line"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart items list */}
          <div className="flex-1 overflow-y-auto py-5 px-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center text-ink/30">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <p className="text-ink font-medium text-[15px]">Your cart is empty</p>
                <p className="text-ink/50 text-xs max-w-[240px]">
                  Explore our collection and add your favourite pieces to your bag.
                </p>
                <button
                  onClick={onClose}
                  className="mt-2 text-xs font-semibold px-4 py-2 border-2 border-emerald text-emerald hover:bg-emerald hover:text-cream rounded-full transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.cartItemId} className="flex gap-4 p-3 rounded-xl border border-cream-line bg-cream/10">
                  <div className="relative w-16 h-20 rounded-lg overflow-hidden shrink-0 border border-cream-line/50">
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      <h4 className="font-semibold text-ink text-sm leading-tight line-clamp-1">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-ink/40 uppercase tracking-wider font-semibold mt-0.5">
                        {item.category_name} {item.variant_name && `• Size: ${item.variant_name}`}
                      </p>
                      {item.originalPrice && item.originalPrice > item.price && (
                        <p className="text-[11px] mt-0.5 flex items-center gap-1.5">
                          <span className="line-through text-ink/30">₹{item.originalPrice.toLocaleString('en-IN')}</span>
                          <span className="font-bold text-emerald">₹{item.price.toLocaleString('en-IN')}</span>
                          <span className="text-[10px] font-bold text-orange-500">
                            ({Math.round((1 - item.price / item.originalPrice) * 100)}% OFF)
                          </span>
                        </p>
                      )}
                      {getItemPrepaidDiscount(item) > 0 && (
                        <p className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-gradient-to-r from-emerald to-emerald-deep px-2 py-1 rounded-full mt-1.5 shadow-sm shadow-emerald/30">
                          <Zap className="w-3 h-3 fill-current shrink-0" />
                          ₹{getItemPrepaidDiscount(item).toLocaleString('en-IN')} OFF ON PREPAID
                        </p>
                      )}
                      {item.giftWrap && (
                        <p className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-1 rounded-full mt-1.5">
                          🎁 Gift Wrapped (+₹{item.giftWrapFee?.toLocaleString('en-IN')})
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      {/* Quantity Selector — locked for fixed-quantity bundle deals */}
                      {item.isBundle ? (
                        <span className="px-2.5 py-1 text-[11px] font-bold text-emerald bg-emerald/10 border border-emerald/20 rounded-lg">
                          Bundle Qty: {item.quantity}
                        </span>
                      ) : (
                        <div className="flex items-center border border-cream-line bg-cream rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                            className="p-1 hover:text-emerald transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-ink">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                            className="p-1 hover:text-emerald transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <span className="font-display font-bold text-emerald text-sm">
                          ₹{((item.price + (item.giftWrap ? (item.giftWrapFee ?? 0) : 0)) * item.quantity).toLocaleString('en-IN')}
                        </span>
                        <button
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="text-ink/30 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer actions */}
          {cart.length > 0 && (
            <div className="border-t border-cream-line p-5 space-y-4 shrink-0 bg-cream/10">
              <div className="space-y-1.5">
                <div className="flex justify-between items-baseline text-sm">
                  <span className="text-ink/60 font-medium">Subtotal</span>
                  <span className="font-semibold text-ink">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                {cartGiftWrapTotal > 0 && (
                  <div className="flex justify-between items-baseline text-sm">
                    <span className="text-ink/60 font-medium">🎁 Gift Wrap Fee</span>
                    <span className="font-semibold text-ink">₹{cartGiftWrapTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline text-sm">
                  <span className="text-ink/60 font-medium">Shipping</span>
                  <span className="font-semibold text-ink">
                    {cartShippingFee === 0 ? <span className="text-emerald">FREE</span> : `₹${cartShippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-1.5 border-t border-cream-line">
                  <span className="text-sm font-bold text-ink">Estimated Total</span>
                  <span className="font-display font-bold text-xl text-emerald">
                    ₹{(cartTotal + cartGiftWrapTotal + cartShippingFee).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              <p className="text-[11px] font-semibold text-ink/60 leading-relaxed rounded-xl border border-cream-line bg-cream/40 px-3 py-2">
                Free shipping above ₹{freeThreshold.toLocaleString('en-IN')}.
                {codCharge > 0 && ` COD charge: ₹${codCharge} (if selected at checkout).`}
              </p>

              {cartPrepaidDiscountTotal > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald to-emerald-deep px-3.5 py-2.5 shadow-sm shadow-emerald/30">
                  <Zap className="w-4 h-4 text-cream fill-current shrink-0" />
                  <p className="text-xs font-bold text-cream leading-snug">
                    Get ₹{cartPrepaidDiscountTotal.toLocaleString('en-IN')} OFF{' '}
                    {onlineDiscountScope === 'specific' ? 'on eligible items' : 'on this order'} — pay online at checkout
                  </p>
                </div>
              )}
              <div className="grid grid-cols-1 gap-2">
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="w-full text-center py-3.5 bg-emerald text-cream font-body font-semibold rounded-full shadow-card hover:bg-emerald-deep transition-colors flex items-center justify-center gap-1.5"
                >
                  Proceed to Checkout
                </Link>
                <button
                  onClick={onClose}
                  className="w-full text-center py-2.5 text-xs text-ink/50 hover:text-emerald font-semibold transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
