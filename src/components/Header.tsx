import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import NotificationBell from './NotificationBell';

const NAV = [
  { to: '/', label: 'الرئيسية' },
  { to: '/about', label: 'عن الشيخ' },
  { to: '/achievements', label: 'الإنجازات' },
  { to: '/accounting', label: 'جدول المحاسبة' },
  { to: '/suggestions', label: 'الملاحظات والاقتراحات' },
];

export default function Header() {
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#171717] border-b border-[#e5e5e5] dark:border-[#292929] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          {/* الشعار (public/logo-amr.jpg). خلفيته بيضا فبيبان على الترويسة
              البيضا زي ما هو، وفي الوضع الداكن بنعكسه وبنمزجه بـ screen
              عشان الخلفية تختفي والنص يبان أبيض. */}
          <img
            src={`${import.meta.env.BASE_URL}logo-amr.jpg`}
            alt="عمرو عبد التواب"
            className="h-10 md:h-12 w-auto dark:invert dark:mix-blend-screen"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-[#2563eb]'
                    : 'text-[#171717] dark:text-white hover:text-[#2563eb]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'الوضع الفاتح' : 'الوضع الداكن'}
            className="p-2 rounded-lg border border-[#e5e5e5] dark:border-[#292929] hover:bg-[#f8f9fa] dark:hover:bg-[#202020]"
          >
            {dark ? '☀️' : '🌙'}
          </button>
          <Link
            to="/login"
            className="px-4 py-2 rounded-lg bg-[#0b2a5b] text-white text-sm font-bold hover:bg-[#123b7a]"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden border-t border-[#e5e5e5] dark:border-[#292929] overflow-x-auto">
        <div className="flex gap-5 px-4 py-2 whitespace-nowrap">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-semibold ${
                  isActive ? 'text-[#2563eb]' : 'text-[#171717] dark:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
