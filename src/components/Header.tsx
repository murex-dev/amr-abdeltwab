import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import { getSupabase } from '../lib/supabase';

const NAV = [
  { to: '/achievements', label: 'الإنجازات' },
  { to: '/suggestions', label: 'الملاحظات والاقتراحات' },
];

const THEME_KEY = 'amr-theme';

/** الوضع المحفوظ من زيارة سابقة، وإلا الوضع اللي index.html طبّقه. */
function readSavedTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Storage disabled: fall through to whatever <html> already carries.
  }
  return document.documentElement.classList.contains('dark');
}

/** الترويسة: تعرض «حسابي» بدلًا من زر الدخول عند تسجيل الدخول. */
export default function Header() {
  const [dark, setDark] = useState(readSavedTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // Storage disabled (private mode): the theme still works for this visit.
    }
  }, [dark]);

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    client.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null));
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const logout = async () => {
    const client = getSupabase();
    if (client) await client.auth.signOut();
    setUserEmail(null);
    setAccountOpen(false);
    setMenuOpen(false);
    navigate('/');
  };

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
            className="p-1.5 sm:p-2 rounded-lg border border-border hover:bg-background dark:hover:bg-[#202020]"
          >
            {dark ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          {userEmail ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                aria-expanded={accountOpen}
                className="px-3 py-2 rounded-lg border border-primary text-primary font-bold text-sm hover:bg-primary/10"
              >
                حسابي
              </button>
              {accountOpen && (
                <div className="absolute left-0 mt-2 w-64 rounded-xl border border-border bg-surface shadow-lg p-4 z-50">
                  <p className="font-extrabold">مرحبًا!</p>
                  <p dir="ltr" className="text-left text-sm text-muted break-all mt-1">{userEmail}</p>
                  <button type="button" onClick={logout} className="mt-3 w-full py-2 rounded-lg bg-primary text-white font-bold text-sm">تسجيل الخروج</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hidden md:block px-3 py-2 rounded-lg border border-primary text-primary font-bold text-sm hover:bg-primary/10">
              تسجيل الدخول
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="القائمة"
            aria-expanded={menuOpen}
            className="md:hidden p-2 rounded-lg border border-border"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="md:hidden border-t border-border bg-surface px-4 py-3 flex flex-col gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `px-2 py-2 rounded-lg text-sm font-semibold ${isActive ? 'text-gold-700 dark:text-gold-400 bg-gold-700/10' : 'text-foreground dark:text-white'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {userEmail ? (
            <div className="mt-2 border-t border-border pt-3 px-2">
              <p className="font-extrabold">مرحبًا!</p>
              <p dir="ltr" className="text-left text-sm text-muted break-all mt-1">{userEmail}</p>
              <button type="button" onClick={logout} className="mt-3 w-full py-2 rounded-lg bg-primary text-white font-bold text-sm">تسجيل الخروج</button>
            </div>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="mt-2 px-3 py-2 rounded-lg border border-primary text-primary font-bold text-sm text-center">تسجيل الدخول</Link>
          )}
        </nav>
      )}
    </header>
  );
}
