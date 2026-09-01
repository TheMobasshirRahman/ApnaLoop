'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { ReviewsService } from '@/services/reviews.service';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/lib/i18n/context';
import { Star, CheckCircle2, AlertCircle } from 'lucide-react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  revieweeId: string;
  revieweeName: string;
  listingId: string;
}

export function ReviewModal({ isOpen, onClose, revieweeId, revieweeName, listingId }: ReviewModalProps) {
  const { t } = useTranslation();
  const { userId } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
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
      await ReviewsService.submitReview({ reviewerId: userId, revieweeId, listingId, rating, comment: comment.trim() || undefined });
      setIsSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('review_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setComment('');
    setRating(5);
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleResetAndClose} title={t('review_modal_title')} maxWidth="md">
      {isSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-white tracking-tight">{t('review_success_title')}</h4>
          <Button variant="primary" onClick={handleResetAndClose} className="mt-2">
            {t('done_label')}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-slate-300">
            {t('review_reviewing_prefix')} <span className="font-bold text-white">{revieweeName}</span>
          </p>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
              {t('review_rating_label')}
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setRating(star)} className="p-0.5">
                  <Star className={`w-7 h-7 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              {t('review_comment_label')}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder={t('review_comment_placeholder')}
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-amber-400 transition-all"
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
            <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
              {t('review_submit')}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
