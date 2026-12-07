import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { api, authApi, ApiError } from '@/lib/api'
import type { CurrentUser } from '@/lib/api'
import { DEMO_PERSONAS } from '@/lib/demoSession'
import {
  BookOpen,
  Video,
  Users,
  Bell,
  BarChart2,
  Clock,
  Shield,
  Sparkles,
  UserCheck,
  GraduationCap,
  HeartHandshake,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react'

interface LoginViewProps {
  onLogin: (user: CurrentUser) => void
}

const FEATURE_PILLS = [
  { icon: Video, label: 'লাইভ অনলাইন ক্লাস' },
  { icon: BookOpen, label: 'হিফজ ও সবক হাজিরা' },
  { icon: Users, label: 'অভিভাবক পোর্টাল' },
  { icon: BarChart2, label: 'অগ্রগতি খাতা' },
  { icon: Bell, label: 'জরুরি নোটিফিকেশন' },
  { icon: Clock, label: 'ঢাকা সময় শিডিউল' },
  { icon: Shield, label: 'রোল অ্যাক্সেস' },
]

// Demo quick-login bar is only shown in local DEV mode or when explicitly enabled via ?demo=1
const SHOW_DEMO_QUICK_LOGIN =
  Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV) ||
  (typeof window !== 'undefined' &&
    (window.location.search.includes('demo=1') || window.location.search.includes('demo=admin')))

