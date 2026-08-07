'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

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

export async function getHeroSlides() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('hero_slides')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true })

  return data || []
}

export async function createHeroSlide(imageUrl: string) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { count } = await supabase
    .from('hero_slides')
    .select('*', { count: 'exact', head: true })

  if (count && count >= 8) {
    return { success: false, error: 'Maximum 8 hero slides allowed.' }
  }

  const { error } = await supabase
    .from('hero_slides')
    .insert([{
      id: crypto.randomUUID(),
      image_url: imageUrl,
      is_active: true,
      display_order: count || 0,
    }])

  if (error) return { success: false, error: error.message }

  revalidatePath('/', 'layout')
  revalidatePath('/admin/hero-slides')
  return { success: true }
}

export async function updateHeroSlide(
  id: string,
  fields: { title?: string | null; subtitle?: string | null; button_text?: string | null; button_link?: string | null }
) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { error } = await supabase
    .from('hero_slides')
    .update(fields)
    .eq('id', id)

  if (error) return { success: false, error: error.message }

  revalidatePath('/', 'layout')
  revalidatePath('/admin/hero-slides')
  return { success: true }
}

export async function deleteHeroSlide(id: string) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { error } = await supabase
    .from('hero_slides')
    .delete()
    .eq('id', id)

  if (error) return { success: false, error: error.message }

  revalidatePath('/', 'layout')
  revalidatePath('/admin/hero-slides')
  return { success: true }
}

export async function toggleHeroSlideStatus(id: string, isActive: boolean) {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const { error } = await supabase
    .from('hero_slides')
    .update({ is_active: isActive })
    .eq('id', id)

  if (error) return { success: false, error: error.message }

  revalidatePath('/', 'layout')
  revalidatePath('/admin/hero-slides')
  return { success: true }
}

/** Swaps display_order with the neighbouring slide so admins can reorder without drag & drop. */
export async function moveHeroSlide(id: string, direction: 'up' | 'down') {
  const supabase = await createClient()
  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  const slides = await getHeroSlides()
  const index = slides.findIndex((s: any) => s.id === id)
  if (index === -1) return { success: false, error: 'Slide not found' }

  const swapIndex = direction === 'up' ? index - 1 : index + 1
  if (swapIndex < 0 || swapIndex >= slides.length) return { success: true }

  const current = slides[index]
  const other = slides[swapIndex]

  const [{ error: err1 }, { error: err2 }] = await Promise.all([
    supabase.from('hero_slides').update({ display_order: other.display_order ?? swapIndex }).eq('id', current.id),
    supabase.from('hero_slides').update({ display_order: current.display_order ?? index }).eq('id', other.id),
  ])

  if (err1 || err2) return { success: false, error: (err1 || err2)?.message }

  revalidatePath('/', 'layout')
  revalidatePath('/admin/hero-slides')
  return { success: true }
}
