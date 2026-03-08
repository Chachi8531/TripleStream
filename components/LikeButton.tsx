'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface LikeButtonProps {
  postId: string
  userId: string
  initialLiked: boolean
  initialCount: number
}

export default function LikeButton({ postId, userId, initialLiked, initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function toggle() {
    if (loading) return
    setLoading(true)
    if (liked) {
      setLiked(false)
      setCount(c => c - 1)
      await supabase.from('likes').delete().eq('user_id', userId).eq('post_id', postId)
    } else {
      setLiked(true)
      setCount(c => c + 1)
      await supabase.from('likes').insert({ user_id: userId, post_id: postId })
    }
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
        liked
          ? 'bg-[#C9973C]/10 border-[#C9973C]/40 text-[#C9973C] hover:bg-[#C9973C]/20'
          : 'bg-[#1A1A18] border-[#2A2518] text-[#887766] hover:text-[#E8B84B] hover:border-[#C9973C]/40'
      } disabled:opacity-50`}
    >
      <svg
        className="w-5 h-5"
        fill={liked ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      <span>{count}</span>
    </button>
  )
}
