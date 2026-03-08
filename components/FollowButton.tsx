'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface FollowButtonProps {
  currentUserId: string
  targetUserId: string
  isFollowing: boolean
  onFollowChange?: (following: boolean) => void
}

export default function FollowButton({ currentUserId, targetUserId, isFollowing, onFollowChange }: FollowButtonProps) {
  const [following, setFollowing] = useState(isFollowing)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function toggle() {
    if (loading) return
    setLoading(true)
    if (following) {
      setFollowing(false)
      onFollowChange?.(false)
      await supabase.from('follows').delete().eq('follower_id', currentUserId).eq('following_id', targetUserId)
    } else {
      setFollowing(true)
      onFollowChange?.(true)
      await supabase.from('follows').insert({ follower_id: currentUserId, following_id: targetUserId })
    }
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${
        following
          ? 'bg-[#2A2518] text-[#887766] hover:bg-red-500/20 hover:text-red-400 border border-[#2A2518]'
          : 'bg-[#C9973C] hover:bg-[#D4A840] text-white'
      } disabled:opacity-50`}
    >
      {following ? 'Following' : 'Follow'}
    </button>
  )
}
