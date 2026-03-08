'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { Comment } from '@/lib/types'

interface CommentSectionProps {
  postId: string
  currentUserId: string
  initialComments: Comment[]
}

export default function CommentSection({ postId, currentUserId, initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const supabase = createClient()

  async function submitComment(e: React.FormEvent) {
    e.preventDefault()
    if (!newComment.trim() || submitting) return
    setSubmitting(true)

    const { data, error } = await supabase
      .from('comments')
      .insert({ post_id: postId, user_id: currentUserId, content: newComment.trim() })
      .select('*, profile:profiles(id, user_id, username, full_name, avatar_url, bio, created_at)')
      .single()

    if (!error && data) {
      setComments(prev => [...prev, data as Comment])
      setNewComment('')
    }
    setSubmitting(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-[#2A2518]">
        <h3 className="font-semibold text-[#F5EDD8]">
          Comments <span className="text-[#887766] font-normal text-sm">({comments.length})</span>
        </h3>
      </div>

      {/* Comments list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {comments.length === 0 && (
          <div className="text-center py-8">
            <div className="text-3xl mb-2">💬</div>
            <p className="text-[#887766] text-sm">No comments yet. Be the first!</p>
          </div>
        )}
        {comments.map(comment => (
          <div key={comment.id} className="flex gap-3 fade-in">
            <Link href={`/profile/${comment.profile?.username}`} className="shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C9973C] to-[#8B6914] overflow-hidden flex items-center justify-center">
                {comment.profile?.avatar_url ? (
                  <img src={comment.profile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-xs font-bold">
                    {comment.profile?.username?.[0]?.toUpperCase() ?? '?'}
                  </span>
                )}
              </div>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <Link href={`/profile/${comment.profile?.username}`} className="text-sm font-semibold text-[#F5EDD8] hover:text-[#E8B84B] transition-colors">
                  {comment.profile?.username}
                </Link>
                <span className="text-xs text-[#887766]">{formatTimeAgo(comment.created_at)}</span>
              </div>
              <p className="text-sm text-[#DDD0BB] mt-0.5 leading-relaxed">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Comment input */}
      <form onSubmit={submitComment} className="p-4 border-t border-[#2A2518]">
        <div className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-[#1A1A18] border border-[#2A2518] rounded-xl px-4 py-2.5 text-sm text-[#F5EDD8] placeholder-[#887766] focus:outline-none focus:border-[#C9973C] transition-colors"
          />
          <button
            type="submit"
            disabled={!newComment.trim() || submitting}
            className="px-4 py-2.5 bg-[#C9973C] hover:bg-[#D4A840] disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-white text-sm font-medium transition-colors"
          >
            {submitting ? '...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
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
