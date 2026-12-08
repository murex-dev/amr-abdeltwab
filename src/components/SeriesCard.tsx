import { Link } from 'react-router-dom';
import type { Series } from '../lib/series';

type Props = {
  series: Series;
  lessonCount?: number;
};

export default function SeriesCard({ series, lessonCount }: Props) {
  const share = async () => {
    const url = `${window.location.origin}/series/${series.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: series.title, url });
      } catch {
        /* user cancelled */
      }
    } else {
      await navigator.clipboard.writeText(url);
      alert('تم نسخ رابط السلسلة');
    }
  };

  const lessonLabel =
    lessonCount === undefined
      ? 'محاضرات السلسلة'
      : lessonCount === 1
        ? 'محاضرة واحدة'
        : lessonCount === 2
          ? 'محاضرتان'
          : lessonCount <= 10
            ? `${lessonCount} محاضرات`
            : `${lessonCount} محاضرة`;

  return (
    <article className="bg-surface rounded-xl border border-border overflow-hidden shadow-sm hover:shadow-md hover:border-gold-700/50 dark:hover:border-gold-400/50 transition">
      <Link to={`/series/${series.slug}`}>
        {series.cover_url ? (
          <img
            src={series.cover_url}
            alt={series.title}
            loading="lazy"
            className="w-full h-36 sm:h-44 object-cover"
          />
        ) : (
          <div className="relative w-full h-36 sm:h-44 overflow-hidden">
            <img
              src={`${import.meta.env.BASE_URL}sheikh-amr.jpg`}
              alt={series.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-[#0b2a5b]/75" aria-hidden="true" />
            <span className="relative flex h-full items-center justify-center px-4 font-display text-xl sm:text-2xl font-bold text-white text-center leading-snug">
              {series.title}
            </span>
          </div>
        )}
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/series/${series.slug}`}>
            <h3 className="font-bold text-lg leading-snug hover:text-gold-700 dark:hover:text-gold-400">
              {series.title}
            </h3>
          </Link>
          {series.is_new && (
            <span className="shrink-0 text-xs font-bold px-2 py-1 rounded-full bg-gold-700 text-white">
              جديد
            </span>
          )}
        </div>
        {series.description && (
          <p className="mt-2 text-sm text-muted line-clamp-2">
            {series.description}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-muted">
            {lessonLabel}
          </span>
          <button
            type="button"
            onClick={share}
            className="text-sm font-semibold text-gold-700 dark:text-gold-400 hover:underline"
          >
            مشاركة السلسلة
          </button>
        </div>
      </div>
    </article>
  );
}
