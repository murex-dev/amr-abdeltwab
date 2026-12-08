import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SeriesCard from '../components/SeriesCard';
import SearchBar from '../components/SearchBar';
import {
  countLessons,
  fetchLessons,
  fetchSeries,
  fetchSeriesBySlug,
  searchSeries,
  type Lesson,
  type Series,
} from '../lib/series';

export default function Home() {
  const [query, setQuery] = useState('');
  const [series, setSeries] = useState<Series[]>([]);
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState<Series | null>(null);
  const [featuredLessons, setFeaturedLessons] = useState<Lesson[]>([]);
  const [featuredLessonCount, setFeaturedLessonCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const load = query.trim() ? searchSeries(query) : fetchSeries(0);
    load.then((rows) => {
      if (!cancelled) {
        setSeries(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    fetchSeriesBySlug('idaat-manhajiyya')
      .then(async (row) => {
        if (cancelled || !row) return;
        setFeatured(row);
        try {
          const [lessons, count] = await Promise.all([
            fetchLessons(row.id),
            countLessons(row.id),
          ]);
          if (!cancelled) {
            setFeaturedLessons(lessons);
            setFeaturedLessonCount(count);
          }
        } catch {
          // تبقى البطاقة المميزة دون تفاصيل الدروس إن تعذّر تحميلها
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredFirstLesson = featuredLessons[0];
  const featuredTelegramUrl = featuredFirstLesson?.telegram_url ?? null;
  const featuredLessonLabel =
    featuredLessonCount === 0
      ? 'لا توجد محاضرات بعد'
      : featuredLessonCount === 1
        ? 'محاضرة واحدة'
        : featuredLessonCount === 2
          ? 'محاضرتان'
          : featuredLessonCount <= 10
            ? `${featuredLessonCount} محاضرات`
            : `${featuredLessonCount} محاضرة`;

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#0b2a5b] text-white">
        <img
          src={`${import.meta.env.BASE_URL}hero-night.jpg`}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full scale-105 object-cover object-[50%_32%]"
        />
        {/* ظل من فوق: أغمق عند العنوان وأخف ناحية أسفل الصورة */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-[#04122b]/95 via-[#061a3c]/80 to-[#0b2a5b]/65 dark:from-black/95 dark:via-black/85 dark:to-black/70"
        />
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 py-14 sm:py-16 md:py-28 text-center">
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold leading-tight drop-shadow-[0_2px_16px_rgba(0,0,0,0.7)]">
            عمرو عبد التواب
          </h1>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl text-[#d9b64a] font-semibold [text-shadow:0_1px_12px_rgba(0,0,0,0.9)]">
            مكتبة شاملة لمحاضرات وخطب الشيخ عمرو عبد التواب
          </p>
          <p className="mt-3 text-sm sm:text-base text-white/90 max-w-2xl mx-auto [text-shadow:0_1px_10px_rgba(0,0,0,0.85)]">
            «طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ»
          </p>
          <p className="mt-2 text-sm text-white/80">حديث شريف</p>
          {featured && (
            <article aria-label="السلسلة المميزة" className="mx-auto mt-10 max-w-2xl rounded-xl border border-white/20 bg-white/10 p-6 text-start shadow-lg backdrop-blur">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#d9b64a] px-3 py-1 text-xs font-bold text-[#0b2a5b]">سلسلة مميزة</span>
                {featured.is_new && (
                  <span className="rounded-full bg-[#d9b64a] px-3 py-1 text-xs font-bold text-[#0b2a5b]">جديد</span>
                )}
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-white">{featured.title}</h2>
              {featured.description && (
                <p className="mt-2 text-white/85">{featured.description}</p>
              )}
              {featuredLessonCount > 0 && (
                <p className="mt-3 text-sm text-white/85">
                  {featuredLessonLabel}
                  {featuredFirstLesson ? ` • أول درس: ${featuredFirstLesson.title}` : ''}
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={`/series/${featured.slug}`} className="rounded-full bg-[#d9b64a] px-5 py-2 text-sm font-bold text-[#0b2a5b] hover:bg-[#c8a83e]">
                  عرض السلسلة
                </Link>
                {featuredTelegramUrl && (
                  <a href={featuredTelegramUrl} target="_blank" rel="noreferrer" className="rounded-full border border-white/40 px-5 py-2 text-sm font-semibold text-white hover:border-white">
                    الاستماع عبر تيليجرام
                  </a>
                )}
              </div>
            </article>
          )}
        </div>
      </section>

      {/* Series grid */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-xl sm:text-2xl font-extrabold">السلاسل العلمية</h2>
        <span className="mt-2 block h-1 w-16 rounded-full bg-gold-700" />
        <div className="mt-6 mb-6 flex">
          <div className="w-full max-w-xl">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="ابحث في السلاسل العلمية"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-xl bg-[#e5e5e5] dark:bg-[#202020] animate-pulse"
              />
            ))}
          </div>
        ) : series.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl">
            <p className="text-lg font-bold">لا توجد سلاسل بعد</p>
            <p className="text-muted mt-2">
              {query.trim()
                ? 'جرّب كلمة بحث مختلفة.'
                : 'لا توجد سلاسل متاحة حاليًا.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {series.map((s) => (
              <SeriesCard key={s.id} series={s} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
