import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import CommentSection from '@/components/CommentSection'
import LikeButton from '@/components/LikeButton'

export default async function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  if (!isSupabaseConfigured()) return null

  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: post } = await supabase.from('posts').select('*').eq('id', id).single()
  if (!post) notFound()

  const [
    { data: profile },
    { data: comments },
    { data: likeRows },
    { data: userLike },
    { data: followCheck },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', post.user_id).single(),
    supabase
      .from('comments')
      .select('*, profile:profiles(id, user_id, username, full_name, avatar_url, bio, created_at)')
      .eq('post_id', id)
      .order('created_at', { ascending: true }),
    supabase.from('likes').select('id').eq('post_id', id),
    supabase.from('likes').select('id').eq('post_id', id).eq('user_id', user.id).maybeSingle(),
    supabase.from('follows').select('following_id').eq('follower_id', user.id).eq('following_id', post.user_id).maybeSingle(),
  ])

  const likesCount = (likeRows ?? []).length
  const isLiked = !!userLike
  const isFollowing = !!followCheck
  const isSelf = post.user_id === user.id

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-6" style={{ minHeight: 'calc(100vh - 8rem)' }}>
        {/* Video column */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {/* Video player */}
          <div className="relative bg-black rounded-2xl overflow-hidden aspect-video">
            {post.video_url ? (
              <video
                src={post.video_url}
                poster={post.thumbnail_url ?? undefined}
                controls
                className="w-full h-full object-contain"
              />
            ) : post.thumbnail_url ? (
              <img src={post.thumbnail_url} alt={post.title ?? ''} className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#3D2800]/40 to-[#1A1200]/40 min-h-64">
                <div className="text-center">
                  <div className="text-6xl mb-3">🎬</div>
                  <p className="text-[#887766]">No video available</p>
                </div>
              </div>
            )}
          </div>

          {/* Post info */}
          <div className="bg-[#111110] border border-[#2A2518] rounded-2xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                {post.title && (
                  <h1 className="text-xl font-bold text-[#F5EDD8] mb-2">{post.title}</h1>
                )}
                {post.caption && (
                  <p className="text-[#887766] text-sm leading-relaxed">{post.caption}</p>
                )}
              </div>
              <LikeButton
                postId={post.id}
                userId={user.id}
                initialLiked={isLiked}
                initialCount={likesCount}
              />
            </div>

            {/* Author */}
            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-[#2A2518]">
              <Link href={`/profile/${profile?.username}`} className="shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C9973C] to-[#8B6914] overflow-hidden flex items-center justify-center">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-sm font-bold">
                      {profile?.username?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/profile/${profile?.username}`} className="font-semibold text-[#F5EDD8] hover:text-[#E8B84B] transition-colors text-sm">
                  {profile?.full_name || profile?.username}
                </Link>
                <p className="text-xs text-[#887766]">@{profile?.username}</p>
              </div>
              {!isSelf && (
                <Link href={`/profile/${profile?.username}`}>
                  <span className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isFollowing
                      ? 'bg-[#2A2518] text-[#887766] hover:bg-[#3A3020]'
                      : 'bg-[#C9973C] hover:bg-[#D4A840] text-white'
                  }`}>
                    {isFollowing ? 'Following' : 'Follow'}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Comments column */}
        <div className="w-full lg:w-96 shrink-0 bg-[#111110] border border-[#2A2518] rounded-2xl overflow-hidden flex flex-col lg:max-h-[calc(100vh-8rem)]">
          <CommentSection
            postId={post.id}
            currentUserId={user.id}
            initialComments={(comments ?? []) as never}
          />
        </div>
      </div>
    </div>
  )
}
