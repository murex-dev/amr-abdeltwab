import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchLessons,
  fetchSeriesBySlug,
  type Lesson,
  type Series,
} from '../lib/series';

function lessonLinks(lesson: Lesson) {
  const links: { label: string; url: string }[] = [];
  if (lesson.youtube_url)
    links.push({ label: 'عرض على يوتيوب', url: lesson.youtube_url });
  if (lesson.telegram_url)
    links.push({ label: 'عرض من تليجرام', url: lesson.telegram_url });
  if (lesson.podcast_apple_url)
    links.push({ label: 'الاستماع على Apple Podcasts', url: lesson.podcast_apple_url });
  if (lesson.podcast_spotify_url)
    links.push({ label: 'الاستماع على Spotify', url: lesson.podcast_spotify_url });
  return links;
}

export default function SeriesDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [series, setSeries] = useState<Series | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      if (!slug) return;
      const s = await fetchSeriesBySlug(slug);
      if (cancelled) return;
      if (!s) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setSeries(s);
      const ls = await fetchLessons(s.id);
      if (!cancelled) {
        setLessons(ls);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="h-10 w-2/3 bg-[#e5e5e5] dark:bg-[#202020] rounded animate-pulse" />
        <div className="mt-4 h-5 w-1/2 bg-[#e5e5e5] dark:bg-[#202020] rounded animate-pulse" />
      </div>
    );
  }

  if (notFound || !series) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-xl font-bold">السلسلة غير موجودة</p>
        <p className="text-[#737373] mt-2">ربما حُذفت أو تغيّر رابطها.</p>
        <Link to="/" className="inline-block mt-6 px-5 py-3 rounded-lg bg-[#0b2a5b] text-white font-bold">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <Link to="/" className="text-sm font-semibold text-[#2563eb]">
        ← العودة إلى السلاسل
      </Link>
      <h1 className="mt-4 text-3xl md:text-4xl font-extrabold">{series.title}</h1>
      {series.is_new && (
        <span className="inline-block mt-3 text-xs font-bold px-2 py-1 rounded-full bg-[#c9a227] text-white">
          جديد
        </span>
      )}
      {series.description && (
        <p className="mt-3 text-[#737373] leading-relaxed">{series.description}</p>
      )}

      <h2 className="mt-10 mb-4 text-xl font-extrabold">
        الدروس ({lessons.length})
      </h2>

      {lessons.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-[#e5e5e5] dark:border-[#292929] rounded-xl">
          <p className="font-bold">لا توجد دروس في هذه السلسلة بعد</p>
          <p className="text-[#737373] mt-2">ستظهر الدروس هنا فور إضافتها.</p>
        </div>
      ) : (
        <ol className="space-y-3">
          {lessons.map((lesson, i) => (
            <li
              key={lesson.id}
              className="bg-white dark:bg-[#171717] rounded-xl border border-[#e5e5e5] dark:border-[#292929] p-4"
            >
              <div className="flex items-start gap-3">
                <span className="shrink-0 w-8 h-8 rounded-full bg-[#0b2a5b] text-white flex items-center justify-center font-bold text-sm">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-bold leading-snug">{lesson.title}</p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {lessonLinks(lesson).map((l) => (
                      <a
                        key={l.label}
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-[#2563eb] hover:underline"
                      >
                        {l.label}
                      </a>
                    ))}
                    {lessonLinks(lesson).length === 0 && (
                      <span className="text-sm text-[#737373]">
                        روابط المشاهدة ستُضاف قريبًا.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
