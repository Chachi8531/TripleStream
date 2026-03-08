'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

export default function EditProfileModal({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false)
  const [fullName, setFullName] = useState(profile.full_name ?? '')
  const [bio, setBio] = useState(profile.bio ?? '')
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName || null, bio: bio || null, avatar_url: avatarUrl || null })
      .eq('id', profile.id)
    if (error) {
      setError(error.message)
    } else {
      setOpen(false)
      router.refresh()
    }
    setSaving(false)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="px-6 py-2 rounded-xl text-sm font-semibold bg-[#1A1A18] border border-[#2A2518] text-[#F5EDD8] hover:bg-[#2A2518] transition-colors"
      >
        Edit Profile
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111110] border border-[#2A2518] rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-[#F5EDD8]">Edit Profile</h2>
              <button onClick={() => setOpen(false)} className="text-[#887766] hover:text-[#F5EDD8] transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={save} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#887766] mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-[#09090A] border border-[#2A2518] rounded-xl px-4 py-3 text-[#F5EDD8] placeholder-[#554433] text-sm focus:outline-none focus:border-[#C9973C] transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#887766] mb-1.5">Bio</label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Tell the world about yourself..."
                  rows={3}
                  maxLength={200}
                  className="w-full bg-[#09090A] border border-[#2A2518] rounded-xl px-4 py-3 text-[#F5EDD8] placeholder-[#554433] text-sm focus:outline-none focus:border-[#C9973C] transition-colors resize-none"
                />
                <p className="text-xs text-[#554433] mt-1 text-right">{bio.length}/200</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#887766] mb-1.5">Avatar URL</label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={e => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#09090A] border border-[#2A2518] rounded-xl px-4 py-3 text-[#F5EDD8] placeholder-[#554433] text-sm focus:outline-none focus:border-[#C9973C] transition-colors"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 py-3 rounded-xl text-sm font-medium bg-[#1A1A18] text-[#887766] hover:text-[#F5EDD8] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl text-sm font-medium bg-[#C9973C] hover:bg-[#D4A840] disabled:opacity-50 text-white transition-colors"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
