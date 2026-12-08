import { useEffect, useState } from 'react';
import SeriesCard from '../components/SeriesCard';
import SearchBar from '../components/SearchBar';
import { fetchSeries, searchSeries, type Series } from '../lib/series';

export default function Home() {
  const [query, setQuery] = useState('');
  const [series, setSeries] = useState<Series[]>([]);
  const [loading, setLoading] = useState(true);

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
        <div className="relative max-w-7xl mx-auto px-4 py-14 sm:py-16 md:py-28 text-center">
          <h1 className="font-display text-3xl sm:text-4xl md:text-6xl font-bold leading-tight drop-shadow-[0_2px_16px_rgba(0,0,0,0.7)]">
            عمرو عبد التواب
          </h1>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl text-[#d9b64a] font-semibold [text-shadow:0_1px_12px_rgba(0,0,0,0.9)]">
            مكتبة شاملة لمحاضرات وخطب الشيخ عمرو عبد التواب
          </p>
          <p className="mt-3 text-sm sm:text-base text-white/90 max-w-2xl mx-auto [text-shadow:0_1px_10px_rgba(0,0,0,0.85)]">
            وَإِنَّهَا لَشِرْعَةُ السَّمَاءِ؛ غَيِّرْ نَفْسَكَ تُغَيِّرِ التَّارِيخَ
          </p>
        </div>
      </section>

      {/* Series grid */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-xl sm:text-2xl font-extrabold">السلاسل العلمية</h2>
        <span className="mt-2 block h-1 w-16 rounded-full bg-[#8C6D1F]" />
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
          <div className="text-center py-16 border border-dashed border-[#e5e5e5] dark:border-[#292929] rounded-xl">
            <p className="text-lg font-bold">لا توجد سلاسل بعد</p>
            <p className="text-[#737373] mt-2">
              {query.trim()
                ? 'جرّب كلمة بحث مختلفة.'
                : 'ستظهر السلاسل هنا فور إضافتها من قاعدة البيانات.'}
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

      {/* About teaser */}
      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="bg-[#FAF6ED] dark:bg-[#171717] rounded-xl border border-[#e5e5e5] dark:border-[#292929] p-6 md:p-8 text-center">
          <h2 className="text-xl sm:text-2xl font-extrabold">عن الشيخ عمرو عبد التواب</h2>
          <p className="text-[#737373] mt-2">
            تعرّف على الشيخ ومسيرته العلمية والدعوية.
          </p>
        </div>
      </section>
    </div>
  );
}
