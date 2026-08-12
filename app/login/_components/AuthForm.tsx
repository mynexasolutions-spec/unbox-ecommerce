"use client";

import React, { useState, useTransition } from "react";
import { login, sendEmailOtp, verifyEmailOtp, requestPasswordReset } from "@/actions/auth";
import { Loader2, User, Mail, ArrowRight, Lock, Check, Phone, ShieldCheck, KeyRound, Eye, EyeOff } from "lucide-react";

export default function AuthForm({ redirectTo }: { redirectTo?: string }) {
  const [mode, setMode] = useState<"LOGIN" | "REGISTER" | "FORGOT" | "OTP_VERIFY">("LOGIN");
  
  // Input fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "FORGOT" && !email) {
      setError("Please enter your email address.");
      return;
    }

    if (mode === "OTP_VERIFY" && !otpCode) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    if ((mode === "LOGIN" || mode === "REGISTER") && (!email || !password)) {
      setError("Please enter all required fields.");
      return;
    }

    if (mode === "REGISTER" && (!fullName || !phone)) {
      setError("Please enter your name and phone number to register.");
      return;
    }

    startTransition(async () => {
      try {
        if (mode === "REGISTER") {
          // Check if email already registered — auto-switch to login
          const checkRes = await sendEmailOtp(email, "LOGIN");
          if (checkRes?.error && checkRes.error.includes("does not exist")) {
            // Email not registered → proceed to send OTP
            const res = await sendEmailOtp(email, "REGISTER", fullName);
            if (res?.error) {
              setError(res.error);
            } else {
              setSuccess(`Verification code sent to ${email}. Please check your inbox.`);
              setMode("OTP_VERIFY");
            }
          } else {
            // Email already registered → prompt to login
            setError("This email is already registered. Please login instead.");
            setMode("LOGIN");
          }
        } else if (mode === "OTP_VERIFY") {
          // Verify registration OTP and create account
          // Correct arg order: (email, otp, redirectTo?, fullName?, phone?)
          const res = await verifyEmailOtp(email, otpCode, redirectTo || "/", fullName, phone);
          if (res?.error) {
            setError(res.error);
          } else {
            setSuccess("Verification successful! Logging you in...");
            window.location.href = redirectTo || "/";
          }
        } else if (mode === "FORGOT") {
          // Send forgot password email
          const formData = new FormData();
          formData.append("email", email);
          const res = await requestPasswordReset(null, formData);
          if (res?.error) {
            setError(res.error);
          } else {
            setSuccess(res?.message || "Reset link has been sent to your email!");
          }
        } else {
          // Standard login
          const formData = new FormData();
          formData.append("email", email);
          formData.append("password", password);
          formData.append("redirect_to", redirectTo || "/");
          
          const res = await login({} as any, formData);
          if (res?.error) {
            setError(res.error);
          } else {
            setSuccess("Log in successful!");
          }
        }
      } catch (err: any) {
        if (err.message === "NEXT_REDIRECT" || err.digest?.startsWith("NEXT_REDIRECT")) {
          throw err;
        }
        setError(err.message || "An unexpected error occurred. Please try again.");
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Alert Messages */}
      {error && (
        <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-sm border border-rose-100 flex items-start gap-2">
          <span className="font-bold mt-0.5">Oops!</span> 
          <p className="font-semibold">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-50 text-green-600 rounded-xl text-sm border border-green-100 flex items-start gap-2">
          <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p className="font-semibold">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "REGISTER" && (
          <>
            <div>
              <label htmlFor="auth_name" className="block text-sm font-semibold text-ink/70 mb-1">
                Full Name
              </label>
              <div className="relative">
                <input
                  id="auth_name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-cream-line bg-cream text-ink focus:outline-none focus:border-gold transition-colors font-medium"
                  placeholder="e.g. Rahul"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
              </div>
            </div>

            <div>
              <label htmlFor="auth_phone" className="block text-sm font-semibold text-ink/70 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <input
                  id="auth_phone"
                  type="text"
                  required
                  maxLength={10}
                  pattern="\d{10}"
                  title="Please enter exactly 10 digits"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-cream-line bg-cream text-ink focus:outline-none focus:border-gold transition-colors font-medium"
                  placeholder="9876543210"
                />
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
              </div>
            </div>
          </>
        )}

        {mode === "OTP_VERIFY" && (
          <div>
            <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-gold/20 bg-gold/5 shadow-[0_0_15px_rgba(255,94,132,0.1)]">
              <KeyRound className="h-6 w-6 text-gold" />
            </div>
            <p className="text-center text-sm text-ink/60 mb-4 font-medium">
              We have sent a verification code to <span className="text-ink font-bold">{email}</span>. Please enter it below.
            </p>
            <label htmlFor="auth_otp" className="block text-sm font-semibold text-ink/70 mb-1 text-center">
              Enter 6-Digit Verification Code
            </label>
            <div className="relative">
              <input
                id="auth_otp"
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                title="6-digit code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                className="w-full text-center tracking-[0.6em] text-2xl font-bold py-3.5 rounded-xl border border-cream-line bg-cream text-ink focus:outline-none focus:border-gold transition-colors"
                placeholder="000000"
              />
              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/30" />
            </div>
          </div>
        )}

        {mode !== "OTP_VERIFY" && (
          <div>
            <label htmlFor="auth_email" className="block text-sm font-semibold text-ink/70 mb-1">
              Email Address
            </label>
            <div className="relative">
              <input
                id="auth_email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-cream-line bg-cream text-ink focus:outline-none focus:border-gold transition-colors font-medium"
                placeholder="you@example.com"
              />
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
            </div>
          </div>
        )}

        {(mode === "LOGIN" || mode === "REGISTER") && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="auth_password" className="block text-sm font-semibold text-ink/70">
                Password
              </label>
              {mode === "LOGIN" && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("FORGOT");
                    setError("");
                    setSuccess("");
                  }}
                  className="text-xs font-semibold text-ink/60 hover:text-gold transition-colors"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                id="auth_password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 rounded-xl border border-cream-line bg-cream text-ink focus:outline-none focus:border-gold transition-colors font-medium"
                placeholder="••••••••"
              />
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/30 hover:text-ink/60 transition-colors p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full py-3 px-4 bg-gold text-white rounded-xl font-bold hover:bg-gold-light transition-colors duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-4 shadow-[0_4px_15px_rgba(255,94,132,0.25)]"
        >
          {pending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              {mode === "LOGIN" && "Sign In"}
              {mode === "REGISTER" && "Send Verification Code"}
              {mode === "OTP_VERIFY" && "Verify & Register"}
              {mode === "FORGOT" && "Send Reset Link"}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Switch mode links */}
      <div className="pt-4 border-t border-cream-line text-center">
        <p className="text-sm text-ink/70">
          {mode === "FORGOT" || mode === "OTP_VERIFY"
            ? "Go back to account page?"
            : mode === "LOGIN"
            ? "Don't have an account?"
            : "Already have an account?"}
        </p>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "REGISTER" || mode === "FORGOT" || mode === "OTP_VERIFY" ? "LOGIN" : "REGISTER");
            setError("");
            setSuccess("");
          }}
          className="mt-1 font-semibold text-ink hover:text-gold transition-colors underline underline-offset-4 font-body"
        >
          {mode === "FORGOT" || mode === "OTP_VERIFY"
            ? "Sign In Page"
            : mode === "LOGIN"
            ? "Create an Account"
            : "Login Here"}
        </button>
      </div>
    </div>
  );
}
