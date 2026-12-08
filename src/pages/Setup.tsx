/** Setup screen — shown when Supabase env vars are missing.
    Never crash: the site explains what is missing instead. */
export default function Setup() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="font-display text-3xl sm:text-4xl font-bold">عمرو عبد التواب</p>
      <h1 className="mt-6 text-2xl font-extrabold">الموقع قيد الإعداد</h1>
      <p className="mt-3 text-[#737373] leading-relaxed">
        لم تُضبط إعدادات قاعدة البيانات بعد. على مدير الموقع إضافة متغيرات
        البيئة التالية ثم إعادة النشر:
      </p>
      <pre
        dir="ltr"
        className="mt-6 text-left bg-[#171717] text-white rounded-xl p-4 text-sm overflow-x-auto"
      >
{`VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable key>`}
      </pre>
      <p className="mt-4 text-sm text-[#737373]">
        تُضاف كـ GitHub Secrets بنفس الاسمين (انظر README)،
        أو في ملف <code dir="ltr">.env</code> محليًا.
      </p>
    </div>
  );
}
