-- Production Supabase Schema for LessonLens (CBSE Class 6-8 French & German)
-- Run this entire script in the Supabase SQL Editor (safe to re-run).

create extension if not exists "pgcrypto";

-- 1. Student / Parent Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  student_name text,
  subject_language text check (subject_language in ('french', 'german')) default 'french',
  grade_level smallint check (grade_level in (6, 7, 8)) default 7,
  preferred_explanation text check (preferred_explanation in ('english', 'hinglish')) default 'hinglish',
  plan_tier text check (plan_tier in ('free', 'term_pass', 'annual_pass')) default 'free',
  plan_expires_at timestamptz,
  created_at timestamptz default now()
);

-- 2. Saved Chapters (Extracted once, cached as JSONB so revisits cost ₹0 AI)
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_language text not null check (subject_language in ('french', 'german')) default 'french',
  grade_level smallint not null check (grade_level in (6, 7, 8)),
  explanation_language text not null check (explanation_language in ('english', 'hinglish')),
  chapter_title text not null,
  extracted_json jsonb not null,
  lesson_json jsonb not null,
  created_at timestamptz default now()
);

-- 3. Practice & Notebook Grading History (Feeds Parent Progress Summary)
create table if not exists public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  mode text check (mode in ('typed', 'notebook_photo')) not null,
  score numeric(5,2) not null,
  max_score numeric(5,2) not null,
  grade_feedback_json jsonb not null,
  created_at timestamptz default now()
);

-- 4. Server-Side Usage Logs (Enforces 30-day free & paid scan/grading quotas)
create table if not exists public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action_type text not null check (action_type in ('chapter_scan', 'notebook_grade')),
  created_at timestamptz default now()
);

-- 5. Razorpay Payment Orders (Server-verified UPI / Card Exam Passes)
create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  razorpay_order_id text unique not null,
  razorpay_payment_id text,
  plan_tier text not null check (plan_tier in ('term_pass', 'annual_pass')),
  amount_paise integer not null,
  status text not null check (status in ('pending', 'paid', 'failed')) default 'pending',
  created_at timestamptz default now(),
  paid_at timestamptz
);

create index if not exists idx_chapters_user_created
  on public.chapters (user_id, created_at desc);

create index if not exists idx_usage_logs_user_action_created
  on public.usage_logs (user_id, action_type, created_at desc);

create index if not exists idx_payment_orders_user
  on public.payment_orders (user_id, created_at desc);

-- 6. Shared TTS Audio Cache (Keyed by hash of language + sentence + speed)
create table if not exists public.tts_cache (
  sentence_hash text primary key,
  subject_language text not null check (subject_language in ('french', 'german')),
  target_text text not null,
  speed numeric(3,2) not null default 1.00,
  storage_path text not null,
  created_at timestamptz default now()
);

-- Auto-create profile row whenever a new user signs in
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, student_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Prevent client-side spoofing of plan_tier / plan_expires_at (only service_role / SQL admin can upgrade plans)
create or replace function public.protect_profile_plan_columns()
returns trigger
language plpgsql
as $$
begin
  if (new.plan_tier is distinct from old.plan_tier or new.plan_expires_at is distinct from old.plan_expires_at) then
    if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
       and current_user not in ('postgres', 'supabase_admin') then
      raise exception 'Plan changes can only be performed by the verified payment server.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_plan on public.profiles;
create trigger protect_profile_plan
  before update on public.profiles
  for each row execute procedure public.protect_profile_plan_columns();

-- Row-Level Security (Strict Privacy for Private Publisher Textbook Scans)
alter table public.profiles enable row level security;
alter table public.chapters enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.usage_logs enable row level security;
alter table public.payment_orders enable row level security;

drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users manage own profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users manage own chapters" on public.chapters;
create policy "Users manage own chapters"
  on public.chapters for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own attempts" on public.practice_attempts;
create policy "Users manage own attempts"
  on public.practice_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users read own usage logs" on public.usage_logs;
create policy "Users read own usage logs"
  on public.usage_logs for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own usage logs" on public.usage_logs;
create policy "Users insert own usage logs"
  on public.usage_logs for insert
  with check (auth.uid() = user_id);

-- Users can read their own payment history; inserts/updates happen strictly via server service_role
drop policy if exists "Users read own payment orders" on public.payment_orders;
create policy "Users read own payment orders"
  on public.payment_orders for select
  using (auth.uid() = user_id);
