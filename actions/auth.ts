'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { cookies, headers } from 'next/headers'
import { sendBrevoEmail, otpEmailHtml, resetPasswordEmailHtml } from '@/lib/brevo'

export type AuthResult = {
  error?: string
  success?: boolean
}

// Resolves the live site origin for building absolute links (e.g. password
// reset emails). Prefers an explicit NEXT_PUBLIC_SITE_URL override when set,
// otherwise derives it from the incoming request so it always matches
// whatever domain the app is actually being served from (production,
// previews, etc.) instead of silently defaulting to localhost.
async function getSiteUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  }

  const headersList = await headers()
  const host = headersList.get('x-forwarded-host') ?? headersList.get('host')

  if (host) {
    const proto =
      headersList.get('x-forwarded-proto') ??
      (process.env.NODE_ENV === 'production' ? 'https' : 'http')
    return `${proto}://${host}`
  }

  return 'http://localhost:3000'
}

export async function login(
  _prevState: AuthResult,
  formData: FormData
): Promise<AuthResult> {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data?.user) {
    return { error: 'Invalid email or password' }
  }

  // Get user profile role
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle()

  const cookieStore = await cookies()
  cookieStore.set('gulshan-user-session', JSON.stringify({
    id: data.user.id,
    email: data.user.email,
    full_name: profile?.full_name || 'Customer',
    role: profile?.role || 'customer'
  }), {
    path: '/',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 // 30 days
  })

  const redirectTo = formData.get('redirect_to') as string
  revalidatePath('/', 'layout')
  redirect(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/')
}

