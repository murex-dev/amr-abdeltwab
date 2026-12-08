-- ============================================================
-- موقع الشيخ عمرو عبد التواب — مخطط قاعدة البيانات
-- Supabase (Free) — يُطبَّق من SQL Editor بالترتيب كما هو هنا.
-- لا أسرار في هذا الملف. لا بيانات وهمية.
-- ============================================================

-- ---------- السلاسل العلمية ----------
create table if not exists public.series (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  cover_url text,
  is_new boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- الدروس ----------
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.series (id) on delete cascade,
  title text not null,
  order_no int not null default 0,
  thumbnail_url text,
  youtube_url text,
  telegram_url text,
  podcast_apple_url text,
  podcast_spotify_url text,
  duration_seconds int,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- الإشعارات ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  link text,
  created_at timestamptz not null default now()
);

-- ---------- ملفات المستخدمين ----------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  display_name text,
  created_at timestamptz not null default now()
);

-- ---------- إنجازات المستخدمين ----------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  series_id uuid not null references public.series (id) on delete cascade,
  progress int not null default 0 check (progress >= 0 and progress <= 100),
  updated_at timestamptz not null default now(),
  unique (user_id, series_id)
);

-- ---------- الاقتراحات ----------
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  name text,
  message text not null,
  created_at timestamptz not null default now()
);

-- ---------- الفهارس ----------
create index if not exists lessons_series_id_idx on public.lessons (series_id);
create index if not exists lessons_series_order_idx on public.lessons (series_id, order_no);
create index if not exists lessons_published_idx on public.lessons (published_at desc);
create index if not exists series_slug_idx on public.series (slug);
create index if not exists notifications_created_idx on public.notifications (created_at desc);
create index if not exists achievements_user_idx on public.achievements (user_id);
create index if not exists suggestions_created_idx on public.suggestions (created_at desc);

-- ---------- RLS ----------
alter table public.series enable row level security;
alter table public.lessons enable row level security;
alter table public.notifications enable row level security;
alter table public.profiles enable row level security;
alter table public.achievements enable row level security;
alter table public.suggestions enable row level security;

-- قراءة عامة للسلاسل والدروس والإشعارات (محتوى عام للجميع)
create policy "series public read" on public.series
  for select using (true);

create policy "lessons public read" on public.lessons
  for select using (true);

create policy "notifications public read" on public.notifications
  for select using (true);

-- الاقتراحات: إدخال فقط للجميع، بلا قراءة عامة
create policy "suggestions insert only" on public.suggestions
  for insert with check (true);

-- البروفايل: صفوف صاحب الحساب فقط
create policy "profiles own select" on public.profiles
  for select using (auth.uid() = user_id);

create policy "profiles own insert" on public.profiles
  for insert with check (auth.uid() = user_id);

create policy "profiles own update" on public.profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- الإنجازات: صفوف صاحب الحساب فقط
create policy "achievements own select" on public.achievements
  for select using (auth.uid() = user_id);

create policy "achievements own insert" on public.achievements
  for insert with check (auth.uid() = user_id);

create policy "achievements own update" on public.achievements
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
