import { Notification } from '@/types/marketplace';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export const NotificationsService = {
  async getNotifications(userId: string): Promise<Notification[]> {
    if (!isSupabaseConfigured()) return [];
    const supabase = createClient();
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) throw new Error(`Failed to load notifications: ${error.message}`);
    return (data as Notification[]) || [];
  },

  async getUnreadCount(userId: string): Promise<number> {
    if (!isSupabaseConfigured()) return 0;
    const supabase = createClient();
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) return 0;
    return count || 0;
  },

  async markAsRead(notificationId: string): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId);
  },

  async markAllAsRead(userId: string): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
  },
};
