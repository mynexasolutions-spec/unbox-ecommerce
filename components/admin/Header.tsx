import { createClient } from '@/lib/supabase/server'
import { LogOut, User } from 'lucide-react'
import { logout } from '@/actions/auth'
import MobileMenuButton from '@/components/admin/MobileMenuButton'

export default async function AdminHeader() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <header className="h-16 bg-[#FFF5F7] border-b border-[#FFE3E8] flex items-center justify-between px-3 sm:px-6 shrink-0 gap-2">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <MobileMenuButton />
        <h2 className="text-base sm:text-lg font-semibold text-ink truncate">
          Admin Dashboard
        </h2>
        <a
          href="/"
          className="hidden sm:flex text-xs font-semibold text-gold hover:text-gold-light border border-gold/30 hover:border-gold/50 bg-gold/5 hover:bg-gold/10 px-3.5 py-1.5 rounded-full transition-all items-center gap-1 shadow-sm"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          View Site
        </a>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {/* Admin info */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#FFF0F2] border border-gold/20 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-gold" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-ink leading-tight">
              {user?.email || 'Admin'}
            </p>
            <p className="text-xs text-ink/40">Administrator</p>
          </div>
        </div>

        {/* Logout */}
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-lg text-sm text-ink/65 hover:text-red-400 hover:bg-red-950/20 transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </form>
      </div>
    </header>
  )
}
