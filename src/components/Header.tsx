import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import NotificationBell from './NotificationBell';

const NAV = [
  { to: '/achievements', label: 'الإنجازات' },
  { to: '/suggestions', label: 'الملاحظات والاقتراحات' },
];

export default function Header() {
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains('dark'),
  );
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img src={`${import.meta.env.BASE_URL}logo-amr.jpg`} alt="عمرو عبد التواب" className="h-9 sm:h-10 md:h-12 w-auto dark:invert dark:mix-blend-screen" />
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors border-b-2 pb-1 ${
                  isActive
                    ? 'border-gold-700 dark:border-gold-400 text-gold-700 dark:text-gold-400'
                    : 'border-transparent text-foreground dark:text-white hover:border-gold-700/50 hover:text-gold-700 dark:hover:text-gold-400'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'الوضع الفاتح' : 'الوضع الداكن'}
            className="p-1.5 sm:p-2 rounded-lg border border-border hover:bg-background dark:hover:bg-[#202020] text-foreground dark:text-white"
          >
            {dark ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          <Link
            to="/login"
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-surface border border-foreground text-foreground text-xs sm:text-sm font-bold whitespace-nowrap hover:bg-background"
          >
            تسجيل الدخول
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            className="md:hidden p-1.5 sm:p-2 rounded-lg border border-border hover:bg-background dark:hover:bg-[#202020] text-foreground dark:text-white"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="md:hidden border-t border-border bg-surface">
          <div className="flex flex-col px-4 py-2">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `py-3 text-sm font-semibold border-b border-border last:border-0 border-r-2 pr-3 ${
                    isActive
                      ? 'border-r-gold-700 dark:border-r-gold-400 text-gold-700 dark:text-gold-400'
                      : 'border-r-transparent text-foreground dark:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
