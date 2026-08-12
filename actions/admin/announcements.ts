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

export type AnnouncementData = {
  id: string
  message: string
  is_active: boolean
  image_enabled: boolean
  image_url_desktop: string | null
  image_url_mobile: string | null
  image_link_url: string | null
  marquee_text: string | null
} | null

export async function getAnnouncement(): Promise<AnnouncementData> {
  const supabase = await createClient()

  // Try to get the latest announcement
  const { data } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  return data
}

export async function saveAnnouncement(message: string, isActive: boolean, marqueeText?: string) {
  const supabase = await createClient()

  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  // Check if one exists
  const existing = await getAnnouncement()

  if (existing) {
    const { error } = await supabase
      .from('announcements')
      .update({ 
        message, 
        is_active: isActive, 
        marquee_text: marqueeText || null, 
        updated_at: new Date().toISOString() 
      })
      .eq('id', existing.id)

    if (error) return { success: false, error: error.message }
  } else {
    const { error } = await supabase
      .from('announcements')
      .insert([{ 
        id: crypto.randomUUID(), 
        message, 
        is_active: isActive, 
        marquee_text: marqueeText || null 
      }])

    if (error) return { success: false, error: error.message }
  }

  revalidatePath('/', 'layout') // Revalidate everything since announcement is global
  revalidatePath('/admin/announcements')

  return { success: true }
}

export async function saveAnnouncementAd({
  imageEnabled,
  imageUrlDesktop,
  imageUrlMobile,
  imageLinkUrl,
}: {
  imageEnabled: boolean
  imageUrlDesktop: string | null
  imageUrlMobile: string | null
  imageLinkUrl: string | null
}) {
  const supabase = await createClient()

  const isAdmin = await checkAdminAuth(supabase)
  if (!isAdmin) return { success: false, error: 'Unauthorized' }

  if (imageEnabled && !imageUrlDesktop) {
    return { success: false, error: 'Upload at least a PC image before enabling the ad popup.' }
  }

  const existing = await getAnnouncement()

  const payload = {
    image_enabled: imageEnabled,
    image_url_desktop: imageUrlDesktop,
    image_url_mobile: imageUrlMobile,
    image_link_url: imageLinkUrl,
    updated_at: new Date().toISOString(),
  }

  if (existing) {
    const { error } = await supabase
      .from('announcements')
      .update(payload)
      .eq('id', existing.id)

    if (error) return { success: false, error: error.message }
  } else {
    const { error } = await supabase
      .from('announcements')
      .insert([{ id: crypto.randomUUID(), message: '', is_active: false, ...payload }])

    if (error) return { success: false, error: error.message }
  }

  revalidatePath('/', 'layout')
  revalidatePath('/admin/announcements')

  return { success: true }
}
