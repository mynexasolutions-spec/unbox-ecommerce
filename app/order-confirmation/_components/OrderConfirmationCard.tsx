'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Clock, XCircle } from 'lucide-react'
import { getShiprocketOrderByExternalId } from '@/actions/shiprocket-checkout'
import ClearCartOnSuccess from './ClearCartOnSuccess'

type OrderAddress = {
  address_line_1: string | null
  address_line_2: string | null
  city: string | null
  state: string | null
  postal_code: string | null
} | null

type OrderItem = {
  product_name: string
  variant_name: string | null
  quantity: number
  line_total: number
}

export type ConfirmedOrder = {
  order_number: string
  total_amount: number
  payment_method: string
  payment_status: string
  external_order_id?: string | null
  addresses?: OrderAddress
  order_items?: OrderItem[]
}

// Shiprocket redirects the browser back here the instant checkout completes, but their
// order webhook (which is what actually writes the order into our DB) can land well after
// that — sometimes more than 15s later. Poll for a good while rather than giving up early,
// so the customer sees the same rich confirmation card as native COD checkout instead of a
// bare reference number. If it still hasn't landed after that, offer a manual recheck
// instead of a dead end (the order almost always shows up if you check again shortly after).
const POLL_INTERVAL_MS = 3000
const MAX_POLL_ATTEMPTS = 14 // ~42s of automatic polling

