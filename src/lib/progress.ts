import { supabase } from './supabase';

/**
 * الانضمام إلى الدورات وتسجيل الاستماع في Supabase.
 * الجدولان enrollments و lesson_progress محميان بسياسات RLS
 * تسمح لكل مستخدم بالاطلاع على صفوفه وإضافتها وحذفها فقط.
 */

export async function fetchEnrollment(userId: string, seriesId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('enrollments')
    .select('series_id')
    .eq('user_id', userId)
    .eq('series_id', seriesId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function joinSeries(userId: string, seriesId: string): Promise<void> {
  const { error } = await supabase
    .from('enrollments')
    .upsert({ user_id: userId, series_id: seriesId }, { onConflict: 'user_id,series_id' });
  if (error) throw error;
}

export async function fetchListenedLessonIds(userId: string, lessonIds: string[]): Promise<Set<string>> {
  if (lessonIds.length === 0) return new Set();
  const { data, error } = await supabase
    .from('lesson_progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .in('lesson_id', lessonIds);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.lesson_id as string));
}

export async function markLessonListened(userId: string, lessonId: string): Promise<void> {
  const { error } = await supabase
    .from('lesson_progress')
    .upsert({ user_id: userId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id' });
  if (error) throw error;
}

export async function unmarkLessonListened(userId: string, lessonId: string): Promise<void> {
  const { error } = await supabase
    .from('lesson_progress')
    .delete()
    .eq('user_id', userId)
    .eq('lesson_id', lessonId);
  if (error) throw error;
}
