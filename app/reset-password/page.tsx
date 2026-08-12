"use client";

import React, { useState, useTransition, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { resetPasswordAction } from "@/actions/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Loader2, Lock, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append("token", token);
      formData.append("password", password);
      formData.append("confirm_password", confirmPassword);

      const res = await resetPasswordAction(null, formData);
      if (res?.error) {
        setError(res.error);
      } else {
        setSuccess("Password reset successful! You can now log in with your new password.");
      }
    });
  };

  return (
    <div className="max-w-md w-full mx-auto bg-cream-deep p-8 sm:p-10 rounded-3xl border border-gold/20 shadow-soft animate-fade-in">
      <div className="relative mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-gold/20 bg-gold/5 shadow-[0_0_15px_rgba(255,94,132,0.1)]">
        <ShieldCheck className="h-6 w-6 text-gold" />
      </div>

      <h1 className="text-center font-display text-2xl sm:text-3xl font-bold text-ink mb-2">Set New Password</h1>
      <p className="text-center text-sm text-ink/65 mb-8 font-light">Choose a secure password for your account.</p>

      {success ? (
        <div className="space-y-4">
          <div className="p-4 bg-green-50 text-green-600 rounded-2xl border border-green-100 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="font-semibold">{success}</p>
          </div>
          <a
            href="/login"
            className="w-full py-3 bg-gold text-white rounded-xl font-bold hover:bg-gold-light transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(255,94,132,0.25)]"
          >
            Go to Login
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      ) : !token ? (
        <div className="space-y-4">
          <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 flex items-start gap-2">
            <span className="font-bold mt-0.5">Error:</span>
            <p className="font-semibold">This reset link is missing or invalid. Please request a new password reset.</p>
          </div>
          <a
            href="/login"
            className="w-full py-3 bg-cream border border-cream-line text-ink rounded-xl font-bold hover:bg-white transition-all duration-300 flex items-center justify-center"
          >
            Back to Login
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-sm border border-rose-100 flex items-start gap-2">
              <span className="font-bold mt-0.5">Oops!</span>
              <p className="font-semibold">{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="reset_password" className="block text-sm font-semibold text-ink/70 mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                id="reset_password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-cream-line bg-cream text-ink focus:outline-none focus:border-gold transition-colors font-medium"
                placeholder="••••••••"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
            </div>
          </div>

          <div>
            <label htmlFor="confirm_reset_password" className="block text-sm font-semibold text-ink/70 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirm_reset_password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-cream-line bg-cream text-ink focus:outline-none focus:border-gold transition-colors font-medium"
                placeholder="••••••••"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full py-3 px-4 bg-gold text-white rounded-xl font-bold hover:bg-gold-light transition-colors duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-4 shadow-[0_4px_15px_rgba(255,94,132,0.25)]"
          >
            {pending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Update Password
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-cream flex flex-col justify-center py-20 px-5">
        <Suspense fallback={
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-gold" />
          </div>
        }>
          <ResetPasswordForm />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
