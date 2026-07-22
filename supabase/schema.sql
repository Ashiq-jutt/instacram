-- ============================================================================
-- Instacram — Supabase schema, RLS policies, triggers and storage buckets.
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query → Run).
-- ============================================================================

-- ---------- Extensions ----------
create extension if not exists "uuid-ossp";

-- ============================================================================
-- TABLES
-- ============================================================================

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  full_name text,
  avatar_url text,
  bio text,
  followers_count int not null default 0,
  following_count int not null default 0,
  created_at timestamptz not null default now()
);

-- Posts
create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  image_url text not null,
  kind text not null default 'photo' check (kind in ('photo','video','reel')),
  caption text,
  likes_count int not null default 0,
  comments_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists posts_created_idx on public.posts (created_at desc);
create index if not exists posts_user_idx on public.posts (user_id);

-- Stories (expire after 24h)
create table if not exists public.stories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  media_url text not null,
  media_type text not null default 'photo' check (media_type in ('photo','video')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);
create index if not exists stories_user_idx on public.stories (user_id, created_at desc);

-- Comments
create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  text text not null,
  likes_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

-- Likes (unique per user/post)
create table if not exists public.likes (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

-- Saves / bookmarks
create table if not exists public.saves (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

-- Follows
create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

-- Direct messages. conversation_id is the two participant uids sorted & joined
-- with '__' (e.g. "uidA__uidB"), so it is deterministic for any pair.
create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  conversation_id text not null,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_convo_idx on public.messages (conversation_id, created_at);

-- Notifications (like / follow / comment / mention)
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles (id) on delete cascade,   -- recipient
  actor_id uuid not null references public.profiles (id) on delete cascade,  -- who did it
  type text not null check (type in ('like','follow','comment','mention')),
  post_id uuid references public.posts (id) on delete cascade,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

-- ============================================================================
-- TRIGGERS — keep counters in sync
-- ============================================================================

-- Auto-create a profile row when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Likes counter
create or replace function public.bump_likes()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set likes_count = likes_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set likes_count = greatest(0, likes_count - 1) where id = old.post_id;
  end if;
  return null;
end; $$;
drop trigger if exists likes_count_trg on public.likes;
create trigger likes_count_trg
  after insert or delete on public.likes
  for each row execute function public.bump_likes();

-- Comments counter
create or replace function public.bump_comments()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comments_count = comments_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set comments_count = greatest(0, comments_count - 1) where id = old.post_id;
  end if;
  return null;
end; $$;
drop trigger if exists comments_count_trg on public.comments;
create trigger comments_count_trg
  after insert or delete on public.comments
  for each row execute function public.bump_comments();

-- Follows counters
create or replace function public.bump_follows()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.profiles set following_count = following_count + 1 where id = new.follower_id;
    update public.profiles set followers_count = followers_count + 1 where id = new.following_id;
  elsif tg_op = 'DELETE' then
    update public.profiles set following_count = greatest(0, following_count - 1) where id = old.follower_id;
    update public.profiles set followers_count = greatest(0, followers_count - 1) where id = old.following_id;
  end if;
  return null;
end; $$;
drop trigger if exists follows_count_trg on public.follows;
create trigger follows_count_trg
  after insert or delete on public.follows
  for each row execute function public.bump_follows();

-- Notifications: create one when someone likes / comments / follows.
create or replace function public.notify_like()
returns trigger language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  select user_id into owner from public.posts where id = new.post_id;
  if owner is not null and owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, type, post_id)
    values (owner, new.user_id, 'like', new.post_id);
  end if;
  return null;
end; $$;
drop trigger if exists notify_like_trg on public.likes;
create trigger notify_like_trg after insert on public.likes
  for each row execute function public.notify_like();

create or replace function public.notify_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  select user_id into owner from public.posts where id = new.post_id;
  if owner is not null and owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, type, post_id)
    values (owner, new.user_id, 'comment', new.post_id);
  end if;
  return null;
end; $$;
drop trigger if exists notify_comment_trg on public.comments;
create trigger notify_comment_trg after insert on public.comments
  for each row execute function public.notify_comment();

create or replace function public.notify_follow()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, actor_id, type)
  values (new.following_id, new.follower_id, 'follow');
  return null;
end; $$;
drop trigger if exists notify_follow_trg on public.follows;
create trigger notify_follow_trg after insert on public.follows
  for each row execute function public.notify_follow();

