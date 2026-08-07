import { getAnnouncement } from '@/actions/admin/announcements'
import { AnnouncementForm } from './_components/AnnouncementForm'

export const metadata = {
  title: 'Announcements | Admin Dashboard',
}

export default async function AdminAnnouncementsPage() {
  const announcement = await getAnnouncement()

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Announcement Bar & Popup Ad</h1>
        <p className="text-sm text-stone-500 mt-1">
          Manage the scrolling text bar at the top of the storefront, plus an optional closable image ad that pops up when visitors open the site.
        </p>
      </div>

      <AnnouncementForm
        initialMessage={announcement?.message || ''}
        initialIsActive={announcement?.is_active || false}
        initialImageEnabled={announcement?.image_enabled || false}
        initialImageUrlDesktop={announcement?.image_url_desktop || null}
        initialImageUrlMobile={announcement?.image_url_mobile || null}
        initialImageLinkUrl={announcement?.image_link_url || null}
      />
    </div>
  )
}
