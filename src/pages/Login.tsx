import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabase } from '../lib/supabase';

type Mode = 'login' | 'signup' | 'forgot' | 'recovery';

const COUNTRIES = [
  'مصر', 'السعودية', 'الإمارات', 'الكويت', 'قطر', 'البحرين', 'عُمان',
  'الأردن', 'لبنان', 'سوريا', 'العراق', 'اليمن', 'فلسطين', 'السودان',
  'ليبيا', 'تونس', 'الجزائر', 'المغرب', 'موريتانيا', 'تركيا', 'أخرى',
];

function authErrorMessage(error: { message?: string } | null): string {
  const message = (error?.message || '').toLowerCase();
  if (message.includes('invalid login credentials')) return 'بيانات الدخول غير صحيحة — تحقق من البريد الإلكتروني وكلمة المرور.';
  if (message.includes('email not confirmed')) return 'لم يتم تأكيد البريد الإلكتروني بعد — تحقق من بريدك واضغط رابط التأكيد، ثم حاول مجددًا.';
  if (message.includes('user already registered') || message.includes('already registered')) return 'هذا البريد الإلكتروني مسجل بالفعل — سجل الدخول أو استعد كلمة المرور.';
  if (message.includes('password should be at least')) return 'كلمة المرور قصيرة — يجب أن تكون 6 أحرف على الأقل.';
  if (message.includes('invalid email') || message.includes('email address')) return 'صيغة البريد الإلكتروني غير صحيحة — تحقق منها وحاول مجددًا.';
  if (message.includes('user not found')) return 'لا يوجد حساب بهذا البريد الإلكتروني — أنشئ حسابًا جديدًا أولًا.';
  if (message.includes('too many requests') || message.includes('rate limit') || message.includes('email rate limit')) return 'محاولات كثيرة خلال وقت قصير — انتظر قليلًا ثم حاول مجددًا.';
  if (message.includes('weak password') || message.includes('password')) return 'كلمة المرور غير مقبولة — اختر كلمة مرور أقوى من 6 أحرف على الأقل.';
  return 'حدث خطأ — تحقق من البيانات وحاول مجددًا.';
}

