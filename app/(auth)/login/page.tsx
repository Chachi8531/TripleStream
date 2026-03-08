'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const configured =
    typeof window !== 'undefined' &&
    !!(process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith('http'))

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
    } else {
      router.push('/')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#09090A] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-gradient-to-br from-amber-950/20 via-transparent to-yellow-950/10 pointer-events-none" />

      <div className="w-full max-w-sm relative">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#C9973C] to-[#8B6914] mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <polygon points="7,4 20,12 7,20" fill="white" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold gradient-text">TripleStream</h1>
          <p className="text-[#887766] text-sm mt-1">Sign in to your account</p>
        </div>

        <div className="bg-[#111110] border border-[#2A2518] rounded-2xl p-8">
          {!configured && (
            <div className="mb-4 bg-[#C9973C]/10 border border-[#C9973C]/20 rounded-xl px-4 py-3 text-[#E8B84B] text-xs">
              Supabase not configured — go to <code>/</code> for setup instructions.
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#887766] mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-[#09090A] border border-[#2A2518] rounded-xl px-4 py-3 text-[#F5EDD8] placeholder-[#554433] text-sm focus:outline-none focus:border-[#C9973C] transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#887766] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#09090A] border border-[#2A2518] rounded-xl px-4 py-3 text-[#F5EDD8] placeholder-[#554433] text-sm focus:outline-none focus:border-[#C9973C] transition-colors"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#C9973C] hover:bg-[#D4A840] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-semibold text-sm transition-all"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#887766] mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-[#E8B84B] hover:text-[#F0CC6A] font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
