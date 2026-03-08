-- TripleStream Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =========================================
-- PROFILES
-- =========================================
create table if not exists profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  username text not null unique,
  full_name text,
  avatar_url text,
  bio text,
  created_at timestamptz default now() not null
);

-- Index for username lookups
create index if not exists profiles_username_idx on profiles(username);
create index if not exists profiles_user_id_idx on profiles(user_id);

-- =========================================
-- POSTS
-- =========================================
create table if not exists posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text,
  caption text,
  video_url text,
  thumbnail_url text,
  created_at timestamptz default now() not null
);

create index if not exists posts_user_id_idx on posts(user_id);
create index if not exists posts_created_at_idx on posts(created_at desc);

-- =========================================
-- FOLLOWS
-- =========================================
create table if not exists follows (
  follower_id uuid references auth.users(id) on delete cascade not null,
  following_id uuid references auth.users(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  primary key (follower_id, following_id)
);

create index if not exists follows_follower_idx on follows(follower_id);
create index if not exists follows_following_idx on follows(following_id);

-- =========================================
-- LIKES
-- =========================================
create table if not exists likes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  unique(user_id, post_id)
);

create index if not exists likes_post_id_idx on likes(post_id);
create index if not exists likes_user_id_idx on likes(user_id);

-- =========================================
-- COMMENTS
-- =========================================
create table if not exists comments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now() not null
);

create index if not exists comments_post_id_idx on comments(post_id);
create index if not exists comments_user_id_idx on comments(user_id);

-- =========================================
-- ROW LEVEL SECURITY
-- =========================================

alter table profiles enable row level security;
alter table posts enable row level security;
alter table follows enable row level security;
alter table likes enable row level security;
alter table comments enable row level security;

-- Profiles: anyone can read, only owner can update/delete
create policy "Profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = user_id);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = user_id);

-- Posts: anyone can read, only owner can insert/delete
create policy "Posts are viewable by everyone"
  on posts for select using (true);

create policy "Users can create posts"
  on posts for insert with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on posts for delete using (auth.uid() = user_id);

-- Follows: anyone can read, users manage their own follows
create policy "Follows are viewable by everyone"
  on follows for select using (true);

create policy "Users can follow others"
  on follows for insert with check (auth.uid() = follower_id);

create policy "Users can unfollow"
  on follows for delete using (auth.uid() = follower_id);

-- Likes: anyone can read, users manage their own likes
create policy "Likes are viewable by everyone"
  on likes for select using (true);

create policy "Users can like posts"
  on likes for insert with check (auth.uid() = user_id);

create policy "Users can unlike posts"
  on likes for delete using (auth.uid() = user_id);

-- Comments: anyone can read, users manage their own comments
create policy "Comments are viewable by everyone"
  on comments for select using (true);

create policy "Users can add comments"
  on comments for insert with check (auth.uid() = user_id);

create policy "Users can delete their own comments"
  on comments for delete using (auth.uid() = user_id);

-- =========================================
-- SAMPLE DATA (optional — remove in production)
-- =========================================
-- After signing up, insert test posts for demo:
-- insert into posts (user_id, title, caption, video_url, thumbnail_url)
-- values (
--   '<your-user-id>',
--   'My First Stream',
--   'Welcome to TripleStream!',
--   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
--   'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg'
-- );
