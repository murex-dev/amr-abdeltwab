-- ============================================================================
-- موقع الشيخ عمرو عبد التواب — مخطط قاعدة البيانات (Supabase / PostgreSQL)
--
-- يُطبَّق مرة واحدة من SQL Editor في لوحة Supabase، كاملًا وبالترتيب كما هو.
-- إعادة تطبيقه آمنة: كل جدول وفهرس وسياسة تُنشأ بـ IF NOT EXISTS أو تُسقَط أولًا.
--
-- الجداول الستة (SPEC.md §6): series، lessons، notifications، profiles،
-- achievements، suggestions — مع RLS على كل جدول (SPEC.md §9).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- series — السلاسل العلمية
-- ----------------------------------------------------------------------------
create table if not exists public.series (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  description text,
  cover_url   text,
  is_new      boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- lessons — دروس السلسلة، مرتبة، وكل درس يشير لمصادره الخارجية فقط
-- (الموقع لا يستضيف صوتًا أو فيديو — SPEC.md §1).
-- ----------------------------------------------------------------------------
create table if not exists public.lessons (
  id                uuid primary key default gen_random_uuid(),
  series_id         uuid not null references public.series(id) on delete cascade,
  title             text not null,
  order_no          integer not null default 1,
  thumbnail_url     text,
  youtube_url       text,
  telegram_url      text,
  podcast_apple_url text,
  podcast_spotify_url text,
  duration_seconds  integer check (duration_seconds is null or duration_seconds >= 0),
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  unique (series_id, order_no)
);

-- ----------------------------------------------------------------------------
-- notifications — إشعارات داخل الموقع (الجرس + Realtime)
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text,
  link       text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- profiles — ملف المستخدم (صف واحد لكل مستخدم)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null unique references auth.users(id) on delete cascade,
  display_name text,
  created_at   timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- achievements — تقدّم المستخدم في كل سلسلة
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  series_id  uuid not null references public.series(id) on delete cascade,
  progress   integer not null default 0 check (progress between 0 and 100),
  updated_at timestamptz not null default now(),
  unique (user_id, series_id)
);

-- ----------------------------------------------------------------------------
-- suggestions — الملاحظات والاقتراحات: إدخال فقط، بلا قراءة عامة
-- ----------------------------------------------------------------------------
create table if not exists public.suggestions (
  id         uuid primary key default gen_random_uuid(),
  name       text,
  message    text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- الفهارس
-- ----------------------------------------------------------------------------
create index if not exists series_created_at_idx
  on public.series (created_at desc);

create index if not exists lessons_series_order_idx
  on public.lessons (series_id, order_no);

create index if not exists notifications_created_at_idx
  on public.notifications (created_at desc);

create index if not exists achievements_user_idx
  on public.achievements (user_id);

-- ----------------------------------------------------------------------------
-- الصلاحيات — Supabase يمنح anon/authenticated صلاحيات الجداول الجديدة
-- افتراضيًا، والمنح الصريح هنا يجعل الملف كافيًا بذاته وقابلًا للتطبيق في أي
-- مشروع. الصلاحية لا تتجاوز RLS: السياسات تحت هي التي تحدّد الصفوف.
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.series, public.lessons, public.notifications
  to anon, authenticated;

grant insert on public.suggestions to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.achievements to authenticated;

-- ----------------------------------------------------------------------------
-- RLS — مفعّلة على كل جدول، ولا سياسة "الكل مسموح" (SPEC.md §9)
-- ----------------------------------------------------------------------------
alter table public.series        enable row level security;
alter table public.lessons       enable row level security;
alter table public.notifications enable row level security;
alter table public.profiles      enable row level security;
alter table public.achievements  enable row level security;
alter table public.suggestions   enable row level security;

-- قراءة عامة للسلاسل والدروس والإشعارات
drop policy if exists "series are public" on public.series;
create policy "series are public"
  on public.series for select
  to anon, authenticated
  using (true);

drop policy if exists "lessons are public" on public.lessons;
create policy "lessons are public"
  on public.lessons for select
  to anon, authenticated
  using (true);

drop policy if exists "notifications are public" on public.notifications;
create policy "notifications are public"
  on public.notifications for select
  to anon, authenticated
  using (true);

-- الاقتراحات: إدخال فقط للجميع، ولا قراءة عامة
drop policy if exists "anyone can send a suggestion" on public.suggestions;
create policy "anyone can send a suggestion"
  on public.suggestions for insert
  to anon, authenticated
  with check (char_length(message) between 1 and 2000);

-- الملف الشخصي: صاحب الصف فقط
drop policy if exists "own profile is readable" on public.profiles;
create policy "own profile is readable"
  on public.profiles for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "own profile is insertable" on public.profiles;
create policy "own profile is insertable"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "own profile is updatable" on public.profiles;
create policy "own profile is updatable"
  on public.profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- الإنجازات: صاحب الصف فقط
drop policy if exists "own achievements are readable" on public.achievements;
create policy "own achievements are readable"
  on public.achievements for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "own achievements are insertable" on public.achievements;
create policy "own achievements are insertable"
  on public.achievements for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "own achievements are updatable" on public.achievements;
create policy "own achievements are updatable"
  on public.achievements for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- حقول إضافية في profiles لحسابات المستخدمين الجدد
-- (الهاتف اختياري، والجنس والدولة افتراضيًا ذكر / مصر)
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists gender text;
alter table public.profiles add column if not exists country text;
