import { useEffect, useRef, useState } from 'react';
import { getSupabase } from '../lib/supabase';

type AppNotification = {
  id: string;
  title: string;
  body: string | null;
  link: string | null;
  created_at: string;
};

const READ_KEY = 'amr-abdeltwab-read-notifications';

/** Bell that lists notifications from Supabase and subscribes via Realtime. */
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(READ_KEY) ?? '[]') as string[];
    } catch {
      return [];
    }
  });
  const channelRef = useRef<ReturnType<
    NonNullable<ReturnType<typeof getSupabase>>['channel']
  > | null>(null);

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;

    client
      .from('notifications')
      .select('id, title, body, link, created_at')
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (data) setItems(data as AppNotification[]);
      });

    // Realtime: new notifications appear immediately.
    const channel = client
      .channel('notifications-feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          setItems((prev) => [payload.new as AppNotification, ...prev]);
        },
      )
      .subscribe();
    channelRef.current = channel;

    return () => {
      client.removeChannel(channel);
    };
  }, []);

  const unread = items.filter((n) => !readIds.includes(n.id)).length;

  const markAllRead = () => {
    const ids = items.map((n) => n.id);
    setReadIds(ids);
    localStorage.setItem(READ_KEY, JSON.stringify(ids));
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="الإشعارات"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) markAllRead();
        }}
        className="relative p-2 rounded-lg border border-[#e5e5e5] dark:border-[#292929] hover:bg-[#f8f9fa] dark:hover:bg-[#202020] text-[#171717] dark:text-white"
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
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1 -left-1 min-w-5 h-5 px-1 rounded-full bg-[#dc2626] text-white text-[11px] font-bold flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-80 max-w-[90vw] bg-white dark:bg-[#171717] border border-[#e5e5e5] dark:border-[#292929] rounded-xl shadow-lg overflow-hidden z-50">
          <p className="px-4 py-3 font-bold border-b border-[#e5e5e5] dark:border-[#292929]">
            الإشعارات
          </p>
          {items.length === 0 ? (
            <p className="px-4 py-6 text-sm text-[#737373] text-center">
              لا توجد إشعارات بعد.
            </p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  className="px-4 py-3 border-b border-[#f0f0f0] dark:border-[#222222] last:border-0"
                >
                  {n.link ? (
                    <a href={n.link} className="font-semibold hover:text-[#8C6D1F]">
                      {n.title}
                    </a>
                  ) : (
                    <span className="font-semibold">{n.title}</span>
                  )}
                  {n.body && (
                    <p className="text-sm text-[#737373] mt-1">{n.body}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
