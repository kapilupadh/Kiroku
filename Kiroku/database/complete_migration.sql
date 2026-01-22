-- =====================================================
-- COMPLETE DATABASE MIGRATION FOR KIROKU FANDOM FEATURE
-- Run this ENTIRE script in Supabase SQL Editor
-- =====================================================

-- 1. Profiles (Public User Data)
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade not null primary key,
  username text unique not null,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Posts
create table if not exists posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  content text not null,
  likes_count int default 0,
  comments_count int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Likes
create table if not exists likes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, post_id)
);

-- 4. Comments (NEW)
create table if not exists comments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Profiles RLS
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone" 
  on profiles for select 
  using (true);

create policy "Users can update own profile" 
  on profiles for update 
  using (auth.uid() = id);

create policy "Users can insert own profile" 
  on profiles for insert 
  with check (auth.uid() = id);

-- Posts RLS
alter table posts enable row level security;

create policy "Posts are viewable by everyone" 
  on posts for select 
  using (true);

create policy "Users can insert own post" 
  on posts for insert 
  with check (auth.uid() = user_id);

-- Likes RLS
alter table likes enable row level security;

create policy "Likes are viewable by everyone" 
  on likes for select 
  using (true);

create policy "Users can insert own like" 
  on likes for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own like" 
  on likes for delete 
  using (auth.uid() = user_id);

-- Comments RLS
alter table comments enable row level security;

create policy "Comments are viewable by everyone" 
  on comments for select 
  using (true);

create policy "Users can insert own comment" 
  on comments for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own comment" 
  on comments for delete 
  using (auth.uid() = user_id);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

create index if not exists idx_posts_user_id on posts(user_id);
create index if not exists idx_posts_created_at on posts(created_at desc);

create index if not exists idx_likes_user_id on likes(user_id);
create index if not exists idx_likes_post_id on likes(post_id);

create index if not exists idx_comments_post_id on comments(post_id);
create index if not exists idx_comments_user_id on comments(user_id);
create index if not exists idx_comments_created_at on comments(created_at desc);
