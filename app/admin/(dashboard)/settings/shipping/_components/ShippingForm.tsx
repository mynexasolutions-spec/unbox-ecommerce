'use client'

import { useTransition, useState } from 'react'
import { updateShippingSettings } from '@/actions/admin/shipping'
import { Truck, CircleDollarSign, CheckCircle, Wallet, Zap } from 'lucide-react'

export default function ShippingForm({ initialShipping }: { initialShipping: any }) {
  const [pending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [scope, setScope] = useState<'all' | 'specific'>(
    initialShipping.online_discount_scope === 'specific' ? 'specific' : 'all'
  )

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setMessage(null)

    const formData = new FormData(e.currentTarget)
    const flatRate = parseFloat(formData.get('flatRate') as string)
    const freeThreshold = parseFloat(formData.get('freeThreshold') as string)
    const codCharge = parseFloat(formData.get('codCharge') as string)
    const onlineDiscount = parseFloat(formData.get('onlineDiscount') as string)

    if (isNaN(flatRate) || isNaN(freeThreshold) || isNaN(codCharge) || isNaN(onlineDiscount)) {
      setMessage({ type: 'error', text: 'Please enter valid numbers.' })
      return
    }

    startTransition(async () => {
      const res = await updateShippingSettings(flatRate, freeThreshold, codCharge, onlineDiscount, scope)
      if (res.error) {
        setMessage({ type: 'error', text: res.error })
      } else {
        setMessage({ type: 'success', text: 'Shipping & Payment charges updated successfully!' })
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div
          className={`p-4 rounded-xl text-sm ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Shipping Charges — always global */}
      <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-stone-900">Shipping Charges</h2>
          <p className="text-xs text-stone-400 mt-0.5">Applies to every order, storewide.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1.5">Flat Shipping Rate (₹)</label>
            <div className="relative">
              <input
                type="number"
                name="flatRate"
                defaultValue={initialShipping.flat_rate ?? 99}
                required
                min="0"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700/40 focus:border-teal-700 transition-all"
              />
              <Truck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1.5">Free Shipping Threshold (₹)</label>
            <div className="relative">
              <input
                type="number"
                name="freeThreshold"
                defaultValue={initialShipping.free_threshold ?? 1999}
                required
                min="0"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700/40 focus:border-teal-700 transition-all"
              />
              <CircleDollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
            </div>
          </div>
        </div>
      </div>

      {/* COD — always global, never product-specific */}
      <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-stone-100 flex items-center justify-center shrink-0">
            <Wallet className="w-4.5 h-4.5 text-stone-500" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-stone-900">Cash on Delivery (COD)</h2>
            <p className="text-xs text-stone-400 mt-0.5">Same charge for every product — no per-product option here.</p>
          </div>
        </div>

        <div className="max-w-xs">
          <label className="block text-xs font-semibold text-stone-500 mb-1.5">COD Charge (₹)</label>
          <div className="relative">
            <input
              type="number"
              name="codCharge"
              defaultValue={initialShipping.cod_charge ?? 50}
              required
              min="0"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700/40 focus:border-teal-700 transition-all"
            />
            <CircleDollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
          </div>
        </div>
      </div>

      {/* Prepaid Discount — can be global or per-product */}
      <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
            <Zap className="w-4.5 h-4.5 text-teal-700" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-stone-900">Prepaid Order Discount</h2>
            <p className="text-xs text-stone-400 mt-0.5">Off shown to customers when they pay online instead of COD.</p>
          </div>
        </div>

        {/* Scope switch */}
        <div>
          <label className="block text-xs font-semibold text-stone-500 mb-1.5">Apply To</label>
          <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                scope === 'all' ? 'bg-teal-700 text-white shadow-sm' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              All Products
            </button>
            <button
              type="button"
              onClick={() => setScope('specific')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                scope === 'specific' ? 'bg-teal-700 text-white shadow-sm' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              Specific Products Only
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-500 mb-1.5">
            {scope === 'all' ? 'Discount Amount (₹)' : 'Default Discount Amount (₹)'}
          </label>
          <div className="relative max-w-xs">
            <input
              type="number"
              name="onlineDiscount"
              defaultValue={initialShipping.online_discount ?? 0}
              required
              min="0"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700/40 focus:border-teal-700 transition-all"
            />
            <CircleDollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
          </div>

          {scope === 'all' ? (
            <p className="text-xs text-stone-500 mt-2">
              Applied to every product's prepaid orders — shown as "On prepaid order get ₹{initialShipping.online_discount ?? 0} off".
            </p>
          ) : (
            <p className="text-xs text-stone-500 mt-2">
              No product gets a discount by default. Go to <span className="font-semibold text-stone-700">Products → (edit a product) → Prepaid Discount Override</span> to enable it per product — each product can either use this default amount or its own custom amount.
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full py-2.5 px-4 bg-gradient-to-r from-teal-700 to-teal-800 text-white font-semibold rounded-xl shadow-md shadow-teal-700/20 hover:shadow-lg hover:from-teal-800 hover:to-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700/40 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
      >
        {pending ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <CheckCircle className="w-4.5 h-4.5" />
            Save Shipping & Payment Charges
          </>
        )}
      </button>
    </form>
  )
}
