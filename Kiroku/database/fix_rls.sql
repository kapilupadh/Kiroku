-- FIX RLS POLICIES FOR PROFILES
-- Run this in Supabase SQL Editor

-- 1. Reset Policies for Profiles
alter table profiles enable row level security;

drop policy if exists "Public profiles are viewable by everyone" on profiles;
drop policy if exists "Users can update own profile" on profiles;
drop policy if exists "Users can insert own profile" on profiles;

create policy "Public profiles are viewable by everyone" 
  on profiles for select 
  using (true);

create policy "Users can update own profile" 
  on profiles for update 
  using (auth.uid() = id);

create policy "Users can insert own profile" 
  on profiles for insert 
  with check (auth.uid() = id);

-- 2. Verify Auth (Optional debug helper, can't be run here but good to know)
-- If you still have issues, try logging out and logging back in.
