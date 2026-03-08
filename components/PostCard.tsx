'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Post } from '@/lib/types'

interface PostCardProps {
  post: Post
  currentUserId: string
}

export default function PostCard({ post, currentUserId }: PostCardProps) {
  const [liked, setLiked] = useState(post.is_liked ?? false)
  const [likesCount, setLikesCount] = useState(post.likes_count ?? 0)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function toggleLike() {
    if (loading) return
    setLoading(true)
    if (liked) {
      setLiked(false)
      setLikesCount(c => c - 1)
      await supabase.from('likes').delete().eq('user_id', currentUserId).eq('post_id', post.id)
    } else {
      setLiked(true)
      setLikesCount(c => c + 1)
      await supabase.from('likes').insert({ user_id: currentUserId, post_id: post.id })
    }
    setLoading(false)
  }

  const profile = post.profile
  const timeAgo = formatTimeAgo(post.created_at)

  return (
    <article className="bg-[#111110] border border-[#2A2518] rounded-2xl overflow-hidden hover-lift">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <Link href={`/profile/${profile?.username}`} className="shrink-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C9973C] to-[#8B6914] overflow-hidden flex items-center justify-center">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white text-sm font-bold">
                {profile?.username?.[0]?.toUpperCase() ?? '?'}
              </span>
            )}
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/profile/${profile?.username}`} className="font-semibold text-[#F5EDD8] hover:text-[#E8B84B] transition-colors text-sm">
            {profile?.full_name || profile?.username}
          </Link>
          <p className="text-xs text-[#887766]">@{profile?.username} · {timeAgo}</p>
        </div>
      </div>

      {/* Thumbnail / Video preview */}
      {(post.thumbnail_url || post.video_url) && (
        <Link href={`/video/${post.id}`} className="block relative group">
          <div className="relative aspect-video bg-[#09090A] overflow-hidden">
            {post.thumbnail_url ? (
              <img
                src={post.thumbnail_url}
                alt={post.title ?? 'Video thumbnail'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#3D2800]/40 to-[#1A1200]/40">
                <PlayIcon className="w-16 h-16 text-white/30" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-[#C9973C]/20 backdrop-blur-sm border border-[#C9973C]/40 flex items-center justify-center group-hover:scale-110 transition-transform">
                <PlayIcon className="w-6 h-6 text-[#E8B84B] ml-1" />
              </div>
            </div>
          </div>
        </Link>
      )}

      {/* Content */}
      <div className="p-4">
        {post.title && (
          <h3 className="font-semibold text-[#F5EDD8] mb-1 line-clamp-2">{post.title}</h3>
        )}
        {post.caption && (
          <p className="text-sm text-[#887766] line-clamp-3 mb-3">{post.caption}</p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-2 border-t border-[#2A2518]">
          <button
            onClick={toggleLike}
            className={`flex items-center gap-2 text-sm transition-colors ${
              liked ? 'text-[#C9973C]' : 'text-[#887766] hover:text-[#E8B84B]'
            }`}
          >
            <HeartIcon className="w-5 h-5" filled={liked} />
            <span>{likesCount}</span>
          </button>

          <Link
            href={`/video/${post.id}`}
            className="flex items-center gap-2 text-sm text-[#887766] hover:text-[#E8B84B] transition-colors"
          >
            <CommentIcon className="w-5 h-5" />
            <span>{post.comments_count ?? 0}</span>
          </Link>

          <Link
            href={`/video/${post.id}`}
            className="ml-auto text-sm text-[#E8B84B] hover:text-[#F0CC6A] font-medium transition-colors"
          >
            Watch →
          </Link>
        </div>
      </div>
    </article>
  )
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <polygon points="5,3 19,12 5,21" />
    </svg>
  )
}

function HeartIcon({ className, filled }: { className?: string; filled?: boolean }) {
  return (
    <svg className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

function CommentIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  )
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return `${Math.floor(days / 7)}w`
}
