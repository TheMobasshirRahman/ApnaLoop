import { Report, ReportReason } from '@/types/marketplace';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export const ReportsService = {
  async submitReport(params: {
    reporterId: string;
    targetType: 'listing' | 'user' | 'message';
    targetId: string;
    reason: ReportReason;
    details?: string;
  }): Promise<void> {
    if (!isSupabaseConfigured()) throw new Error('Reporting requires a connected Supabase project.');
    const supabase = createClient();
    const { error } = await supabase.from('reports').insert({
      reporter_id: params.reporterId,
      target_type: params.targetType,
      target_id: params.targetId,
      reason: params.reason,
      details: params.details,
    });
    if (error) throw new Error(`Failed to submit report: ${error.message}`);
  },

  /** Admin-only in practice: RLS only lets an admin (or the original
   *  reporter, for their own reports) read rows here — enforced by the
   *  "Admins can view all reports" policy from migration 011. */
  async getAllReports(): Promise<Report[]> {
    if (!isSupabaseConfigured()) return [];
    const supabase = createClient();
    const { data, error } = await supabase
      .from('reports')
      .select('*, reporter:profiles(*)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to load reports: ${error.message}`);
    return (data as Report[]) || [];
  },

  async updateReportStatus(
    reportId: string,
    status: 'REVIEWED' | 'ACTION_TAKEN' | 'DISMISSED',
    adminNotes?: string
  ): Promise<void> {
    if (!isSupabaseConfigured()) throw new Error('Requires a connected Supabase project.');
    const supabase = createClient();
    const { error } = await supabase.from('reports').update({ status, admin_notes: adminNotes }).eq('id', reportId);
    if (error) throw new Error(`Failed to update report: ${error.message}`);
  },
};
