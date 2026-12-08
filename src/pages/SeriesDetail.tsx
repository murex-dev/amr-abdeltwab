import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchLessons, fetchSeriesBySlug, type Lesson, type Series } from '../lib/series';
import { supabase } from '../lib/supabase';
import {
  fetchEnrollment,
  fetchListenedLessonIds,
  joinSeries,
  markLessonListened,
  unmarkLessonListened,
} from '../lib/progress';

const SHEIKH_IMAGE = `${import.meta.env.BASE_URL}sheikh-amr.jpg`;

function lessonLinks(lesson: Lesson) {
  const links: { label: string; url: string }[] = [];
  if (lesson.youtube_url) links.push({ label: 'عرض على يوتيوب', url: lesson.youtube_url });
  if (lesson.telegram_url) links.push({ label: 'عرض من تليجرام', url: lesson.telegram_url });
  if (lesson.podcast_apple_url) links.push({ label: 'الاستماع على Apple Podcasts', url: lesson.podcast_apple_url });
  if (lesson.podcast_spotify_url) links.push({ label: 'الاستماع على Spotify', url: lesson.podcast_spotify_url });
  return links;
}

function formatDuration(seconds: number | null): string | null {
  if (!seconds) return null;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

function parseTelegramPost(url: string): { channel: string; post: string } | null {
  const match = url.match(/t\.me\/([^/?#]+)\/(\d+)/);
  return match ? { channel: match[1], post: match[2] } : null;
}

function youtubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return match ? match[1] : null;
}

export default function SeriesDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [series, setSeries] = useState<Series | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [listened, setListened] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<'video' | 'audio'>('video');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const telegramRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<HTMLElement | null>(null);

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
        setSelectedId(ls[0]?.id ?? null);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    supabase!.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setAuthChecked(true);
    });
    const { data } = supabase!.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!series || !userId || lessons.length === 0) return;
    (async () => {
      try {
        const [isEnrolled, listenedIds] = await Promise.all([
          fetchEnrollment(userId, series.id),
          fetchListenedLessonIds(userId, lessons.map((l) => l.id)),
        ]);
        setEnrolled(isEnrolled);
        setListened(listenedIds);
      } catch {
        setNotice('تعذّر تحميل تقدّمك في هذه الدورة، حاول تحديث الصفحة.');
      }
    })();
  }, [series, userId, lessons]);

  const selected = lessons.find((l) => l.id === selectedId) ?? lessons[0] ?? null;
  const telegram = selected?.telegram_url ? parseTelegramPost(selected.telegram_url) : null;
  const telegramKey = telegram ? `${telegram.channel}/${telegram.post}` : '';
  const youtube = selected?.youtube_url ? youtubeId(selected.youtube_url) : null;

  useEffect(() => {
    if (!telegramKey || mode !== 'video' || !telegramRef.current) return;
    const container = telegramRef.current;
    container.innerHTML = '';
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://telegram.org/js/telegram-widget.js?24';
    script.setAttribute('data-telegram-post', telegramKey);
    script.setAttribute('data-width', '100%');
    container.appendChild(script);
  }, [telegramKey, mode]);

  const total = lessons.length;
  const listenedCount = lessons.filter((l) => listened.has(l.id)).length;
  const percent = total === 0 ? 0 : Math.round((listenedCount / total) * 100);
  const complete = enrolled && total > 0 && listenedCount === total;
  const totalDuration = lessons.reduce((sum, l) => sum + (l.duration_seconds ?? 0), 0);

  async function handleJoin() {
    if (!userId || !series) return;
    setBusy(true);
    setNotice('');
    try {
      await joinSeries(userId, series.id);
      setEnrolled(true);
      setNotice('انضممت إلى الدورة، وسيظهر تقدّمك هنا.');
    } catch {
      setNotice('تعذّر الانضمام إلى الدورة، حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleListened(lesson: Lesson) {
    if (!userId) {
      setNotice('تسجيل الاستماع يحتاج إلى تسجيل الدخول والانضمام إلى الدورة.');
      return;
    }
    if (!enrolled) {
      setNotice('انضم إلى الدورة أولًا لتسجيل الاستماع.');
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      if (listened.has(lesson.id)) {
        await unmarkLessonListened(userId, lesson.id);
        setListened((prev) => {
          const next = new Set(prev);
          next.delete(lesson.id);
          return next;
        });
        setNotice('تم إلغاء تسجيل الاستماع لهذا الدرس.');
      } else {
        await markLessonListened(userId, lesson.id);
        setListened((prev) => new Set(prev).add(lesson.id));
        setNotice('تم تسجيل الاستماع، بارك الله فيك.');
      }
    } catch {
      setNotice('تعذّر حفظ الاستماع، حاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  }

  function selectLesson(id: string, playMode?: 'video' | 'audio') {
    if (playMode) setMode(playMode);
    setSelectedId(id);
    playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="h-10 w-2/3 bg-[#e5e5e5] dark:bg-[#202020] rounded animate-pulse" />
        <div className="mt-4 h-5 w-1/2 bg-[#e5e5e5] dark:bg-[#202020] rounded animate-pulse" />
      </div>
    );
  }

  if (notFound || !series) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">السلسلة غير موجودة</h1>
        <Link to="/series" className="text-[#8C6D1F] underline">العودة إلى السلاسل</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 md:py-10">
      <Link to="/series" className="inline-block mb-6 text-[#8C6D1F] font-semibold hover:underline">
        ← العودة إلى السلاسل
      </Link>

      <section className="rounded-3xl bg-[#17130a] text-[#FAF6ED] px-6 py-8 md:px-10 md:py-12 shadow-sm">
        {series.is_new && (
          <span className="inline-block rounded-full bg-[#8C6D1F] px-3 py-1 text-xs font-bold text-white">جديد</span>
        )}
        <h1 className="mt-4 text-3xl md:text-5xl font-extrabold leading-snug">{series.title}</h1>
        <div className="mt-5 h-1 w-16 rounded-full bg-[#8C6D1F]" />
        {series.description && (
          <p className="mt-5 text-base md:text-lg leading-loose text-[#e8e0cc] max-w-3xl">{series.description}</p>
        )}
        <p className="mt-6 text-sm text-[#d8cfae]">
          {total} {total === 1 ? 'درس' : 'دروس'}
          {totalDuration > 0 && ` · المدة الإجمالية ${formatDuration(totalDuration)}`}
        </p>

        <div className="mt-8 border-t border-white/15 pt-6">
          {!authChecked ? null : !userId ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="leading-relaxed">سجّل الدخول للانضمام إلى الدورة وتسجيل الاستماع.</p>
              <Link to="/login" className="shrink-0 rounded-full bg-[#8C6D1F] px-6 py-2.5 text-center font-bold text-white hover:bg-[#7a5f1a]">تسجيل الدخول</Link>
            </div>
          ) : !enrolled ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="leading-relaxed">انضم إلى الدورة ليظهر تقدّمك في الاستماع.</p>
              <button type="button" onClick={handleJoin} disabled={busy} className="shrink-0 rounded-full bg-[#8C6D1F] px-6 py-2.5 font-bold text-white hover:bg-[#7a5f1a] disabled:opacity-60">
                {busy ? 'جارٍ الانضمام…' : 'انضم للدورة'}
              </button>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-bold">تقدّمك في هذه الدورة</span>
                <span className="text-sm text-[#d8cfae]">{listenedCount} من {total} {complete ? '· أكملت الدورة' : ''}</span>
              </div>
              <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="تقدّمك في هذه الدورة" className="mt-3 h-2.5 w-full rounded-full bg-white/20">
                <div style={{ width: `${percent}%` }} className="h-full rounded-full bg-[#c9a227] transition-all" />
              </div>
              <p className="mt-2 text-sm text-[#d8cfae]">{percent}%</p>
              {complete && <p className="mt-2 font-bold text-[#e8c95a]">أكملت الدورة، بارك الله فيك.</p>}
            </div>
          )}
        </div>
      </section>

      {notice && (
        <p role="status" className="mt-4 rounded-2xl border border-[#e3d9bd] dark:border-[#3a3221] bg-[#FAF6ED] dark:bg-[#221d12] px-4 py-3 text-sm leading-relaxed">{notice} {!userId && (<> <Link to="/login" className="font-bold text-[#8C6D1F] underline">تسجيل الدخول</Link></>)}</p>
      )}

      {selected && (
        <section ref={playerRef} className="mt-8 scroll-mt-24 rounded-3xl border border-[#e3d9bd] dark:border-[#3a3221] bg-[#FAF6ED] dark:bg-[#221d12] p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#8C6D1F]">المشغّل</p>
              <h2 className="mt-1 text-xl md:text-2xl font-extrabold leading-snug">{selected.title}</h2>
              {formatDuration(selected.duration_seconds) && (
                <p className="mt-1 text-sm text-[#5c5340] dark:text-[#d8cfb4]">المدة {formatDuration(selected.duration_seconds)}</p>
              )}
            </div>
            {telegram && (
              <div role="group" aria-label="وضع التشغيل" className="inline-flex shrink-0 self-start rounded-full border border-[#e3d9bd] dark:border-[#3a3221] bg-white dark:bg-[#1c1710] p-1">
                <button type="button" onClick={() => setMode('video')} aria-pressed={mode === 'video'} className={`rounded-full px-4 py-2 text-sm font-bold ${mode === 'video' ? 'bg-[#8C6D1F] text-white' : 'text-[#5c5340] dark:text-[#d8cfb4]'}`}>فيديو</button>
                <button type="button" onClick={() => setMode('audio')} aria-pressed={mode === 'audio'} className={`rounded-full px-4 py-2 text-sm font-bold ${mode === 'audio' ? 'bg-[#8C6D1F] text-white' : 'text-[#5c5340] dark:text-[#d8cfb4]'}`}>صوت فقط</button>
              </div>
            )}
          </div>

          <div className="mt-5">
            {telegram ? (
              <div className={mode === 'audio' ? 'hidden' : 'overflow-hidden rounded-2xl bg-white dark:bg-[#1c1710]'}>
                <div ref={telegramRef} />
              </div>
            ) : youtube ? (
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <iframe className="h-full w-full" src={`https://www.youtube.com/embed/${youtube}`} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            ) : (
              <p className="rounded-2xl bg-white dark:bg-[#1c1710] px-4 py-6 text-center leading-relaxed">لا يوجد مشغّل مضمّن لهذا الدرس بعد، ويمكنك فتحه من الروابط أدناه.</p>
            )}
          </div>

          {telegram && mode === 'audio' && (
            <div className="mt-3 flex flex-col gap-1 rounded-2xl border border-[#e3d9bd] dark:border-[#3a3221] bg-white dark:bg-[#1c1710] px-4 py-3">
              <p className="font-bold">{selected.title}</p>
              <p className="text-sm leading-relaxed text-[#5c5340] dark:text-[#d8cfb4]">وضع الصوت فقط — الفيديو مطوي. لا يوجد ملف صوتي منفصل، وتضمين تيليجرام لا يشغّل وسائط هذا الدرس داخل الصفحة، فالتشغيل يتم من تيليجرام.</p>
            </div>
          )}

          {telegram && mode === 'video' && (
            <p className="mt-3 text-sm leading-relaxed text-[#5c5340] dark:text-[#d8cfb4]">التشغيل يتم داخل تضمين تيليجرام الرسمي؛ لا يوجد ملف صوتي منفصل لهذا الدرس. ملاحظة: تيليجرام يعرض هذا الفيديو بصورة مصغّرة فقط ولا يشغّله داخل الصفحة لأنه كبير، فاضغط «فتح في تيليجرام» للتشغيل.</p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => handleToggleListened(selected)} disabled={busy} className={`rounded-full px-5 py-2.5 text-sm font-bold ${listened.has(selected.id) ? 'bg-[#2e6b34] text-white' : 'bg-[#8C6D1F] text-white hover:bg-[#7a5f1a]'} disabled:opacity-60`}>
              {listened.has(selected.id) ? 'تم الاستماع ✓' : 'تم الاستماع'}
            </button>
            {listened.has(selected.id) && (
              <button type="button" onClick={() => handleToggleListened(selected)} disabled={busy} className="rounded-full border border-[#8C6D1F] px-5 py-2.5 text-sm font-bold text-[#8C6D1F] disabled:opacity-60">إلغاء تسجيل الاستماع</button>
            )}
            {selected.telegram_url && (
              <a href={selected.telegram_url} target="_blank" rel="noreferrer" className="rounded-full border border-[#c9c2a8] dark:border-[#4a412c] bg-white dark:bg-[#1c1710] px-5 py-2.5 text-sm font-bold text-[#5c5340] dark:text-[#d8cfb4]">فتح في تيليجرام</a>
            )}
          </div>
          {(!userId || !enrolled) && (
            <p className="mt-3 text-sm leading-relaxed text-[#5c5340] dark:text-[#d8cfb4]">المشاهدة متاحة للجميع، أما تسجيل الاستماع فيحتاج إلى تسجيل الدخول والانضمام إلى الدورة.</p>
          )}
        </section>
      )}

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold">الدروس</h2>
            <div className="mt-2 h-1 w-14 rounded-full bg-[#8C6D1F]" />
          </div>
          <span className="shrink-0 text-sm text-[#5c5340] dark:text-[#d8cfb4]">{total} {total === 1 ? 'درس' : 'دروس'}</span>
        </div>

        {lessons.length === 0 ? (
          <p className="mt-6 leading-relaxed">لا توجد دروس بعد في هذه السلسلة.</p>
        ) : (
          <ol className="mt-6 space-y-4">
            {lessons.map((lesson, index) => {
              const isSelected = selected?.id === lesson.id;
              const isListened = listened.has(lesson.id);
              const duration = formatDuration(lesson.duration_seconds);
              const otherLinks = lessonLinks(lesson).filter((link) => link.url !== lesson.telegram_url);
              return (
                <li key={lesson.id} className={`overflow-hidden rounded-3xl border bg-white dark:bg-[#1c1710] p-4 sm:p-5 shadow-sm ${isSelected ? 'border-[#8C6D1F] ring-1 ring-[#8C6D1F]' : 'border-[#ece7d8] dark:border-[#2c2618]'}`}>
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="relative shrink-0">
                      <img src={SHEIKH_IMAGE} alt="الشيخ عمرو عبد التواب" className="h-44 w-full rounded-2xl object-cover sm:h-44 sm:w-44" />
                      <span className="absolute top-2 start-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#17130a]/80 text-sm font-bold text-white">{index + 1}</span>
                      {duration && <span className="absolute bottom-2 end-2 rounded-full bg-[#17130a]/80 px-3 py-1 text-xs font-bold text-white">{duration}</span>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#8C6D1F]">الدرس {index + 1} من {total} · {series.title}</p>
                      <h3 className="mt-1 text-base md:text-lg font-bold leading-snug">{lesson.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#5c5340] dark:text-[#d8cfb4]">المدة {duration ?? 'غير محددة'}{isListened ? ' · تم الاستماع ✓' : ''}</p>
                      {isListened && <span className="mt-2 inline-block rounded-full bg-[#e7f2e4] px-3 py-1 text-xs font-bold text-[#2e6b34]">تم الاستماع ✓</span>}
                      <p className="mt-3 text-xs font-bold text-[#5c5340] dark:text-[#d8cfb4]">خيارات التشغيل:</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button type="button" onClick={() => selectLesson(lesson.id, 'audio')} className="rounded-full bg-[#8C6D1F] px-5 py-2 text-sm font-bold text-white hover:bg-[#7a5f1a]">{isSelected && mode === 'audio' ? 'يُعرض الآن كصوت فقط' : 'تشغيل صوت فقط'}</button>
                        <button type="button" onClick={() => selectLesson(lesson.id, 'video')} className="rounded-full bg-[#17130a] px-5 py-2 text-sm font-bold text-white hover:bg-[#2b2413]">{isSelected && mode === 'video' ? 'يُعرض الآن كفيديو' : 'تشغيل فيديو'}</button>
                        {lesson.telegram_url && (
                          <a href={lesson.telegram_url} target="_blank" rel="noreferrer" className="rounded-full border border-[#8C6D1F] px-5 py-2 text-sm font-bold text-[#8C6D1F]">فتح في تيليجرام</a>
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {isListened ? (
                          <button type="button" onClick={() => handleToggleListened(lesson)} disabled={busy} className="rounded-full border border-[#8C6D1F] px-5 py-2 text-sm font-bold text-[#8C6D1F] disabled:opacity-60">إلغاء تسجيل الاستماع</button>
                        ) : (
                          <button type="button" onClick={() => handleToggleListened(lesson)} disabled={busy} className="rounded-full bg-[#8C6D1F] px-5 py-2 text-sm font-bold text-white hover:bg-[#7a5f1a] disabled:opacity-60">تم الاستماع</button>
                        )}
                        {otherLinks.map((link) => (
                          <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="rounded-full border border-[#c9c2a8] dark:border-[#4a412c] px-4 py-2 text-sm font-semibold text-[#5c5340] dark:text-[#d8cfb4] hover:border-[#8C6D1F] hover:text-[#8C6D1F]">{link.label}</a>
                        ))}
                      </div>
                      {(!userId || !enrolled) && (
                        <p className="mt-2 text-xs leading-relaxed text-[#5c5340] dark:text-[#d8cfb4]"><Link to="/login" className="font-bold text-[#8C6D1F] underline">سجّل الدخول</Link> وانضم إلى الدورة لتسجيل الاستماع.</p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
