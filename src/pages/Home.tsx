import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
      <section className="bg-gradient-to-l from-[#0b2a5b] to-[#123b7a] text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-20 text-center">
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight">
            الشيخ عمرو عبد التواب
          </h1>
          <p className="mt-4 text-lg md:text-xl text-[#c9a227] font-semibold">
            مكتبة شاملة لمحاضرات وخطب الشيخ عمرو عبد التواب
          </p>
          <p className="mt-3 text-white/80 max-w-2xl mx-auto">
            وَإِنَّهَا لَشِرْعَةُ السَّمَاءِ؛ غَيِّرْ نَفْسَكَ تُغَيِّرِ التَّارِيخَ
          </p>
          <div className="mt-8">
            <SearchBar value={query} onChange={setQuery} />
          </div>
        </div>
      </section>

      {/* Series grid */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-2xl font-extrabold mb-6">السلاسل العلمية</h2>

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
        <div className="bg-white dark:bg-[#171717] rounded-xl border border-[#e5e5e5] dark:border-[#292929] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold">عن الشيخ عمرو عبد التواب</h2>
            <p className="text-[#737373] mt-2">
              تعرّف على الشيخ ومسيرته العلمية والدعوية.
            </p>
          </div>
          <Link
            to="/about"
            className="shrink-0 px-5 py-3 rounded-lg bg-[#0b2a5b] text-white font-bold hover:bg-[#123b7a]"
          >
            اقرأ المزيد
          </Link>
        </div>
      </section>
    </div>
  );
}