export default function LoginView({ onLogin }: LoginViewProps) {
  const [mode, setMode] = useState<'login' | 'reset'>(() => {
    if (typeof window !== 'undefined' && window.location.hash.includes('reset-password')) {
      return 'reset'
    }
    return 'login'
  })

  // Login state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Reset password state
  const [resetToken, setResetToken] = useState(() => {
    if (typeof window === 'undefined') return ''
    const params = new URLSearchParams(window.location.search)
    return params.get('reset_token') || ''
  })
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetSuccess, setResetSuccess] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('অনুগ্রহ করে আপনার ইমেইল এবং পাসওয়ার্ড লিখুন।')
      return
    }
    setLoading(true)
    try {
      const user = await authApi.login(email.trim(), password)
      onLogin(user)
    } catch (err: unknown) {
      // Never bypass 401 Invalid login; only show clear error
      if (err instanceof ApiError && err.status === 401) {
        setError('ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।')
        return
      }
      if (err instanceof ApiError && err.status === 429) {
        setError('অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।')
        return
      }
      setError(
        err instanceof Error && !err.message.includes('HTML')
          ? err.message
          : 'সার্ভারের সাথে সংযোগ পাওয়া যাচ্ছে না। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleResetSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setResetSuccess('')
    if (!resetToken.trim()) {
      setError('অ্যাডমিন প্রদত্ত রিসেট টোকেনটি লিখুন।')
      return
    }
    if (newPassword.length < 12) {
      setError('নতুন পাসওয়ার্ড কমপক্ষে ১২ অক্ষরের হতে হবে।')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি।')
      return
    }
    setLoading(true)
    try {
      await api.post('/password/reset', {
        token: resetToken.trim(),
        password: newPassword,
      })
      setResetSuccess('পাসওয়ার্ড সফলভাবে সেট করা হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।')
      setResetToken('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => {
        setMode('login')
        setResetSuccess('')
      }, 2200)
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'রিসেট টোকেনটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে।'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* ── LEFT: Brand panel ─────────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 bg-royal-gradient text-white">
        {/* Logo */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-md bg-white/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-lg leading-tight">IOM Itqaan Academy</p>
              <p className="text-xs text-white/70">Online Academy Management</p>
            </div>
          </div>
        </div>

        {/* Tagline */}
        <div>
          <h1 className="text-4xl font-black leading-tight mb-4">
            দারুল উলূম ও ইসলামিক
            <br />
            একাডেমি ব্যবস্থাপনা
          </h1>
          <p className="text-white/80 text-base mb-10 leading-relaxed">
            মারকায ও মক্তবের হিফজ সবক, প্রতিদিনের উপস্থিতি এবং অভিভাবক যোগাযোগের সমন্বিত পোর্টাল।
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2.5">
            {FEATURE_PILLS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-md text-xs font-semibold"
              >
                <Icon className="w-3.5 h-3.5 opacity-90" />
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-white/50">
          Asia/Dhaka timezone · Secure · Role-based access
        </p>
      </div>

      {/* ── RIGHT: Login / Reset form ─────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-bg overflow-y-auto">
        <div className="w-full max-w-md my-auto">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-6 lg:hidden">
            <div className="w-10 h-10 rounded-md bg-primary-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-700" />
            </div>
            <div>
              <p className="font-bold text-lg text-heading">IOM Itqaan Academy</p>
              <p className="text-xs text-muted">স্মার্ট অনলাইন মাদ্রাসা ম্যানেজমেন্ট</p>
            </div>
          </div>

          <div className="bg-surface rounded-lg border border-border shadow-sm p-6 sm:p-8">
            {mode === 'login' ? (
              <>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-black text-heading">লগইন করুন</h2>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    একাডেমিক পোর্টাল
                  </span>
                </div>
                <p className="text-xs text-muted mb-6">
                  প্রতিষ্ঠান থেকে প্রদত্ত আপনার ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <Input
                    label="ইমেইল অ্যাড্রেস"
                    type="email"
                    placeholder="name@iom-itqaan.edu.bd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    autoFocus
                  />

                  <div className="relative">
                    <Input
                      label="পাসওয়ার্ড"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-[31px] text-muted hover:text-heading cursor-pointer p-0.5"
                      title={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {error && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-md p-3 leading-relaxed">
                      {error}
                    </div>
                  )}

                  <Button type="submit" size="lg" className="w-full mt-1 cursor-pointer font-bold rounded-md" loading={loading}>
                    সাইন ইন
                  </Button>
                </form>

                <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-border/60">
                  <span className="text-muted">অ্যাকাউন্ট নেই? অফিস থেকে সংগ্রহ করুন</span>
                  <button
                    type="button"
                    onClick={() => {
                      setError('')
                      setMode('reset')
                    }}
                    className="font-semibold text-primary-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> পাসওয়ার্ড সেট / রিসেট
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-black text-heading">পাসওয়ার্ড সেট / রিসেট</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setError('')
                      setResetSuccess('')
                      setMode('login')
                    }}
                    className="text-xs font-semibold text-primary-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> লগইনে ফিরুন
                  </button>
                </div>
                <p className="text-xs text-muted mb-5">
                  অ্যাডমিনের কাছ থেকে পাওয়া রিসেট টোকেনটি বসিয়ে নতুন পাসওয়ার্ড (কমপক্ষে ১২ অক্ষর) সেট করুন
                </p>

                <form onSubmit={handleResetSubmit} className="flex flex-col gap-3.5">
                  <Input
                    label="রিসেট টোকেন"
                    type="text"
                    placeholder="অ্যাডমিন প্রদত্ত টোকেন পেস্ট করুন"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    autoFocus
                  />
                  <Input
                    label="নতুন পাসওয়ার্ড (১২+ অক্ষর)"
                    type="password"
                    placeholder="••••••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <Input
                    label="পাসওয়ার্ড নিশ্চিত করুন"
                    type="password"
                    placeholder="••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />

                  {error && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-md p-3 leading-relaxed">
                      {error}
                    </div>
                  )}

                  {resetSuccess && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-md p-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{resetSuccess}</span>
                    </div>
                  )}

                  <Button type="submit" size="lg" className="w-full mt-1 cursor-pointer font-bold rounded-md" loading={loading}>
                    নতুন পাসওয়ার্ড সংরক্ষণ করুন
                  </Button>
                </form>
              </>
            )}

            {/* Quick Demo Access Bar (Local DEV / ?demo=1 only) */}
            {SHOW_DEMO_QUICK_LOGIN && mode === 'login' && (
              <div className="mt-6 pt-5 border-t border-border">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-primary-600" />
                    ১-ক্লিক ডেমো একাউন্ট (টেস্টিং মোড)
                  </span>
                  <span className="text-[10px] text-muted">পাসওয়ার্ড প্রয়োজন নেই</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onLogin(DEMO_PERSONAS.central_admin)}
                    className="flex flex-col items-start p-2.5 rounded-md border border-blue-200 bg-blue-50/70 hover:bg-blue-100/80 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Shield className="w-3.5 h-3.5 text-blue-700" />
                      <span className="text-xs font-bold text-blue-900">সুপার অ্যাডমিন</span>
                    </div>
                    <span className="text-[10px] text-blue-800 line-clamp-1">মো. রফিকুল ইসলাম</span>
                    <span className="text-[9px] text-blue-600 font-medium">আইটি ও পলিসি কন্ট্রোল</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLogin(DEMO_PERSONAS.zimmadar)}
                    className="flex flex-col items-start p-2.5 rounded-md border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="text-xs font-bold text-emerald-900">হিফজ যিম্মাদার</span>
                    </div>
                    <span className="text-[10px] text-emerald-800 line-clamp-1">আবু বকর সিদ্দিক</span>
                    <span className="text-[9px] text-emerald-600 font-medium">সবক অডিট ও ফি স্থগিত</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLogin(DEMO_PERSONAS.teacher)}
                    className="flex flex-col items-start p-2.5 rounded-md border border-purple-200 bg-purple-50/70 hover:bg-purple-100/80 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <GraduationCap className="w-3.5 h-3.5 text-purple-700" />
                      <span className="text-xs font-bold text-purple-900">মুয়াল্লিম / শিক্ষক</span>
                    </div>
                    <span className="text-[10px] text-purple-800 line-clamp-1">মুফতী তারেক মনোয়ার</span>
                    <span className="text-[9px] text-purple-600 font-medium">লাইভ ক্লাস ও রিপোর্ট</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLogin(DEMO_PERSONAS.guardian_primary)}
                    className="flex flex-col items-start p-2.5 rounded-md border border-amber-200 bg-amber-50/70 hover:bg-amber-100/80 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <HeartHandshake className="w-3.5 h-3.5 text-amber-700" />
                      <span className="text-xs font-bold text-amber-900">অভিভাবক</span>
                    </div>
                    <span className="text-[10px] text-amber-800 line-clamp-1">আনিসুর রহমান</span>
                    <span className="text-[9px] text-amber-600 font-medium">সন্তানের অগ্রগতি ও ফি</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-muted mt-5">
            IOM Itqaan Academy · All times in Asia/Dhaka (BD) timezone
          </p>
        </div>
      </div>
    </div>
  )
}
