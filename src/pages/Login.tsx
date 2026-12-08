import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabase } from '../lib/supabase';

/** Login via Supabase Auth (email + password). */
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabase();
    if (!client) {
      setError('الخدمة غير مُهيَّأة بعد.');
      return;
    }
    setBusy(true);
    setError('');
    const { error: authError } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (authError) {
      setError('بيانات الدخول غير صحيحة — تحقق من البريد وكلمة المرور.');
      return;
    }
    navigate('/achievements');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-center">تسجيل الدخول</h1>
      <form
        onSubmit={submit}
        className="mt-8 bg-surface rounded-xl border border-border p-6 space-y-4"
      >
        <div>
          <label htmlFor="login-email" className="block font-bold mb-1">
            البريد الإلكتروني
          </label>
          <input
            id="login-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-lg border border-border bg-transparent outline-none focus:border-gold-700 dark:focus:border-gold-400"
          />
        </div>
        <div>
          <label htmlFor="login-password" className="block font-bold mb-1">
            كلمة المرور
          </label>
          <input
            id="login-password"
            type="password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-lg border border-border bg-transparent outline-none focus:border-gold-700 dark:focus:border-gold-400"
          />
        </div>
        {error && <p className="text-sm font-semibold text-[#dc2626]">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 rounded-lg bg-[#0b2a5b] text-white font-bold hover:bg-[#123b7a] disabled:opacity-50"
        >
          {busy ? 'جارٍ تسجيل الدخول…' : 'دخول'}
        </button>
      </form>
    </div>
  );
}
