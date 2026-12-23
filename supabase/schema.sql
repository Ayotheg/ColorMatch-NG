-- ============================================================
-- ColorMatch NG — Supabase Schema & Row-Level Security (RLS)
-- Safe to re-run in your Supabase SQL Editor (supabase.com/dashboard)
-- ============================================================

-- 1. User Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  preferred_brand text not null default 'Finecoat / Shield',
  auto_save boolean not null default true,
  marketing_opt_in boolean not null default false,
  welcome_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe idempotent migration for existing databases
alter table public.profiles
  add column if not exists marketing_opt_in boolean not null default false,
  add column if not exists welcome_email_sent_at timestamptz;

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, marketing_opt_in)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce((new.raw_user_meta_data ->> 'marketing_opt_in')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Saved Color Matches table (each AI response stored per user account)
create table if not exists public.color_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  room text not null default 'Living Room',
  exterior_type text default '',
  who_for text default '',
  paint_type text not null default 'Emulsion',
  color_in_mind text default '',
  matching_elements text[] not null default '{}',
  matching_color text default '',
  concerns text[] not null default '{}',
  primary_color jsonb not null,
  pairings jsonb not null default '[]'::jsonb,
  reason text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_color_matches_user_created
  on public.color_matches (user_id, created_at desc);

alter table public.color_matches enable row level security;

drop policy if exists "Users can view their own color matches" on public.color_matches;
create policy "Users can view their own color matches"
  on public.color_matches for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own color matches" on public.color_matches;
create policy "Users can insert their own color matches"
  on public.color_matches for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own color matches" on public.color_matches;
create policy "Users can delete their own color matches"
  on public.color_matches for delete
  using (auth.uid() = user_id);

-- 3. Email-first Auth Lookup RPC
-- Distinguishes unregistered emails ('none'), password accounts ('password'),
-- and OAuth-only accounts ('oauth') when signInWithPassword returns invalid_credentials.
create or replace function public.auth_email_status(p_email text)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_encrypted_password text;
begin
  if coalesce(trim(p_email), '') = '' then
    return 'none';
  end if;

  select u.encrypted_password
    into v_encrypted_password
  from auth.users u
  where lower(u.email) = lower(trim(p_email))
  limit 1;

  if not found then
    return 'none';
  end if;

  if coalesce(v_encrypted_password, '') <> '' then
    return 'password';
  end if;

  return 'oauth';
end;
$$;

revoke all on function public.auth_email_status(text) from public;
grant execute on function public.auth_email_status(text) to anon, authenticated;

-- 4. Matchi AI Chat History table (one synced conversation thread per signed-in user)
create table if not exists public.chat_history (
  user_id uuid primary key references auth.users (id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,
  saved_ids jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.chat_history enable row level security;

drop policy if exists "Users can view their own chat history" on public.chat_history;
create policy "Users can view their own chat history"
  on public.chat_history for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own chat history" on public.chat_history;
create policy "Users can insert their own chat history"
  on public.chat_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own chat history" on public.chat_history;
create policy "Users can update their own chat history"
  on public.chat_history for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete their own chat history" on public.chat_history;
create policy "Users can delete their own chat history"
  on public.chat_history for delete
  using (auth.uid() = user_id);

