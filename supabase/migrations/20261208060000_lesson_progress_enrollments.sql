-- الانضمام إلى الدورات وتسجيل الاستماع
-- ينشئ جدولَي enrollments و lesson_progress مع سياسات RLS
-- تسمح لكل مستخدم بالاطلاع على صفوفه وإضافتها وحذفها فقط.

create table if not exists public.enrollments (
  user_id uuid not null references auth.users (id) on delete cascade,
  series_id uuid not null references public.series (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (user_id, series_id)
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  listened_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create index if not exists enrollments_series_id_idx on public.enrollments (series_id);
create index if not exists lesson_progress_lesson_id_idx on public.lesson_progress (lesson_id);

alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;

drop policy if exists "enrollments_select_own" on public.enrollments;
create policy "enrollments_select_own" on public.enrollments
  for select using (auth.uid() = user_id);

drop policy if exists "enrollments_insert_own" on public.enrollments;
create policy "enrollments_insert_own" on public.enrollments
  for insert with check (auth.uid() = user_id);

drop policy if exists "enrollments_delete_own" on public.enrollments;
create policy "enrollments_delete_own" on public.enrollments
  for delete using (auth.uid() = user_id);

drop policy if exists "lesson_progress_select_own" on public.lesson_progress;
create policy "lesson_progress_select_own" on public.lesson_progress
  for select using (auth.uid() = user_id);

drop policy if exists "lesson_progress_insert_own" on public.lesson_progress;
create policy "lesson_progress_insert_own" on public.lesson_progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "lesson_progress_delete_own" on public.lesson_progress;
create policy "lesson_progress_delete_own" on public.lesson_progress
  for delete using (auth.uid() = user_id);
