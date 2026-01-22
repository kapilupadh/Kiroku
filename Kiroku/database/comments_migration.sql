-- Comments Table for Explore Fandom Feature
-- Run this in Supabase SQL Editor

-- 1. Comments Table
create table if not exists comments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. RLS Policies for Comments
alter table comments enable row level security;

-- Anyone can view comments
create policy "Comments are viewable by everyone" 
  on comments for select 
  using (true);

-- Users can insert their own comments
create policy "Users can insert own comment" 
  on comments for insert 
  with check (auth.uid() = user_id);

-- Users can delete their own comments
create policy "Users can delete own comment" 
  on comments for delete 
  using (auth.uid() = user_id);

-- 3. Add comments_count column to posts table (optional but recommended for performance)
alter table posts add column if not exists comments_count int default 0;

-- 4. Create indexes for better query performance
create index if not exists idx_comments_post_id on comments(post_id);
create index if not exists idx_comments_user_id on comments(user_id);
create index if not exists idx_comments_created_at on comments(created_at desc);