export default function OrderConfirmationCard({
  oid,
  status,
  isSuccess,
  initialOrder,
}: {
  oid?: string
  status: string
  isSuccess: boolean
  initialOrder: ConfirmedOrder | null
}) {
  const [order, setOrder] = useState<ConfirmedOrder | null>(initialOrder)
  const [attempts, setAttempts] = useState(0)
  const [manualChecking, setManualChecking] = useState(false)

  // Keep polling/retry available whenever we have a reference to look up and haven't
  // found it yet — don't gate this on Shiprocket's `ost` status param matching exactly
  // "SUCCESS", since that's an external value we don't fully control and isn't always
  // present. The only case we shouldn't keep looking is an explicit payment failure.
  const pollExhausted = attempts >= MAX_POLL_ATTEMPTS
  const stillLooking = status !== 'FAILED' && !order && !!oid && !pollExhausted

  useEffect(() => {
    if (!stillLooking) return
    const timer = setTimeout(async () => {
      const res = await getShiprocketOrderByExternalId(oid!)
      if (res.success && res.order) {
        setOrder(res.order as unknown as ConfirmedOrder)
      } else {
        setAttempts((a) => a + 1)
      }
    }, POLL_INTERVAL_MS)
    return () => clearTimeout(timer)
  }, [stillLooking, attempts, oid])

  const handleManualCheck = async () => {
    if (!oid) return
    setManualChecking(true)
    const res = await getShiprocketOrderByExternalId(oid)
    if (res.success && res.order) {
      setOrder(res.order as unknown as ConfirmedOrder)
    }
    setManualChecking(false)
  }

  const address = order?.addresses
  const addressLine = address
    ? [address.address_line_1, address.address_line_2, address.city, address.state, address.postal_code]
        .filter(Boolean)
        .join(', ')
    : ''

  return (
    <>
      {isSuccess && <ClearCartOnSuccess success />}

      <div className="relative overflow-hidden rounded-[2.5rem] border border-gold/15 bg-gradient-to-b from-cream-deep via-cream to-cream px-6 sm:px-14 pt-10 pb-12 text-center shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)]">
        <div className="relative">
          <div className="mx-auto mb-5 relative flex h-16 w-16 items-center justify-center">
            {isSuccess ? (
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-emerald/30 bg-emerald/10 shadow-[0_0_40px_rgba(5,150,105,0.25)]">
                <CheckCircle2 className="h-8 w-8 text-emerald" strokeWidth={1.5} />
              </div>
            ) : status === 'FAILED' ? (
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-red-300 bg-red-50">
                <XCircle className="h-8 w-8 text-red-500" strokeWidth={1.5} />
              </div>
            ) : (
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/10">
                <Clock className="h-8 w-8 text-gold" strokeWidth={1.5} />
              </div>
            )}
          </div>

          <h1 className="font-display mt-2 text-3xl sm:text-4xl font-semibold gradient-gold-text">
            {isSuccess ? 'Thank You!' : status === 'FAILED' ? 'Payment Failed' : 'Order Processing'}
          </h1>
          <p className="mt-4 text-base text-ink/70 font-light max-w-md mx-auto leading-relaxed">
            {isSuccess
              ? 'Your order has been placed successfully. Thank you for shopping with Unbox Society.'
              : status === 'FAILED'
              ? 'Your payment could not be completed. No amount has been charged — please try again.'
              : "We're confirming your order. This can take a few moments — refresh shortly if the details below don't appear yet."}
          </p>

          {order && (
            <div className="mt-8 p-5 bg-white/70 backdrop-blur-md rounded-2xl border border-cream-line text-left space-y-3 shadow-[0_8px_25px_rgba(0,0,0,0.02)]">
              <div className="flex justify-between text-xs">
                <span className="text-ink/50 uppercase font-semibold tracking-wider">Order Number</span>
                <span className="font-bold text-gold">{order.order_number}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-ink/50 uppercase font-semibold tracking-wider">Reference</span>
                <span className="font-bold text-ink/60">{order.external_order_id || oid}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-ink/50 uppercase font-semibold tracking-wider">Grand Total</span>
                <span className="font-bold text-ink">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-ink/50 uppercase font-semibold tracking-wider">Payment</span>
                <span className="font-bold text-ink">{order.payment_method} • {order.payment_status}</span>
              </div>
              {addressLine && (
                <div className="flex justify-between gap-4 text-xs pt-3 border-t border-cream-line">
                  <span className="text-ink/50 uppercase font-semibold tracking-wider shrink-0">Delivering To</span>
                  <span className="font-bold text-ink text-right">{addressLine}</span>
                </div>
              )}
            </div>
          )}

          {order?.order_items && order.order_items.length > 0 && (
            <div className="mt-4 p-5 bg-white/70 backdrop-blur-md rounded-2xl border border-cream-line text-left shadow-[0_8px_25px_rgba(0,0,0,0.02)]">
              <p className="text-[11px] uppercase font-bold tracking-wider text-ink/40 mb-3">
                Items Ordered ({order.order_items.length})
              </p>
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {order.order_items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">{item.product_name}</p>
                      <p className="text-[11px] text-ink/40">
                        {item.variant_name ? `${item.variant_name} • ` : ''}Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emerald shrink-0">
                      ₹{Number(item.line_total).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stillLooking && (
            <p className="mt-6 text-xs text-ink/40 flex items-center justify-center gap-2">
              <span className="w-3 h-3 border-2 border-gold/40 border-t-gold rounded-full animate-spin" />
              Confirming your order…
            </p>
          )}

          {!order && !stillLooking && oid && (
            <div className="mt-6 text-xs text-ink/40">
              <p>
                Reference: <span className="font-bold text-ink/60">{oid}</span>
              </p>
              {status !== 'FAILED' && (
                <>
                  <p className="mt-1">
                    Your order is taking a little longer than usual to confirm.
                  </p>
                  <button
                    type="button"
                    onClick={handleManualCheck}
                    disabled={manualChecking}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gold/30 text-ink font-semibold hover:border-gold/60 hover:text-gold transition-all disabled:opacity-50"
                  >
                    {manualChecking && (
                      <span className="w-3 h-3 border-2 border-gold/40 border-t-gold rounded-full animate-spin" />
                    )}
                    Check Again
                  </button>
                  <p className="mt-2">
                    Or check{' '}
                    <Link href="/account" className="underline font-semibold">
                      My Orders
                    </Link>{' '}
                    in a few minutes.
                  </p>
                </>
              )}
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
    </>
  )
}
