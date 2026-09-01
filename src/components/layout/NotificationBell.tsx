'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { NotificationsService } from '@/services/notifications.service';
import { Notification } from '@/types/marketplace';
import { formatRelativeTime } from '@/utils/date';
import { useTranslation } from '@/lib/i18n/context';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export function NotificationBell() {
  const { t } = useTranslation();
  const router = useRouter();
  const { userId } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userId) return;
    NotificationsService.getUnreadCount(userId).then(setUnreadCount);
  }, [userId]);

  useEffect(() => {
    if (!userId || !isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          setNotifications((prev) => [payload.new as Notification, ...prev]);
          setUnreadCount((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = async () => {
    setIsOpen((prev) => !prev);
    if (!isOpen && userId) {
      const list = await NotificationsService.getNotifications(userId);
      setNotifications(list);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    await NotificationsService.markAsRead(notification.id);
    setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, is_read: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - (notification.is_read ? 0 : 1)));
    setIsOpen(false);
    if (notification.link_url) router.push(notification.link_url);
  };

  const handleMarkAllRead = async () => {
    if (!userId) return;
    await NotificationsService.markAllAsRead(userId);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  if (!userId) return null;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleOpen}
        className="relative p-2 text-slate-300 hover:text-white hover:bg-white/[0.08] rounded-full border border-white/[0.08] transition-all"
        title={t('notifications_title')}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 flex items-center justify-center bg-brand-400 text-black text-[9px] font-black rounded-full ring-2 ring-[#121319]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-[#14151c] border border-white/10 rounded-3xl shadow-2xl z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              {t('notifications_title')}
            </span>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} className="text-[11px] font-bold text-brand-400 hover:underline">
                {t('notifications_mark_all_read')}
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">{t('notifications_empty')}</div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-white/[0.04] transition-colors ${
                    n.is_read ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-white">{n.title}</span>
                    {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0 mt-1" />}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{n.body}</p>
                  <span className="text-[10px] text-slate-500 font-mono">{formatRelativeTime(n.created_at)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
