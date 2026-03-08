import { notFound, redirect } from 'next/navigation'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import PostCard from '@/components/PostCard'
import FollowButton from '@/components/FollowButton'
import EditProfileModal from '@/components/EditProfileModal'

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  if (!isSupabaseConfigured()) return null

  const { username } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username.toLowerCase())
    .single()

  if (!profile) notFound()

  const isSelf = profile.user_id === user.id

  const [
    { data: posts },
    { data: followerRows },
    { data: followingRows },
    { data: followCheck },
  ] = await Promise.all([
    supabase.from('posts').select('*').eq('user_id', profile.user_id).order('created_at', { ascending: false }),
    supabase.from('follows').select('follower_id').eq('following_id', profile.user_id),
    supabase.from('follows').select('following_id').eq('follower_id', profile.user_id),
    supabase.from('follows').select('following_id').eq('follower_id', user.id).eq('following_id', profile.user_id).maybeSingle(),
  ])

  const followersCount = (followerRows ?? []).length
  const followingCount = (followingRows ?? []).length
  const isFollowing = !!followCheck

  const postIds = (posts ?? []).map(p => p.id)
  const [{ data: likeRows }, { data: userLikes }, { data: commentRows }] = postIds.length
    ? await Promise.all([
        supabase.from('likes').select('post_id').in('post_id', postIds),
        supabase.from('likes').select('post_id').eq('user_id', user.id).in('post_id', postIds),
        supabase.from('comments').select('post_id').in('post_id', postIds),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }]

  const likeCountMap: Record<string, number> = {}
  const commentCountMap: Record<string, number> = {}
  const likedSet = new Set((userLikes ?? []).map(l => l.post_id))

  for (const row of likeRows ?? []) {
    likeCountMap[row.post_id] = (likeCountMap[row.post_id] ?? 0) + 1
  }
  for (const row of commentRows ?? []) {
    commentCountMap[row.post_id] = (commentCountMap[row.post_id] ?? 0) + 1
  }

  const enrichedPosts = (posts ?? []).map(post => ({
    ...post,
    profile,
    likes_count: likeCountMap[post.id] ?? 0,
    comments_count: commentCountMap[post.id] ?? 0,
    is_liked: likedSet.has(post.id),
  }))

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="bg-[#111110] border border-[#2A2518] rounded-2xl overflow-hidden mb-8">
        <div className="h-32 bg-gradient-to-r from-[#3D2800]/60 via-[#C9973C]/10 to-[#3D2800]/60" />

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#C9973C] to-[#8B6914] overflow-hidden flex items-center justify-center ring-4 ring-[#111110]">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-2xl font-bold">{profile.username[0].toUpperCase()}</span>
              )}
            </div>
            <div className="flex gap-2">
              {isSelf ? (
                <EditProfileModal profile={profile} />
              ) : (
                <FollowButton
                  currentUserId={user.id}
                  targetUserId={profile.user_id}
                  isFollowing={isFollowing}
                />
              )}
            </div>
          </div>

          <h1 className="text-xl font-bold text-[#F5EDD8]">{profile.full_name || profile.username}</h1>
          <p className="text-[#887766] text-sm">@{profile.username}</p>
          {profile.bio && (
            <p className="text-[#DDD0BB] text-sm mt-2 leading-relaxed">{profile.bio}</p>
          )}

          <div className="flex gap-6 mt-4 pt-4 border-t border-[#2A2518]">
            <div>
              <p className="font-bold text-[#F5EDD8]">{enrichedPosts.length}</p>
              <p className="text-xs text-[#887766]">posts</p>
            </div>
            <div>
              <p className="font-bold text-[#F5EDD8]">{followersCount}</p>
              <p className="text-xs text-[#887766]">followers</p>
            </div>
            <div>
              <p className="font-bold text-[#F5EDD8]">{followingCount}</p>
              <p className="text-xs text-[#887766]">following</p>
            </div>
          </div>
        </div>
      </div>

      {/* Posts */}
      {enrichedPosts.length === 0 ? (
        <div className="text-center py-16 bg-[#111110] border border-[#2A2518] rounded-2xl">
          <div className="text-5xl mb-3">🎬</div>
          <p className="text-[#887766]">No posts yet.</p>
          {isSelf && <p className="text-sm text-[#554433] mt-1">Share your first video!</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrichedPosts.map(post => (
            <PostCard key={post.id} post={post} currentUserId={user.id} />
          ))}
        </div>
      )}
    </div>
  )
}
