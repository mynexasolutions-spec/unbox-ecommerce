'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderTree,
  Package,
  Users,
  ShoppingCart,
  MessageSquare,
  Images,
  Megaphone,
  Settings,
  ChevronLeft,
  ChevronRight,
  Star,
  User,
  Truck,
  Tag,
  X,
  Globe,
} from 'lucide-react'
import { useState } from 'react'
import { useAdminSidebar } from '@/context/AdminSidebarContext'

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Homepage Customizer', href: '/admin/homepage-customization', icon: Images },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Reviews', href: '/admin/reviews', icon: Star },
  { label: 'Inquiries', href: '/admin/inquiries', icon: MessageSquare },
  { label: 'Announcements', href: '/admin/announcements', icon: Megaphone },
  { label: 'Global FAQs', href: '/admin/settings/faqs', icon: Settings },
  { label: 'Shipping Settings', href: '/admin/settings/shipping', icon: Truck },
  { label: 'Manage Coupons', href: '/admin/settings/coupons', icon: Tag },
  { label: 'Manage Profile', href: '/admin/settings/profile', icon: User },
  { label: 'Site Contact & Social', href: '/admin/settings/site-info', icon: Globe },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const { mobileOpen, setMobileOpen } = useAdminSidebar()

  const navList = (
    <>
      {/* Brand */}
      <div className="h-16 flex items-center px-4 border-b border-[#FFE3E8] shrink-0">
        {/* Logo icon */}
        <div className="w-9 h-9 bg-gradient-to-br from-gold to-gold-light rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-gold/20">
          <span className="text-white font-black text-sm">U</span>
        </div>

        {/* Title — hidden when desktop-collapsed */}
        {!collapsed && (
          <div className="overflow-hidden flex-1 ml-3">
            <p className="text-ink font-semibold text-sm leading-tight truncate">Unbox Society</p>
            <p className="text-ink/40 text-xs truncate">Admin Panel</p>
          </div>
        )}

        {/* ✕ Close button — mobile only, always visible */}
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden flex items-center justify-center ml-auto w-8 h-8 rounded-lg bg-stone-100 hover:bg-red-50 text-stone-500 hover:text-red-500 transition-colors shrink-0"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-gold/10 text-gold font-semibold shadow-[0_4px_12px_rgba(255,94,132,0.08)]'
                  : 'text-ink/75 hover:text-gold hover:bg-gold/5'
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  isActive ? 'text-gold' : 'text-ink/40 group-hover:text-gold/80'
                }`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Collapse toggle — desktop only */}
      <div className="p-3 border-t border-[#FFE3E8] hidden md:block shrink-0">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-ink/50 hover:text-gold hover:bg-gold/5 transition-all duration-200 text-sm"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* ── MOBILE: dark backdrop ── */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 bg-black/50 z-[60] transition-opacity duration-300 md:hidden ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* ── MOBILE: slide-in drawer ── */}
      <div
        className={`fixed top-0 left-0 h-full w-72 max-w-[85vw] z-[70] bg-[#FFF5F7] border-r border-[#FFE3E8] flex flex-col shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {navList}
      </div>

      {/* ── DESKTOP: static sidebar ── */}
      <aside
        className={`hidden md:flex flex-col shrink-0 h-full bg-[#FFF5F7] border-r border-[#FFE3E8] transition-all duration-300 ease-in-out ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {navList}
      </aside>
    </>
  )
}
