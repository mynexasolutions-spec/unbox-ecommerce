'use client'

import { useTransition, useState, useActionState } from 'react'
import { adminLogin, type AuthResult } from '@/actions/auth'
import { Eye, EyeOff, Shield } from 'lucide-react'

export default function AdminLoginPage() {
  const [state, formAction] = useActionState<AuthResult, FormData>(
    adminLogin,
    {}
  )
  const [pending, startTransition] = useTransition()
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFF5F7] to-[#FFE3E8] relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-80 h-80 bg-gold/15 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-gold/15 rounded-full blur-[140px] animate-pulse" />
      </div>
 
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="backdrop-blur-md bg-white/80 rounded-3xl border border-cream-line/80 p-8 shadow-[0_25px_60px_-15px_rgba(255,94,132,0.12)]">
          {/* Admin branding */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-gold/10 border border-gold/30 rounded-xl mb-4 shadow-[0_0_15px_rgba(255,94,132,0.2)]">
              <Shield className="w-6 h-6 text-gold drop-shadow-[0_0_6px_rgba(255,94,132,0.6)]" />
            </div>
            <h1 className="font-display font-extrabold text-2xl tracking-wide">
              <span className="gradient-gold-text drop-shadow-[0_0_20px_rgba(255,94,132,0.2)]">Admin Dashboard</span>
            </h1>
            <p className="text-ink/60 mt-1.5 text-xs font-semibold uppercase tracking-wider">
              Unbox Society — Management Portal
            </p>
          </div>
 
          {/* Error message */}
          {state.error && (
            <div className="mb-6 p-3 rounded-xl bg-red-950/40 border border-red-900/40 text-red-400 text-sm flex items-start gap-2">
              <span className="font-semibold mt-0.5">Error:</span>
              <p>{state.error}</p>
            </div>
          )}
 
          {/* Login Form */}
          <form
            action={(formData) => startTransition(() => formAction(formData))}
            className="space-y-5"
          >
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-ink/80 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@unboxsociety.com"
                className="w-full px-4 py-3 rounded-xl border border-cream-line bg-cream text-ink placeholder:text-ink/30 focus:outline-none focus:border-gold transition-colors duration-200"
              />
            </div>
 
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-ink/80 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-cream-line bg-cream text-ink placeholder:text-ink/30 focus:outline-none focus:border-gold transition-colors duration-200 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink/75 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4.5 h-4.5" />
                  ) : (
                    <Eye className="w-4.5 h-4.5" />
                  )}
                </button>
              </div>
            </div>
 
            <button
              type="submit"
              disabled={pending}
              className="group relative overflow-hidden w-full h-[52px] rounded-xl bg-gold text-cream text-[13px] sm:text-sm font-black hover:bg-gold-light transition-all duration-300 shadow-md shadow-gold/10 hover:shadow-gold/25 flex items-center justify-center gap-2 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {pending ? (
                <div className="w-5 h-5 border-2 border-cream/30 border-t-cream rounded-full animate-spin" />
              ) : (
                <>
                  <Shield className="w-4.5 h-4.5 text-cream" />
                  Access Dashboard
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