-- Conversation list: latest message per conversation the caller is part of,
-- with the other participant's profile. Returned to the Messages screen.
create or replace function public.get_conversations()
returns table (
  conversation_id text,
  other_id uuid,
  other_username text,
  other_name text,
  other_avatar text,
  last_text text,
  last_at timestamptz
) language sql security definer set search_path = public as $$
  with mine as (
    select * from public.messages
    where conversation_id like '%' || auth.uid()::text || '%'
  ),
  latest as (
    select distinct on (conversation_id) conversation_id, text, created_at
    from mine order by conversation_id, created_at desc
  )
  select
    l.conversation_id,
    p.id, p.username, p.full_name, p.avatar_url,
    l.text, l.created_at
  from latest l
  join lateral (
    -- the other uid is the half of "a__b" that isn't me
    select nullif(
      replace(replace(l.conversation_id, auth.uid()::text, ''), '__', ''), ''
    )::uuid as other_uid
  ) o on true
  join public.profiles p on p.id = o.other_uid
  order by l.created_at desc;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.posts    enable row level security;
alter table public.stories  enable row level security;
alter table public.comments enable row level security;
alter table public.likes    enable row level security;
alter table public.saves    enable row level security;
alter table public.follows  enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- Profiles: everyone can read; you can only edit your own.
create policy "profiles are viewable by everyone" on public.profiles for select using (true);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "users insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Posts: public read; author writes.
create policy "posts are viewable by everyone" on public.posts for select using (true);
create policy "users insert own posts" on public.posts for insert with check (auth.uid() = user_id);
create policy "users update own posts" on public.posts for update using (auth.uid() = user_id);
create policy "users delete own posts" on public.posts for delete using (auth.uid() = user_id);

-- Stories: public read of non-expired; author writes.
create policy "stories are viewable by everyone" on public.stories for select using (expires_at > now());
create policy "users insert own stories" on public.stories for insert with check (auth.uid() = user_id);
create policy "users delete own stories" on public.stories for delete using (auth.uid() = user_id);

-- Comments: public read; author writes.
create policy "comments are viewable by everyone" on public.comments for select using (true);
create policy "users insert own comments" on public.comments for insert with check (auth.uid() = user_id);
create policy "users delete own comments" on public.comments for delete using (auth.uid() = user_id);

-- Likes: public read; owner writes.
create policy "likes are viewable by everyone" on public.likes for select using (true);
create policy "users insert own likes" on public.likes for insert with check (auth.uid() = user_id);
create policy "users delete own likes" on public.likes for delete using (auth.uid() = user_id);

-- Saves: private to the owner.
create policy "users view own saves" on public.saves for select using (auth.uid() = user_id);
create policy "users insert own saves" on public.saves for insert with check (auth.uid() = user_id);
create policy "users delete own saves" on public.saves for delete using (auth.uid() = user_id);

-- Follows: public read; owner writes their own follow rows.
create policy "follows are viewable by everyone" on public.follows for select using (true);
create policy "users insert own follows" on public.follows for insert with check (auth.uid() = follower_id);
create policy "users delete own follows" on public.follows for delete using (auth.uid() = follower_id);

-- Messages: only participants (sender, or convo id contains your uid) can read/write.
create policy "users read their messages" on public.messages
  for select using (conversation_id like '%' || auth.uid()::text || '%');
create policy "users send own messages" on public.messages
  for insert with check (auth.uid() = sender_id and conversation_id like '%' || auth.uid()::text || '%');

-- Notifications: recipients read their own; inserts happen via SECURITY DEFINER
-- triggers, so no client insert policy is needed.
create policy "users read own notifications" on public.notifications
  for select using (auth.uid() = user_id);
create policy "users update own notifications" on public.notifications
  for update using (auth.uid() = user_id);

-- ============================================================================
-- REALTIME — add tables to the realtime publication
-- ============================================================================
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.likes;
alter publication supabase_realtime add table public.stories;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.notifications;

-- ============================================================================
-- STORAGE BUCKETS (public read) — avatars, posts, stories
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('avatars','avatars', true), ('posts','posts', true), ('stories','stories', true)
on conflict (id) do nothing;

-- Anyone can read; authenticated users can upload to their own folder (uid/...).
create policy "public read media" on storage.objects for select using (
  bucket_id in ('avatars','posts','stories')
);
create policy "auth upload own media" on storage.objects for insert to authenticated with check (
  bucket_id in ('avatars','posts','stories')
  and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "auth update own media" on storage.objects for update to authenticated using (
  (storage.foldername(name))[1] = auth.uid()::text
);
create policy "auth delete own media" on storage.objects for delete to authenticated using (
  (storage.foldername(name))[1] = auth.uid()::text
);
