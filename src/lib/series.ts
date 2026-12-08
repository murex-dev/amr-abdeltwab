import { getSupabase } from './supabase';

export type Series = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  is_new: boolean;
  created_at: string;
  lesson_count?: number;
};

export type Lesson = {
  id: string;
  series_id: string;
  title: string;
  order_no: number;
  thumbnail_url: string | null;
  youtube_url: string | null;
  telegram_url: string | null;
  podcast_apple_url: string | null;
  podcast_spotify_url: string | null;
  duration_seconds: number | null;
  published_at: string | null;
};

const PAGE_SIZE = 24;

/** List series, newest first, paginated. Returns [] when not configured. */
export async function fetchSeries(page = 0): Promise<Series[]> {
  const client = getSupabase();
  if (!client) return [];
  const { data, error } = await client
    .from('series')
    .select('id, slug, title, description, cover_url, is_new, created_at')
    .order('created_at', { ascending: false })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (error) {
    console.error('fetchSeries failed', error.message);
    return [];
  }
  return (data ?? []) as Series[];
}

/** Search series by title (PostgreSQL ILIKE). Empty query returns all. */
export async function searchSeries(query: string, page = 0): Promise<Series[]> {
  const client = getSupabase();
  if (!client) return [];
  const q = query.trim();
  let req = client
    .from('series')
    .select('id, slug, title, description, cover_url, is_new, created_at')
    .order('created_at', { ascending: false })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (q) req = req.ilike('title', `%${q}%`);
  const { data, error } = await req;
  if (error) {
    console.error('searchSeries failed', error.message);
    return [];
  }
  return (data ?? []) as Series[];
}

/** One series by slug, or null. */
export async function fetchSeriesBySlug(slug: string): Promise<Series | null> {
  const client = getSupabase();
  if (!client) return null;
  const { data, error } = await client
    .from('series')
    .select('id, slug, title, description, cover_url, is_new, created_at')
    .eq('slug', slug)
    .maybeSingle();
  if (error) {
    console.error('fetchSeriesBySlug failed', error.message);
    return null;
  }
  return (data ?? null) as Series | null;
}

/** Lessons of a series, in order, paginated. */
export async function fetchLessons(
  seriesId: string,
  page = 0,
): Promise<Lesson[]> {
  const client = getSupabase();
  if (!client) return [];
  const { data, error } = await client
    .from('lessons')
    .select('*')
    .eq('series_id', seriesId)
    .order('order_no', { ascending: true })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (error) {
    console.error('fetchLessons failed', error.message);
    return [];
  }
  return (data ?? []) as Lesson[];
}

/** Count lessons in a series (for the card badge). */
export async function countLessons(seriesId: string): Promise<number> {
  const client = getSupabase();
  if (!client) return 0;
  const { count, error } = await client
    .from('lessons')
    .select('id', { count: 'exact', head: true })
    .eq('series_id', seriesId);
  if (error) return 0;
  return count ?? 0;
}
