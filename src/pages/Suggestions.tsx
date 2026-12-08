import { useState } from 'react';
import { getSupabase } from '../lib/supabase';

/** Suggestions page — insert-only into `suggestions` (RLS: no public read). */
export default function Suggestions() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle',
  );
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabase();
    if (!client) {
      setError('الموقع غير مُهيأ بعد — لا يمكن إرسال الاقتراح الآن.');
      setStatus('error');
      return;
    }
    if (message.trim().length < 10) {
      setError('اكتب اقتراحك (10 أحرف على الأقل).');
      setStatus('error');
      return;
    }
    setStatus('sending');
    const { error: insertError } = await client.from('suggestions').insert({
      name: name.trim() || null,
      message: message.trim(),
    });
    if (insertError) {
      setError('حدث خطأ أثناء الإرسال — حاول مرة أخرى.');
      setStatus('error');
      return;
    }
    setStatus('sent');
    setName('');
    setMessage('');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold">الملاحظات والاقتراحات</h1>
      <span className="mt-2 block h-1 w-16 rounded-full bg-gold-700 dark:bg-gold-400" />
      <p className="text-muted mt-3">
        رأيك يهمنا — أرسل ملاحظتك أو اقتراحك وسيصل إلى إدارة الموقع.
      </p>

      {status === 'sent' ? (
        <div className="mt-6 p-6 rounded-xl bg-[#16a34a]/10 border border-[#16a34a]/30 text-center">
          <p className="font-bold text-[#16a34a]">تم إرسال اقتراحك، جزاك الله خيرًا.</p>
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="mt-6 bg-surface rounded-xl border border-border p-6 space-y-4"
        >
          <div>
            <label htmlFor="sugg-name" className="block font-bold mb-1">
              الاسم (اختياري)
            </label>
            <input
              id="sugg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              className="w-full px-4 py-3 rounded-lg border border-border bg-transparent outline-none focus:border-gold-700 dark:focus:border-gold-400"
            />
          </div>
          <div>
            <label htmlFor="sugg-message" className="block font-bold mb-1">
              اقتراحك أو ملاحظتك
            </label>
            <textarea
              id="sugg-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={2000}
              rows={6}
              required
              className="w-full px-4 py-3 rounded-lg border border-border bg-transparent outline-none focus:border-gold-700 dark:focus:border-gold-400 resize-y"
            />
          </div>
          {status === 'error' && (
            <p className="text-sm font-semibold text-[#dc2626]">{error}</p>
          )}
          <button
            type="submit"
            disabled={status === 'sending'}
            className="w-full py-3 rounded-lg bg-[#0b2a5b] text-white font-bold hover:bg-[#123b7a] disabled:opacity-50"
          >
            {status === 'sending' ? 'جارٍ الإرسال…' : 'إرسال'}
          </button>
        </form>
      )}
    </div>
  );
}
