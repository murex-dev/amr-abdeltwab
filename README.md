# موقع الشيخ عمرو عبد التواب

موقع عربي (RTL) يجمع محاضرات وخطب ودروس الشيخ عمرو عبد التواب في سلاسل علمية،
على غرار موقع الشيخ أمجد سمير (amgadsamir.com) — نفس الروح والستايل، باسم وشعار مختلفين.

> هدية من عبد الرحمن إلى شيخه.

## الستاك (مجاني بالكامل — لا خدمات مدفوعة)

- **React 19 + Vite + TypeScript** — الواجهة
- **Tailwind CSS 4** — التنسيق
- **Supabase (Free)** — قاعدة البيانات + المصادقة + الإشعارات (Realtime)
- **GitHub Pages** — الاستضافة، عبر GitHub Actions

## التشغيل محليًا

```bash
npm install
cp .env.example .env   # ثم املأ القيم من لوحة Supabase
npm run dev
```

متغيرات البيئة (في `.env` فقط — لا تُكتب أبدًا داخل الكود):

```
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable key>
```

بدون هذه القيم يعمل الموقع بحالة "غير مُهيأ" ويعرض صفحة الإعداد بدلًا من أن يتعطل.

## النشر (GitHub Pages)

كل push على `main` يشغّل `deploy-pages.yml` فيبني المشروع وينشر `dist/` على GitHub Pages.

- `vite.config.ts` يستخدم `base: '/amr-abdeltwab/'` (مسار الريبو على GitHub Pages).
  لو اتغيّر اسم الريبو أو اتضاف دومين مخصّص، لازم يتحدّث معه.
- `npm run build` بينشئ `dist/404.html` نسخة من `index.html` (سكربت `postbuild`)،
  عشان فتح لينك مباشر زي `/series/:slug` أو عمل refresh ما يرجعش 404 من Pages.
قبل أول نشر، فعّل Pages من إعدادات الريبو (Source: GitHub Actions)،
وأضف الـ Secrets في الريبو: `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY`.

## قاعدة البيانات

ملف `supabase/schema.sql` — يُطبق من SQL Editor في Supabase بالترتيب كما هو في الملف.
يحتوي: `series` ،`lessons` ،`notifications` ،`profiles` ،`achievements` ،`suggestions`
مع RLS على كل جدول (قراءة عامة للسلاسل والدروس والإشعارات، إدخال فقط للاقتراحات،
صفوف خاصة لكل مستخدم في البروفايل والإنجازات).

## الصفحات

| المسار | الصفحة |
|---|---|
| `/` | الرئيسية: ترحيب + بحث + شبكة السلاسل |
| `/series/:slug` | تفاصيل سلسلة ودروسها |
| `/about` | عن الشيخ |
| `/achievements` | الإنجازات (تحتاج تسجيل دخول) |
| `/accounting` | جدول المحاسبة (تحتاج تسجيل دخول) |
| `/suggestions` | الملاحظات والاقتراحات |
| `/login` | تسجيل الدخول |
| `/setup` | شاشة الإعداد عند غياب إعدادات Supabase |

## القواعد

- لا بيانات وهمية تُعرض على أنها حقيقية — الحالات الفارغة صادقة.
- لا أزرار ميتة — كل زر يعمل أو لا يوجد.
- لا مفاتيح سرية في الكود أبدًا.
- لا خدمات مدفوعة.

## الحالة

هيكل أولي (skeleton) جاهز لإكمال الواجهة. انظر `SPEC.md` للتفاصيل و `REPORT.md`
لما يجب على المطوّر التالي تنفيذه.
