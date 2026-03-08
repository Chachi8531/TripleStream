-- TripleStream Seed Data
-- Run this in your Supabase SQL Editor AFTER running schema.sql
-- Creates 3 creator accounts (password: Password123!) with posts, follows, likes & comments
-- Safe to re-run: uses ON CONFLICT DO NOTHING throughout

DO $$
DECLARE
  alex_id   uuid := 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
  jayden_id uuid := 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
  mia_id    uuid := 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
  post1_id  uuid := 'dddddddd-dddd-4ddd-dddd-dddddddddddd';
  post2_id  uuid := 'eeeeeeee-eeee-4eee-eeee-eeeeeeeeeeee';
  post3_id  uuid := 'ffffffff-ffff-4fff-ffff-ffffffffffff';
BEGIN

  -- =========================================
  -- AUTH USERS (password: Password123!)
  -- =========================================
  INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) VALUES
  (
    alex_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated',
    'alex@triplestream.demo',
    crypt('Password123!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}', '{}',
    now(), now(), '', '', '', ''
  ),
  (
    jayden_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated',
    'jayden@triplestream.demo',
    crypt('Password123!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}', '{}',
    now(), now(), '', '', '', ''
  ),
  (
    mia_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated',
    'mia@triplestream.demo',
    crypt('Password123!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}', '{}',
    now(), now(), '', '', '', ''
  )
  ON CONFLICT (id) DO NOTHING;

  -- =========================================
  -- PROFILES
  -- =========================================
  INSERT INTO profiles (id, user_id, username, full_name, avatar_url, bio, created_at)
  VALUES
  (
    gen_random_uuid(), alex_id,
    'alexrivera', 'Alex Rivera',
    'https://i.pravatar.cc/150?u=alexrivera',
    'Filmmaker & visual storyteller 🎬 Sharing my creative journey one frame at a time.',
    now() - interval '30 days'
  ),
  (
    gen_random_uuid(), jayden_id,
    'jaydencast', 'Jayden Cast',
    'https://i.pravatar.cc/150?u=jaydencast',
    'Travel vlogger 🌍 Adventure seeker | 50+ countries and counting. Life is short, explore more.',
    now() - interval '20 days'
  ),
  (
    gen_random_uuid(), mia_id,
    'mialuna', 'Mia Luna',
    'https://i.pravatar.cc/150?u=mialuna',
    'Music producer & DJ 🎵 Sharing beats, studio sessions, and live sets. Turn it up.',
    now() - interval '10 days'
  )
  ON CONFLICT (user_id) DO NOTHING;

  -- =========================================
  -- POSTS
  -- =========================================
  INSERT INTO posts (id, user_id, title, caption, video_url, thumbnail_url, created_at)
  VALUES
  (
    post1_id, alex_id,
    'Big Buck Bunny — Behind the Scenes',
    'A classic open-source animated short film. This is what happens when talented artists get creative freedom. The animation, lighting, and storytelling are all top-tier. 🐰✨',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
    now() - interval '5 days'
  ),
  (
    post2_id, jayden_id,
    'Elephant Dream — A Surreal Journey',
    'The first Blender Foundation open movie. Still holds up after all these years. The mechanical dreamworld aesthetic inspired an entire generation of 3D artists. Pure art. 🐘',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
    now() - interval '3 days'
  ),
  (
    post3_id, mia_id,
    'For Bigger Blazes 🔥',
    'Watch this one in full HD — the colors and textures are absolutely stunning. I used this as reference for my last music video shoot. Nature is the best cinematographer.',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
    now() - interval '1 day'
  )
  ON CONFLICT (id) DO NOTHING;

  -- =========================================
  -- FOLLOWS (everyone follows each other)
  -- =========================================
  INSERT INTO follows (follower_id, following_id, created_at)
  VALUES
  (alex_id,   jayden_id, now() - interval '15 days'),
  (alex_id,   mia_id,    now() - interval '12 days'),
  (jayden_id, alex_id,   now() - interval '18 days'),
  (jayden_id, mia_id,    now() - interval '8 days'),
  (mia_id,    alex_id,   now() - interval '9 days'),
  (mia_id,    jayden_id, now() - interval '6 days')
  ON CONFLICT (follower_id, following_id) DO NOTHING;

  -- =========================================
  -- LIKES
  -- =========================================
  INSERT INTO likes (user_id, post_id, created_at)
  VALUES
  (alex_id,   post2_id, now() - interval '2 days'),
  (alex_id,   post3_id, now() - interval '1 day'),
  (jayden_id, post1_id, now() - interval '4 days'),
  (jayden_id, post3_id, now() - interval '12 hours'),
  (mia_id,    post1_id, now() - interval '4 days'),
  (mia_id,    post2_id, now() - interval '2 days')
  ON CONFLICT (user_id, post_id) DO NOTHING;

  -- =========================================
  -- COMMENTS
  -- =========================================
  INSERT INTO comments (id, user_id, post_id, content, created_at)
  VALUES
  (gen_random_uuid(), jayden_id, post1_id,
   'The animation quality is insane for an open-source project. This is what passion looks like 🔥',
   now() - interval '4 days'),
  (gen_random_uuid(), mia_id, post1_id,
   'Classic never gets old. This inspired my whole aesthetic tbh 💜',
   now() - interval '3 days' + interval '2 hours'),
  (gen_random_uuid(), alex_id, post2_id,
   'The visual style is so ahead of its time. Blender community is something else entirely',
   now() - interval '2 days'),
  (gen_random_uuid(), mia_id, post2_id,
   'Fun fact — this actually inspired my last music video storyboard! Small world 🌀',
   now() - interval '2 days' + interval '3 hours'),
  (gen_random_uuid(), alex_id, post3_id,
   'Those slow motion flames at 0:45 are absolutely cinematic 😍 What camera was this?',
   now() - interval '20 hours'),
  (gen_random_uuid(), jayden_id, post3_id,
   'Reminds me of a volcano hike in Iceland last year. Nature always wins 🌋',
   now() - interval '18 hours')
  ON CONFLICT (id) DO NOTHING;

END $$;
