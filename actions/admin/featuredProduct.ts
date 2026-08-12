'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

const CONFIG_ID = 'global-featured-product'
const MAX_FEATURES = 4

async function checkAdminAuth(supabase: any) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return profile?.role === 'admin'
}

export type FeaturedProductConfig = {
  id: string
  is_enabled: boolean
  badge_text: string | null
  image_url: string | null
  product_name: string | null
  tagline: string | null
  price: number | null
  old_price: number | null
  button_text: string | null
  button_link: string | null
  view_all_link: string | null
  bundle_buy2_text: string | null
  bundle_buy1_text: string | null
  bundle_buy1_discount: number | null
  gift_wrap_price: number | null
  stock_alert_text: string | null
  product_id: string | null
}

export type FeaturedProductFeature = {
  id: string
  icon: string
  label: string
  display_order: number
}

function revalidateAll() {
  revalidatePath('/', 'layout')
  revalidatePath('/admin/featured-product')
}

export async function getFeaturedProductConfig(): Promise<FeaturedProductConfig | null> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('featured_product')
    .select('*')
    .eq('id', CONFIG_ID)
    .single()

  return data || null
}

export async function getFeaturedProductFeatures(): Promise<FeaturedProductFeature[]> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('featured_product_features')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true })

  return data || []
}

export async function updateFeaturedProductConfig(fields: Partial<Omit<FeaturedProductConfig, 'id'>>) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { error } = await supabase
    .from('featured_product')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('id', CONFIG_ID)

  if (error) return { success: false, error: error.message }

  revalidateAll()
  return { success: true }
}

export async function setFeaturedProductEnabled(enabled: boolean) {
  return updateFeaturedProductConfig({ is_enabled: enabled })
}

export async function createFeaturedProductFeature(icon: string, label: string) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { count } = await supabase
    .from('featured_product_features')
    .select('*', { count: 'exact', head: true })

  if (count && count >= MAX_FEATURES) {
    return { success: false, error: `Maximum ${MAX_FEATURES} feature highlights allowed.` }
  }

  const { error } = await supabase
    .from('featured_product_features')
    .insert([{
      icon: icon || 'sparkles',
      label: label || 'New highlight',
      display_order: count || 0,
    }])

  if (error) return { success: false, error: error.message }

  revalidateAll()
  return { success: true }
}

export async function updateFeaturedProductFeature(id: string, fields: Partial<Pick<FeaturedProductFeature, 'icon' | 'label'>>) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { error } = await supabase
    .from('featured_product_features')
    .update(fields)
    .eq('id', id)

  if (error) return { success: false, error: error.message }

  revalidateAll()
  return { success: true }
}

export async function deleteFeaturedProductFeature(id: string) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { error } = await supabase
    .from('featured_product_features')
    .delete()
    .eq('id', id)

  if (error) return { success: false, error: error.message }

  revalidateAll()
  return { success: true }
}

export async function moveFeaturedProductFeature(id: string, direction: 'up' | 'down') {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { data: features } = await supabase
    .from('featured_product_features')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true })

  if (!features) return { success: false, error: 'Not found' }

  const index = features.findIndex((f: any) => f.id === id)
  if (index === -1) return { success: false, error: 'Not found' }

  const swapIndex = direction === 'up' ? index - 1 : index + 1
  if (swapIndex < 0 || swapIndex >= features.length) return { success: false, error: 'Cannot move further' }

  const a = features[index]
  const b = features[swapIndex]

  const { error: err1 } = await supabase
    .from('featured_product_features')
    .update({ display_order: b.display_order })
    .eq('id', a.id)
  const { error: err2 } = await supabase
    .from('featured_product_features')
    .update({ display_order: a.display_order })
    .eq('id', b.id)

  if (err1 || err2) return { success: false, error: (err1 || err2)?.message }

  revalidateAll()
  return { success: true }
}

export type ProductListItem = {
  id: string
  name: string
  image_url: string | null
}

export async function getProductList(): Promise<ProductListItem[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('id, name, image_url, featured_image_url, product_images(image_url)')
    .order('name', { ascending: true })

  if (error) {
    console.error('getProductList error:', error.message)
    return []
  }

  return (data || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    image_url: p.featured_image_url || p.product_images?.[0]?.image_url || p.image_url || null
  }))
}