export async function register(
  _prevState: AuthResult,
  formData: FormData
): Promise<AuthResult> {
  const supabase = await createClient()

  const fullName = formData.get('full_name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const phone = formData.get('phone') as string // optional

  if (!fullName || !email || !password) {
    return { error: 'Full name, email, and password are required' }
  }

  // 1. Create the user using the Admin API to forcefully confirm the email 
  const { createAdminClient } = await import('@/lib/supabase/admin')
  const adminAuth = createAdminClient().auth.admin

  const { data: newUser, error: createError } = await adminAuth.createUser({
    email,
    password,
    email_confirm: true, // Forces immediate verification!
    user_metadata: {
      full_name: fullName,
      phone: phone || '',
      role: 'customer',
    },
  })

  if (createError) {
    if (createError.message.includes('already been registered')) {
      return { error: 'An account with this email already exists' }
    }
    return { error: createError.message }
  }

  // Fallback profile insert in case trigger doesn't exist
  let finalProfile: any = null
  try {
    if (newUser?.user) {
      const { data: insertedProfile } = await supabase.from('profiles').insert({
        id: newUser.user.id,
        email,
        full_name: fullName,
        phone: phone || null,
        role: 'customer',
      }).select('*').single()
      finalProfile = insertedProfile
    }
  } catch (e) {
    // Suppress if trigger handled it
  }

  // 2. Sign in with standard client to establish browser sessions
  const { data: sessionData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (signInError || !sessionData?.user) {
    return { error: 'Account created but failed to log in automatically.' }
  }

  const cookieStore = await cookies()
  cookieStore.set('gulshan-user-session', JSON.stringify({
    id: sessionData.user.id,
    email: sessionData.user.email,
    full_name: finalProfile?.full_name || fullName,
    role: 'customer'
  }), {
    path: '/',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 // 30 days
  })

  const redirectTo = formData.get('redirect_to') as string
  revalidatePath('/', 'layout')
  redirect(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/')
}

export async function sendEmailOtp(
  email: string,
  mode: 'LOGIN' | 'REGISTER',
  fullName?: string
): Promise<AuthResult> {
  const supabase = await createClient()

  if (!email) {
    return { error: 'Email is required' }
  }

  if (mode === 'LOGIN') {
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (!profile) {
      return { error: 'User does not exist, first create an account' }
    }
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

  // Clean old OTPs for this email & clean all expired OTPs globally
  await supabase.from('email_otps').delete().eq('email', email)
  await supabase.from('email_otps').delete().lt('expires_at', new Date().toISOString())

  // Insert OTP record
  const { error: dbError } = await supabase
    .from('email_otps')
    .insert({
      email,
      otp,
      full_name: fullName || null,
      expires_at: expiresAt
    })

  if (dbError) {
    console.error('OTP Save DB Error:', dbError)
    return { error: 'Failed to generate verification code. Please try again.' }
  }

  const emailResult = await sendBrevoEmail({
    to: email,
    subject: 'Your Verification Code - Unbox Society',
    html: otpEmailHtml(otp),
  })

  if (emailResult.error) {
    return { error: emailResult.error }
  }

  return { success: true }
}

export async function verifyEmailOtp(
  email: string,
  otp: string,
  redirectTo?: string,
  fullName?: string,
  phone?: string
): Promise<AuthResult> {
  const supabase = await createClient()

  if (!email || !otp) {
    return { error: 'Email and OTP code are required' }
  }

  const { data: records } = await supabase
    .from('email_otps')
    .select('*')
    .eq('email', email)
    .order('created_at', { ascending: false })

  const record = records?.[0]
  if (!record) {
    return { error: 'No OTP requested for this email' }
  }

  if (record.otp !== otp) {
    return { error: 'Invalid OTP code' }
  }

  if (new Date(record.expires_at) < new Date()) {
    await supabase.from('email_otps').delete().eq('email', email)
    return { error: 'OTP has expired. Please request a new one.' }
  }

  // OTP verified, delete it
  await supabase.from('email_otps').delete().eq('email', email)

  const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  if (isMock) {
    const cookieStore = await cookies()
    cookieStore.set('mock-admin-logged-in', 'true', { path: '/' })
    
    await supabase.from('profiles').insert({
      id: 'mock-user-' + Math.random().toString(36).substring(2, 9),
      email,
      full_name: fullName || record.full_name || 'Customer',
      role: 'customer',
      phone: phone || null
    })

    revalidatePath('/', 'layout')
    redirect(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/')
  }

  // Real Supabase Auth Flow
  const { createAdminClient } = await import('@/lib/supabase/admin')
  const adminAuth = createAdminClient().auth.admin

  // Check profiles table first
  let userExists = false
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single()

  if (existingProfile) {
    userExists = true
  }

  if (!userExists) {
    try {
      const { data: userList } = await adminAuth.listUsers()
      const userData = (userList?.users as any[])?.find(u => u.email?.toLowerCase() === email.toLowerCase())
      if (userData) {
        userExists = true
      }
    } catch (e) {
      // user does not exist
    }
  }

  if (!userExists) {
    const nameToUse = fullName || record.full_name || 'Customer'
    const { data: newUser, error: createError } = await adminAuth.createUser({
      email,
      email_confirm: true,
      user_metadata: {
        full_name: nameToUse,
        role: 'customer'
      }
    })

    if (createError) {
      if (createError.message.includes('already been registered') || createError.message.includes('already exists')) {
        // User actually exists, safe to proceed
      } else {
        return { error: 'Failed to create user account: ' + createError.message }
      }
    } else {
      try {
        if (newUser?.user) {
          await supabase.from('profiles').insert({
            id: newUser.user.id,
            email,
            full_name: nameToUse,
            role: 'customer',
            phone: phone || null
          })
        }
      } catch (e) {
        // Silently catch in case database trigger handles it
      }
    }
  }

  // Custom Cookie Auth Session
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single()

  let finalProfile = profile
  if (!finalProfile) {
    try {
      const { data: userList } = await adminAuth.listUsers()
      const userData = (userList?.users as any[])?.find(u => u.email?.toLowerCase() === email.toLowerCase())
      if (userData) {
        const nameToUse = fullName || record.full_name || 'Customer'
        const { data: insertedProfile } = await supabase.from('profiles').insert({
          id: userData.id,
          email,
          full_name: nameToUse,
          role: 'customer',
          phone: phone || null
        }).select('*').single()
        finalProfile = insertedProfile
      }
    } catch (e) {
      console.error('Error fetching user fallback:', e)
    }
  }

  if (!finalProfile) {
    return { error: 'Failed to establish user profile session.' }
  }

  const cookieStore = await cookies()
  cookieStore.set('gulshan-user-session', JSON.stringify({
    id: finalProfile.id,
    email: finalProfile.email,
    full_name: finalProfile.full_name,
    role: finalProfile.role
  }), {
    path: '/',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 // 30 days
  })

  revalidatePath('/', 'layout')
  if (redirectTo === 'NO_REDIRECT') {
    return { success: true }
  }
  redirect(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/')
}

export async function adminLogin(
  _prevState: AuthResult,
  formData: FormData
): Promise<AuthResult> {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@unboxsociety.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'GmC6BfKfeCgH5!7'

  let signInRes = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  let data = signInRes.data
  let error = signInRes.error

  if (error && email.toLowerCase() === adminEmail.toLowerCase() && password === adminPassword) {
    try {
      const { createAdminClient } = await import('@/lib/supabase/admin')
      const adminClient = createAdminClient()
      
      const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { role: 'admin', full_name: 'Admin' }
      })

      if (!createError && newUser?.user) {
        const retry = await supabase.auth.signInWithPassword({ email, password })
        data = retry.data
        error = retry.error
      }
    } catch (e) {
      console.error('Failed to auto-seed admin user:', e)
    }
  }

  if (error || !data?.user) {
    return { error: error?.message || 'Invalid credentials' }
  }

  // Verify this user is actually an admin
  let { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .maybeSingle()

  if (email.toLowerCase() === adminEmail.toLowerCase()) {
    if (!profile) {
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          email: email.toLowerCase(),
          full_name: 'Admin',
          role: 'admin'
        })
        .select('*')
        .single()
      
      if (!insertError) {
        profile = newProfile
      }
    } else if (profile.role !== 'admin') {
      const { data: updatedProfile, error: updateError } = await supabase
        .from('profiles')
        .update({ role: 'admin' })
        .eq('id', data.user.id)
        .select('*')
        .single()
      
      if (!updateError) {
        profile = updatedProfile
      }
    }
  }

  if (!profile || profile.role !== 'admin') {
    await supabase.auth.signOut()
    return { error: 'You do not have admin access' }
  }

  const cookieStore = await cookies()
  cookieStore.set('gulshan-user-session', JSON.stringify({
    id: data.user.id,
    email: data.user.email,
    full_name: profile.full_name || 'Admin',
    role: 'admin'
  }), {
    path: '/',
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 // 30 days
  })

  revalidatePath('/admin', 'layout')
  redirect('/admin')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}

export async function requestPasswordReset(
  _prevState: any,
  formData: FormData
): Promise<AuthResult & { message?: string }> {
  const email = formData.get('email') as string
  if (!email) return { error: 'Email address is required.' }

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .maybeSingle()

  if (!profile) return { error: 'No account found with this email.' }

  const token = require('crypto').randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()

  // Use service role key to insert token since it is secure metadata
  const { createAdminClient } = await import('@/lib/supabase/admin')
  const admin = createAdminClient()

  // Delete previous reset tokens for this email
  await admin.from('password_reset_tokens').delete().eq('email', email)

  const { error: dbError } = await admin
    .from('password_reset_tokens')
    .insert({ token, email, expires_at: expiresAt })

  if (dbError) {
    console.error('Password reset token DB save error:', dbError)
    return { error: 'Failed to initiate password reset. Please try again.' }
  }

  const siteUrl = await getSiteUrl()
  const resetLink = `${siteUrl}/reset-password?token=${token}`
  const emailResult = await sendBrevoEmail({
    to: email,
    subject: 'Reset your Unbox Society password',
    html: resetPasswordEmailHtml(resetLink),
  })

  if (emailResult.error) return { error: emailResult.error }

  return { success: true, message: 'A password reset link has been sent to your email.' }
}

export async function resetPasswordAction(
  _prevState: any,
  formData: FormData
): Promise<AuthResult> {
  const token = formData.get('token') as string
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirm_password') as string

  if (!token) return { error: 'Invalid or missing reset token.' }
  if (!password || password.length < 6) return { error: 'Password must be at least 6 characters.' }
  if (password !== confirmPassword) return { error: 'Passwords do not match.' }

  const { createAdminClient } = await import('@/lib/supabase/admin')
  const admin = createAdminClient()

  // Retrieve token record
  const { data: record, error: tokenError } = await admin
    .from('password_reset_tokens')
    .select('*')
    .eq('token', token)
    .maybeSingle()

  if (tokenError || !record) return { error: 'Invalid or expired reset link.' }

  const isExpired = new Date(record.expires_at).getTime() < Date.now()
  if (isExpired) {
    await admin.from('password_reset_tokens').delete().eq('token', token)
    return { error: 'Reset link has expired. Please request a new one.' }
  }

  // Update user password in Auth
  const adminAuth = admin.auth.admin
  const { data: userList } = await adminAuth.listUsers()
  const user = userList?.users.find((u: any) => u.email?.toLowerCase() === record.email.toLowerCase())

  if (!user) return { error: 'User account not found.' }

  const { error: updateError } = await adminAuth.updateUserById(user.id, { password })
  if (updateError) {
    console.error('Password update auth error:', updateError)
    return { error: 'Failed to update password: ' + updateError.message }
  }

  // Clean up token
  await admin.from('password_reset_tokens').delete().eq('token', token)

  return { success: true }
}

