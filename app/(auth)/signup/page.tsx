'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username.toLowerCase())
      .single()

    if (existing) {
      setError('Username is already taken.')
      setLoading(false)
      return
    }

    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username: username.toLowerCase(), full_name: fullName } },
    })

    if (signupError) {
      setError(signupError.message)
      setLoading(false)
      return
    }

    if (data.user) {
      await supabase.from('profiles').insert({
        user_id: data.user.id,
        username: username.toLowerCase(),
        full_name: fullName || null,
      })
      if (data.session) {
        router.push('/')
        router.refresh()
      } else {
        setSuccess(true)
      }
    }

    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#09090A] flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">📬</div>
          <h2 className="text-xl font-bold text-[#F5EDD8] mb-2">Check your email</h2>
          <p className="text-[#887766] text-sm">We sent you a confirmation link. Click it to activate your account.</p>
          <Link href="/login" className="inline-block mt-6 text-[#E8B84B] hover:text-[#F0CC6A] text-sm">
            Back to login →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#09090A] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-gradient-to-br from-amber-950/20 via-transparent to-yellow-950/10 pointer-events-none" />

      <div className="w-full max-w-sm relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#C9973C] to-[#8B6914] mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <polygon points="7,4 20,12 7,20" fill="white" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold gradient-text">TripleStream</h1>
          <p className="text-[#887766] text-sm mt-1">Create your account</p>
        </div>

        <div className="bg-[#111110] border border-[#2A2518] rounded-2xl p-8">
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#887766] mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value.replace(/[^a-z0-9_]/gi, ''))}
                  placeholder="cooluser"
                  required
                  minLength={3}
                  maxLength={20}
                  className="w-full bg-[#09090A] border border-[#2A2518] rounded-xl px-3 py-3 text-[#F5EDD8] placeholder-[#554433] text-sm focus:outline-none focus:border-[#C9973C] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#887766] mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full bg-[#09090A] border border-[#2A2518] rounded-xl px-3 py-3 text-[#F5EDD8] placeholder-[#554433] text-sm focus:outline-none focus:border-[#C9973C] transition-colors"
                />
              </div>
            </div>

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
                minLength={6}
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
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[#887766] mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-[#E8B84B] hover:text-[#F0CC6A] font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
