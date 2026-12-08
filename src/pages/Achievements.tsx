import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSupabase } from '../lib/supabase';

/** Achievements page — requires login. Skeleton: shows honest empty state
    until real progress data is wired (table `achievements`). */
export default function Achievements() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const client = getSupabase();
    if (!client) {
      setSignedIn(false);
      return;
    }
    client.auth.getSession().then(({ data }) => {
      setSignedIn(Boolean(data.session));
    });
  }, []);

  if (signedIn === null) {
    return (
      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-16">
        <div className="h-8 w-1/2 bg-[#e5e5e5] dark:bg-[#202020] rounded animate-pulse" />
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-16 text-center">
        <h1 className="text-2xl sm:text-3xl font-extrabold">الإنجازات</h1>
        <span className="mt-2 block h-1 w-16 rounded-full bg-gold-700 dark:bg-gold-400 mx-auto" />
        <p className="text-muted mt-3">
          سجّل الدخول لمتابعة تقدّمك في السلاسل وإنجازاتك.
        </p>
        <Link
          to="/login"
          className="inline-block mt-6 px-5 py-3 rounded-lg bg-[#0b2a5b] text-white font-bold"
        >
          تسجيل الدخول
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold">إنجازاتك</h1>
      <span className="mt-2 block h-1 w-16 rounded-full bg-gold-700 dark:bg-gold-400" />
      <div className="mt-6 text-center py-12 border border-dashed border-border rounded-xl">
        <p className="font-bold">لا إنجازات بعد</p>
        <p className="text-muted mt-2">
          ابدأ سلسلة من الرئيسية وسيظهر تقدّمك هنا.
        </p>
        <Link to="/" className="inline-block mt-4 font-bold text-[#2563eb]">
          تصفح السلاسل ←
        </Link>
      </div>
    </div>
  );
}
