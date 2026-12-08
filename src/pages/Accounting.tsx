import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSupabase } from '../lib/supabase';

/** Accounting table page — requires login. Skeleton: daily follow-up table
    (prayer / wird / memorisation...). Real persistence to Supabase is TODO. */
export default function Accounting() {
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
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="h-8 w-1/2 bg-[#e5e5e5] dark:bg-[#202020] rounded animate-pulse" />
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-extrabold">جدول المحاسبة</h1>
        <p className="text-[#737373] mt-3">
          سجّل الدخول لمتابعة جدول محاسبتك اليومي.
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
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold">جدول المحاسبة</h1>
      <p className="text-[#737373] mt-3">
        جدول متابعة يومي: الصلوات، الورد، الحفظ، والمراجعة.
      </p>
      <div className="mt-6 text-center py-12 border border-dashed border-[#e5e5e5] dark:border-[#292929] rounded-xl">
        <p className="font-bold">جدول المحاسبة قيد الإعداد</p>
        <p className="text-[#737373] mt-2">
          سيظهر هنا جدولك اليومي مع حفظ تقدّمك تلقائيًا.
        </p>
      </div>
    </div>
  );
}
