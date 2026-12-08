import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#0b2a5b] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-bold">عمرو عبد التواب</p>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            مكتبة شاملة لمحاضرات وخطب ودروس الشيخ عمرو عبد التواب.
          </p>
        </div>
        <div>
          <p className="font-bold mb-3">روابط</p>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <Link to="/" className="hover:text-white">الرئيسية</Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white">عن الشيخ</Link>
            </li>
            <li>
              <Link to="/suggestions" className="hover:text-white">
                الملاحظات والاقتراحات
              </Link>
            </li>
            <li>
              <a
                href="https://t.me/amrabdeltwab"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                قناة التليجرام
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-bold mb-3">الدروس</p>
          <p className="text-sm text-white/80 leading-relaxed">
            الدروس تُعرض عبر يوتيوب وتليجرام ومنصات البودكاست —
            اختر المنصة المناسبة لك من صفحة كل درس.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        جميع الحقوق محفوظة © {new Date().getFullYear()} — موقع الشيخ عمرو عبد التواب
      </div>
    </footer>
  );
}
