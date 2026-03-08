'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

interface UserCardProps {
  profile: Profile
  currentUserId: string
}

export default function UserCard({ profile, currentUserId }: UserCardProps) {
  const [following, setFollowing] = useState(profile.is_following ?? false)
  const [followersCount, setFollowersCount] = useState(profile.followers_count ?? 0)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const isSelf = profile.user_id === currentUserId

  async function toggleFollow() {
    if (loading || isSelf) return
    setLoading(true)
    if (following) {
      setFollowing(false)
      setFollowersCount(c => c - 1)
      await supabase.from('follows').delete().eq('follower_id', currentUserId).eq('following_id', profile.user_id)
    } else {
      setFollowing(true)
      setFollowersCount(c => c + 1)
      await supabase.from('follows').insert({ follower_id: currentUserId, following_id: profile.user_id })
    }
    setLoading(false)
  }

  return (
    <div className="bg-[#111110] border border-[#2A2518] rounded-2xl p-5 flex flex-col items-center gap-3 hover-lift">
      <Link href={`/profile/${profile.username}`}>
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#C9973C] to-[#8B6914] overflow-hidden flex items-center justify-center ring-2 ring-[#2A2518] hover:ring-[#C9973C] transition-all">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" />
          ) : (
            <span className="text-white text-xl font-bold">{profile.username[0].toUpperCase()}</span>
          )}
        </div>
      </Link>

      <div className="text-center min-w-0 w-full">
        <Link href={`/profile/${profile.username}`} className="font-semibold text-[#F5EDD8] hover:text-[#E8B84B] transition-colors block truncate">
          {profile.full_name || profile.username}
        </Link>
        <p className="text-sm text-[#887766] truncate">@{profile.username}</p>
        {profile.bio && (
          <p className="text-xs text-[#887766] mt-1 line-clamp-2">{profile.bio}</p>
        )}
      </div>

      <div className="flex gap-4 text-center">
        <div>
          <p className="text-sm font-bold text-[#F5EDD8]">{followersCount}</p>
          <p className="text-xs text-[#887766]">followers</p>
        </div>
        <div>
          <p className="text-sm font-bold text-[#F5EDD8]">{profile.following_count ?? 0}</p>
          <p className="text-xs text-[#887766]">following</p>
        </div>
      </div>

      {!isSelf && (
        <button
          onClick={toggleFollow}
          disabled={loading}
          className={`w-full py-2 rounded-xl text-sm font-medium transition-all ${
            following
              ? 'bg-[#2A2518] text-[#887766] hover:bg-red-500/20 hover:text-red-400'
              : 'bg-[#C9973C] hover:bg-[#D4A840] text-white'
          } disabled:opacity-50`}
        >
          {following ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  )
}
