'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ShippingActionResult = {
  error?: string
  success?: boolean
}

export async function getShippingSettings() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('settings')
    .select('shipping')
    .single()

  if (error || !data?.shipping) {
    console.warn('Shipping settings not found in database, using safe defaults.');
    return {
      flat_rate: 99,
      free_threshold: 1999,
      cod_charge: 50,
      online_discount: 0,
      online_discount_scope: 'all',
      cod_enabled: true,
      online_payment_enabled: true,
    }
  }

  const shipping = data.shipping
  if (shipping.online_discount === undefined) shipping.online_discount = 0
  if (shipping.online_discount_scope === undefined) shipping.online_discount_scope = 'all'
  if (shipping.cod_enabled === undefined) shipping.cod_enabled = true
  if (shipping.online_payment_enabled === undefined) shipping.online_payment_enabled = true

  return shipping
}

export async function updateShippingSettings(
  flatRate: number,
  freeThreshold: number,
  codCharge: number,
  onlineDiscount: number,
  onlineDiscountScope: 'all' | 'specific'
): Promise<ShippingActionResult> {
  const supabase = await createClient()

  // Fetch existing settings first to preserve payment toggles
  const { data: existing } = await supabase.from('settings').select('shipping').single()
  const current = existing?.shipping || {}

  const { error } = await supabase
    .from('settings')
    .update({
      shipping: {
        ...current,
        flat_rate: flatRate,
        free_threshold: freeThreshold,
        cod_charge: codCharge,
        online_discount: onlineDiscount,
        online_discount_scope: onlineDiscountScope,
      }
    })
    .eq('id', 'global-settings-id')

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/settings/shipping')
  return { success: true }
}

export async function updatePaymentToggles(
  codEnabled: boolean,
  onlinePaymentEnabled: boolean
): Promise<ShippingActionResult> {
  const supabase = await createClient()

  // Fetch existing settings first to preserve rates
  const { data: existing } = await supabase.from('settings').select('shipping').single()
  const current = existing?.shipping || {}

  const { error } = await supabase
    .from('settings')
    .update({
      shipping: {
        ...current,
        cod_enabled: codEnabled,
        online_payment_enabled: onlinePaymentEnabled,
      }
    })
    .eq('id', 'global-settings-id')

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/settings/site-info')
  revalidatePath('/checkout')
  return { success: true }
}
