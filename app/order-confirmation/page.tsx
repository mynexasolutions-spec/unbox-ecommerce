import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { CheckCircle2, Clock, XCircle } from 'lucide-react'
import { getShiprocketOrderByExternalId } from '@/actions/shiprocket-checkout'
import ClearCartOnSuccess from './_components/ClearCartOnSuccess'

export const metadata = {
  title: 'Order Confirmation | Unbox Society',
}

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ oid?: string; ost?: string }>
}) {
  const { oid, ost } = await searchParams
  const status = (ost || '').toUpperCase()
  const isSuccess = status === 'SUCCESS'

  const result = oid ? await getShiprocketOrderByExternalId(oid) : { success: false as const, error: 'Missing order reference.' }
  const order = result.success ? result.order : null

  return (
    <>
      <Header />
      <main className="min-h-screen bg-cream pt-28 pb-16 md:pt-36 md:pb-24">
        <div className="max-w-xl mx-auto px-5">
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
                    <span className="text-ink/50 uppercase font-semibold tracking-wider">Grand Total</span>
                    <span className="font-bold text-ink">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink/50 uppercase font-semibold tracking-wider">Payment</span>
                    <span className="font-bold text-ink">{order.payment_method} • {order.payment_status}</span>
                  </div>
                </div>
              )}

              {!order && oid && (
                <p className="mt-6 text-xs text-ink/40">Reference: <span className="font-bold text-ink/60">{oid}</span></p>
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
        </div>
      </main>
      <Footer />
    </>
  )
}
