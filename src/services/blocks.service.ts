import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export const BlocksService = {
  async getBlockedUserIds(userId: string): Promise<string[]> {
    if (!isSupabaseConfigured()) return [];
    const supabase = createClient();
    const { data, error } = await supabase.from('user_blocks').select('blocked_id').eq('blocker_id', userId);
    if (error) return [];
    return (data || []).map((row: { blocked_id: string }) => row.blocked_id);
  },

  async blockUser(blockerId: string, blockedId: string): Promise<void> {
    if (!isSupabaseConfigured()) throw new Error('Requires a connected Supabase project.');
    const supabase = createClient();
    const { error } = await supabase.from('user_blocks').insert({ blocker_id: blockerId, blocked_id: blockedId });
    if (error) throw new Error(`Failed to block user: ${error.message}`);
  },

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    if (!isSupabaseConfigured()) throw new Error('Requires a connected Supabase project.');
    const supabase = createClient();
    const { error } = await supabase.from('user_blocks').delete().eq('blocker_id', blockerId).eq('blocked_id', blockedId);
    if (error) throw new Error(`Failed to unblock user: ${error.message}`);
  },

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;
    const supabase = createClient();
    const { data } = await supabase
      .from('user_blocks')
      .select('id')
      .eq('blocker_id', blockerId)
      .eq('blocked_id', blockedId)
      .maybeSingle();
    return Boolean(data);
  },
};
