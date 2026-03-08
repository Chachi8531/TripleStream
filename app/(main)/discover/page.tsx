import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import UserCard from '@/components/UserCard'
import PostCard from '@/components/PostCard'

export default async function DiscoverPage() {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .neq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const { data: followingRows } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', user.id)

  const followingSet = new Set((followingRows ?? []).map(r => r.following_id))

  const profileUserIds = (profiles ?? []).map(p => p.user_id)
  const { data: followerCounts } = profileUserIds.length
    ? await supabase.from('follows').select('following_id').in('following_id', profileUserIds)
    : { data: [] }

  const followerCountMap: Record<string, number> = {}
  for (const row of followerCounts ?? []) {
    followerCountMap[row.following_id] = (followerCountMap[row.following_id] ?? 0) + 1
  }

  const enrichedProfiles = (profiles ?? []).map(p => ({
    ...p,
    is_following: followingSet.has(p.user_id),
    followers_count: followerCountMap[p.user_id] ?? 0,
  }))

  // Recent posts from all users
  const { data: recentPosts } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(12)

  const displayPosts = recentPosts ?? []
  const postUserIds = [...new Set(displayPosts.map(p => p.user_id))]
  const { data: postProfiles } = postUserIds.length
    ? await supabase.from('profiles').select('*').in('user_id', postUserIds)
    : { data: [] }

  const profileMap = Object.fromEntries((postProfiles ?? []).map(p => [p.user_id, p]))

  const postIds = displayPosts.map(p => p.id)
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

  const enrichedPosts = displayPosts.map(post => ({
    ...post,
    profile: profileMap[post.user_id] ?? null,
    likes_count: likeCountMap[post.id] ?? 0,
    comments_count: commentCountMap[post.id] ?? 0,
    is_liked: likedSet.has(post.id),
  }))

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#F5EDD8] mb-1">Discover</h1>
        <p className="text-[#887766] text-sm">Find creators and trending content</p>
      </div>

      <section className="mb-12">
        <h2 className="text-lg font-semibold text-[#F5EDD8] mb-4">
          <span className="gradient-text">People to Follow</span>
        </h2>
        {enrichedProfiles.length === 0 ? (
          <p className="text-[#887766] text-sm">No other users yet — invite your friends!</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {enrichedProfiles.map(profile => (
              <UserCard key={profile.id} profile={profile} currentUserId={user.id} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-[#F5EDD8] mb-4">
          <span className="gradient-text">Latest Content</span>
        </h2>
        {enrichedPosts.length === 0 ? (
          <div className="text-center py-12 bg-[#111110] border border-[#2A2518] rounded-2xl">
            <div className="text-4xl mb-3">🎬</div>
            <p className="text-[#887766] text-sm">No posts yet. Be the first to share!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {enrichedPosts.map(post => (
              <PostCard key={post.id} post={post} currentUserId={user.id} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
