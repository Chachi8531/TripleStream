export interface Profile {
  id: string
  user_id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
  followers_count?: number
  following_count?: number
  is_following?: boolean
}

export interface Post {
  id: string
  user_id: string
  title: string | null
  caption: string | null
  video_url: string | null
  thumbnail_url: string | null
  created_at: string
  likes_count?: number
  comments_count?: number
  is_liked?: boolean
  profile?: Profile
}

export interface Comment {
  id: string
  user_id: string
  post_id: string
  content: string
  created_at: string
  profile?: Profile
}

export interface Like {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export interface Follow {
  follower_id: string
  following_id: string
  created_at: string
}
