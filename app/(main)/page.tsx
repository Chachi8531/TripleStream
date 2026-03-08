import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import PostCard from '@/components/PostCard'

export default async function HomePage() {
  if (!isSupabaseConfigured()) return null

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: currentProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  void currentProfile

  // Get IDs of people the current user follows
  const { data: followingRows } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', user.id)

  const followingIds = (followingRows ?? []).map(r => r.following_id)
  const feedUserIds = [user.id, ...followingIds]

  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .in('user_id', feedUserIds)
    .order('created_at', { ascending: false })
    .limit(30)

  if (!posts || posts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🎬</div>
        <h2 className="text-2xl font-bold text-[#f0f0ff] mb-3">Your feed is empty</h2>
        <p className="text-[#8888aa] mb-6">Follow some creators to see their posts here.</p>
        <Link
          href="/discover"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9973C] hover:bg-[#D4A840] rounded-xl text-white font-semibold transition-colors"
        >
          Discover Creators
        </Link>
      </div>
    )
  }

  const userIds = [...new Set(posts.map(p => p.user_id))]
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .in('user_id', userIds)

  const profileMap = Object.fromEntries((profiles ?? []).map(p => [p.user_id, p]))
  const postIds = posts.map(p => p.id)

  const [{ data: likeCounts }, { data: userLikes }, { data: commentCounts }] = await Promise.all([
    supabase.from('likes').select('post_id').in('post_id', postIds),
    supabase.from('likes').select('post_id').eq('user_id', user.id).in('post_id', postIds),
    supabase.from('comments').select('post_id').in('post_id', postIds),
  ])

  const likeCountMap: Record<string, number> = {}
  const commentCountMap: Record<string, number> = {}
  const likedSet = new Set((userLikes ?? []).map(l => l.post_id))

  for (const row of likeCounts ?? []) {
    likeCountMap[row.post_id] = (likeCountMap[row.post_id] ?? 0) + 1
  }
  for (const row of commentCounts ?? []) {
    commentCountMap[row.post_id] = (commentCountMap[row.post_id] ?? 0) + 1
  }

  const enrichedPosts = posts.map(post => ({
    ...post,
    profile: profileMap[post.user_id] ?? null,
    likes_count: likeCountMap[post.id] ?? 0,
    comments_count: commentCountMap[post.id] ?? 0,
    is_liked: likedSet.has(post.id),
  }))

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-[#f0f0ff]">Your Feed</h1>
        <Link href="/discover" className="text-sm text-[#E8B84B] hover:text-[#F0CC6A] transition-colors">
          Discover →
        </Link>
      </div>
      <div className="space-y-6">
        {enrichedPosts.map(post => (
          <PostCard key={post.id} post={post} currentUserId={user.id} />
        ))}
      </div>
    </div>
  )
}
