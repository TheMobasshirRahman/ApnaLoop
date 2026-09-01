'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { ReportsService } from '@/services/reports.service';
import { ReportReason } from '@/types/marketplace';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/lib/i18n/context';
import { CheckCircle2, AlertCircle, Flag } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'listing' | 'user' | 'message';
  targetId: string;
}

const REASONS: ReportReason[] = ['SCAM', 'FAKE_PRODUCT', 'OFFENSIVE_CONTENT', 'SPAM', 'PROHIBITED_ITEM', 'SUSPICIOUS_BEHAVIOR', 'OTHER'];

export function ReportModal({ isOpen, onClose, targetType, targetId }: ReportModalProps) {
  const { t } = useTranslation();
  const { userId } = useAuth();
  const [reason, setReason] = useState<ReportReason>('SCAM');
  const [details, setDetails] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setError(t('report_signin_required'));
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await ReportsService.submitReport({
        reporterId: userId,
        targetType,
        targetId,
        reason,
        details: details.trim() || undefined,
      });
      setIsSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('report_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setDetails('');
    setReason('SCAM');
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleResetAndClose} title={t('report_modal_title')} maxWidth="md">
      {isSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-white tracking-tight">{t('report_success_title')}</h4>
          <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">{t('report_success')}</p>
          <Button variant="primary" onClick={handleResetAndClose} className="mt-2">
            {t('done_label')}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              {t('report_reason_label')}
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-1 focus:ring-red-400"
            >
              {REASONS.map((r) => (
                <option key={r} value={r} className="bg-[#121319]">
                  {r.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              {t('report_details_label')}
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              placeholder={t('report_details_placeholder')}
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-red-400 transition-all"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 text-red-300 text-xs font-semibold rounded-2xl border border-red-500/30 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={handleResetAndClose}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="danger" size="sm" isLoading={isLoading}>
              <Flag className="w-4 h-4 mr-1.5" />
              <span>{t('report_submit')}</span>
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
