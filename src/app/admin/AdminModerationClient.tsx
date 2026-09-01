'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShieldCheck, XCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ReportsService } from '@/services/reports.service';
import { Report } from '@/types/marketplace';
import { formatRelativeTime } from '@/utils/date';
import { useTranslation } from '@/lib/i18n/context';

export function AdminModerationClient() {
  const { t } = useTranslation();
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ReportsService.getAllReports()
      .then(setReports)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load reports.'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleAction = async (id: string, newStatus: 'ACTION_TAKEN' | 'DISMISSED') => {
    const previous = reports;
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
    try {
      await ReportsService.updateReportStatus(id, newStatus);
    } catch (err) {
      setReports(previous);
      setError(err instanceof Error ? err.message : 'Failed to update report.');
    }
  };

  const pendingCount = reports.filter((r) => r.status === 'PENDING').length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-400/10 border border-brand-400/30 text-brand-300 rounded-full text-xs font-bold font-mono mb-2">
            <ShieldCheck className="w-4 h-4 text-brand-400" />
            <span>Community Trust & Safety</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-black text-white tracking-tight">
            Moderation & <span className="gradient-text-lime">Scam Defense</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review user-reported listings, suspicious accounts, and spam behavior across Greater Noida.
          </p>
        </div>

        <Link href="/">
          <Button variant="secondary" size="sm">
            Back to Marketplace
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-3.5 bg-red-500/10 text-red-300 text-xs font-semibold rounded-2xl border border-red-500/30">
          {error}
        </div>
      )}

      {/* Reports Queue */}
      <div className="space-y-4">
        <h2 className="font-display text-base font-bold text-white flex items-center justify-between font-mono">
          <span>Pending Triage Queue</span>
          <span className="text-brand-400">{pendingCount} Active</span>
        </h2>

        {isLoading ? (
          <div className="py-16 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-[#14151c]/80 rounded-3xl border border-white/[0.08] p-8 text-center text-xs text-slate-400 backdrop-blur-md">
            No active reports. Community is safe and clear!
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-[#14151c]/90 rounded-3xl border border-white/[0.08] p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-md"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30 text-[10px] font-black uppercase font-mono">
                      {report.reason.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {report.target_type} • Reported by {report.reporter?.full_name || 'a user'} •{' '}
                      {formatRelativeTime(report.created_at)}
                    </span>
                  </div>

                  <div className="font-bold text-sm text-white">Target ID: {report.target_id}</div>

                  {report.details && (
                    <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.03] border border-white/[0.06] p-3 rounded-2xl">
                      &ldquo;{report.details}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {report.status === 'PENDING' ? (
                    <>
                      <Button
                        size="xs"
                        variant="danger"
                        onClick={() => handleAction(report.id, 'ACTION_TAKEN')}
                        className="font-bold"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" />
                        <span>Take Action</span>
                      </Button>
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => handleAction(report.id, 'DISMISSED')}
                      >
                        Dismiss
                      </Button>
                    </>
                  ) : (
                    <span
                      className={`text-xs font-bold font-mono px-3 py-1 rounded-full ${
                        report.status === 'ACTION_TAKEN'
                          ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                          : 'bg-white/[0.05] text-slate-400'
                      }`}
                    >
                      {report.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