/** تسجيل الدخول وإنشاء الحساب واستعادة كلمة المرور عبر Supabase Auth. */
export default function Login() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('ذكر');
  const [country, setCountry] = useState('مصر');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) setMode('recovery');
  }, []);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
    setNotice('');
  };

  const loginRedirect = `${window.location.origin}${import.meta.env.BASE_URL}login`;

  const createProfile = async (userId: string) => {
    const client = getSupabase();
    if (!client) return;
    const full = {
      user_id: userId,
      display_name: fullName.trim(),
      phone: phone.trim() || null,
      gender,
      country,
    };
    const { error: fullError } = await client.from('profiles').insert(full);
    if (fullError) {
      await client.from('profiles').insert({ user_id: userId, display_name: fullName.trim() });
    }
  };

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabase();
    if (!client) { setError('الخدمة غير مُهيَّأة بعد.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: authError } = await client.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (authError) { setError(authErrorMessage(authError)); return; }
    navigate('/achievements');
  };

  const submitSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) { setError('اكتب الاسم الكامل.'); return; }
    if (password.length < 6) { setError('كلمة المرور قصيرة — يجب أن تكون 6 أحرف على الأقل.'); return; }
    if (password !== confirmPassword) { setError('كلمتا المرور غير متطابقتين — أعد كتابة كلمة المرور في الحقلين.'); return; }
    const client = getSupabase();
    if (!client) { setError('الخدمة غير مُهيَّأة بعد.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { data, error: authError } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: loginRedirect,
        data: { full_name: fullName.trim(), display_name: fullName.trim(), phone: phone.trim() || null, gender, country },
      },
    });
    if (authError) { setBusy(false); setError(authErrorMessage(authError)); return; }
    if (data.session && data.user) {
      await createProfile(data.user.id);
      setBusy(false);
      navigate('/achievements');
      return;
    }
    setBusy(false);
    setNotice('تم إنشاء الحساب — تحقق من بريدك الإلكتروني واضغط رابط التأكيد لتفعيل الحساب، ثم سجل الدخول.');
    setMode('login');
  };

  const submitForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabase();
    if (!client) { setError('الخدمة غير مُهيَّأة بعد.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: authError } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo: loginRedirect });
    setBusy(false);
    if (authError) { setError(authErrorMessage(authError)); return; }
    setNotice('تم إرسال رابط الاستعادة إلى بريدك الإلكتروني — افتح الرابط لتعيين كلمة مرور جديدة.');
  };

  const submitRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) { setError('كلمة المرور قصيرة — يجب أن تكون 6 أحرف على الأقل.'); return; }
    if (newPassword !== confirmNewPassword) { setError('كلمتا المرور غير متطابقتين — أعد كتابة كلمة المرور في الحقلين.'); return; }
    const client = getSupabase();
    if (!client) { setError('الخدمة غير مُهيَّأة بعد.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: authError } = await client.auth.updateUser({ password: newPassword });
    setBusy(false);
    if (authError) { setError(authErrorMessage(authError)); return; }
    setNotice('تم تعيين كلمة المرور الجديدة — سجل الدخول بها الآن.');
    setMode('login');
  };

  const title = mode === 'signup' ? 'إنشاء حساب جديد' : mode === 'forgot' ? 'استعادة كلمة المرور' : mode === 'recovery' ? 'تعيين كلمة مرور جديدة' : 'تسجيل الدخول';
  const inputClass = 'w-full px-4 py-3 rounded-lg border border-border bg-transparent outline-none focus:border-primary';
  const labelClass = 'block font-bold mb-1';

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-center">{title}</h1>

      {error && <p role="alert" className="mt-6 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-700 dark:text-red-300">{error}</p>}
      {notice && <p role="status" className="mt-6 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-emerald-700 dark:text-emerald-300">{notice}</p>}

      {mode === 'login' && (
        <form onSubmit={submitLogin} className="mt-8 bg-surface rounded-xl border border-border p-6 space-y-4">
          <div>
            <label htmlFor="login-email" className={labelClass}>البريد الإلكتروني</label>
            <input id="login-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} autoComplete="email" />
          </div>
          <div>
            <label htmlFor="login-password" className={labelClass}>كلمة المرور</label>
            <input id="login-password" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputClass} autoComplete="current-password" />
          </div>
          <button type="submit" disabled={busy} className="w-full py-3 rounded-lg bg-primary text-white font-bold disabled:opacity-50">
            {busy ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}
          </button>
          <div className="flex items-center justify-between pt-1 text-sm">
            <button type="button" onClick={() => switchMode('forgot')} className="text-primary font-bold hover:underline">نسيت كلمة المرور؟</button>
            <button type="button" onClick={() => switchMode('signup')} className="text-primary font-bold hover:underline">إنشاء حساب جديد</button>
          </div>
        </form>
      )}

      {mode === 'signup' && (
        <form onSubmit={submitSignup} className="mt-8 bg-surface rounded-xl border border-border p-6 space-y-4">
          <div>
            <label htmlFor="signup-name" className={labelClass}>الاسم الكامل</label>
            <input id="signup-name" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className={inputClass} autoComplete="name" />
          </div>
          <div>
            <label htmlFor="signup-email" className={labelClass}>البريد الإلكتروني</label>
            <input id="signup-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} autoComplete="email" />
          </div>
          <div>
            <label htmlFor="signup-password" className={labelClass}>كلمة المرور</label>
            <input id="signup-password" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className={inputClass} autoComplete="new-password" />
          </div>
          <div>
            <label htmlFor="signup-confirm-password" className={labelClass}>تأكيد كلمة المرور</label>
            <input id="signup-confirm-password" type="password" dir="ltr" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} className={inputClass} autoComplete="new-password" />
          </div>
          <div>
            <label htmlFor="signup-phone" className={labelClass}>رقم الهاتف</label>
            <input id="signup-phone" type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} autoComplete="tel" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="signup-gender" className={labelClass}>الجنس</label>
              <select id="signup-gender" value={gender} onChange={(e) => setGender(e.target.value)} className={inputClass}>
                <option value="ذكر">ذكر</option>
                <option value="أنثى">أنثى</option>
              </select>
            </div>
            <div>
              <label htmlFor="signup-country" className={labelClass}>الدولة</label>
              <select id="signup-country" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass}>
                {COUNTRIES.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
            </div>
          </div>
          <button type="submit" disabled={busy} className="w-full py-3 rounded-lg bg-primary text-white font-bold disabled:opacity-50">
            {busy ? 'جارٍ إنشاء الحساب…' : 'إنشاء الحساب'}
          </button>
          <p className="text-center text-sm">
            لديك حساب بالفعل؟{' '}
            <button type="button" onClick={() => switchMode('login')} className="text-primary font-bold hover:underline">تسجيل الدخول</button>
          </p>
        </form>
      )}

      {mode === 'forgot' && (
        <form onSubmit={submitForgot} className="mt-8 bg-surface rounded-xl border border-border p-6 space-y-4">
          <p className="text-sm text-muted">اكتب بريدك الإلكتروني وسنرسل لك رابطًا لتعيين كلمة مرور جديدة.</p>
          <div>
            <label htmlFor="forgot-email" className={labelClass}>البريد الإلكتروني</label>
            <input id="forgot-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} autoComplete="email" />
          </div>
          <button type="submit" disabled={busy} className="w-full py-3 rounded-lg bg-primary text-white font-bold disabled:opacity-50">
            {busy ? 'جارٍ الإرسال…' : 'إرسال رابط الاستعادة'}
          </button>
          <p className="text-center text-sm">
            <button type="button" onClick={() => switchMode('login')} className="text-primary font-bold hover:underline">العودة إلى تسجيل الدخول</button>
          </p>
        </form>
      )}

      {mode === 'recovery' && (
        <form onSubmit={submitRecovery} className="mt-8 bg-surface rounded-xl border border-border p-6 space-y-4">
          <div>
            <label htmlFor="recovery-password" className={labelClass}>كلمة المرور</label>
            <input id="recovery-password" type="password" dir="ltr" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} className={inputClass} autoComplete="new-password" />
          </div>
          <div>
            <label htmlFor="recovery-confirm-password" className={labelClass}>تأكيد كلمة المرور</label>
            <input id="recovery-confirm-password" type="password" dir="ltr" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} required minLength={6} className={inputClass} autoComplete="new-password" />
          </div>
          <button type="submit" disabled={busy} className="w-full py-3 rounded-lg bg-primary text-white font-bold disabled:opacity-50">
            {busy ? 'جارٍ الحفظ…' : 'حفظ كلمة المرور الجديدة'}
          </button>
        </form>
      )}
    </div>
  );
}
