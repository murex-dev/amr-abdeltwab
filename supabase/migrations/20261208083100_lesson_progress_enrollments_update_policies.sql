-- سياسات تحديث خاصة بعمليات upsert على enrollments وlesson_progress.
-- يستخدم كود التقدّم (src/lib/progress.ts) دالة upsert عند الانضمام إلى دورة
-- وعند تسجيل الاستماع، ومسار التحديث في upsert يحتاج إلى سياسة UPDATE،
-- وإلا رفضت قاعدة البيانات العملية عند وجود الصف أصلًا.

drop policy if exists "enrollments_update_own" on public.enrollments;
create policy "enrollments_update_own"
  on public.enrollments
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "lesson_progress_update_own" on public.lesson_progress;
create policy "lesson_progress_update_own"
  on public.lesson_progress
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
