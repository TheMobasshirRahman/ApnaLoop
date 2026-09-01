'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { ChatService } from '@/services/chat.service';
import { ReviewsService } from '@/services/reviews.service';
import { useTranslation } from '@/lib/i18n/context';
import { CheckCircle2, AlertCircle, User } from 'lucide-react';

interface MarkCompletedModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string;
  sellerId: string;
  onCompleted?: (buyerId: string) => void;
}

interface BuyerOption {
  id: string;
  name: string;
}

export function MarkCompletedModal({ isOpen, onClose, listingId, sellerId, onCompleted }: MarkCompletedModalProps) {
  const { t } = useTranslation();
  const [candidates, setCandidates] = useState<BuyerOption[]>([]);
  const [selectedBuyerId, setSelectedBuyerId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    ChatService.getConversations(sellerId).then((conversations) => {
      const options = conversations
        .filter((c) => c.listing_id === listingId && c.other_participant)
        .map((c) => ({ id: c.other_participant!.id, name: c.other_participant!.full_name }));
      setCandidates(options);
      if (options.length > 0) setSelectedBuyerId(options[0].id);
    });
  }, [isOpen, sellerId, listingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuyerId) {
      setError(t('mark_completed_pick_buyer'));
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await ReviewsService.markListingCompleted(listingId, sellerId, selectedBuyerId);
      setIsSuccess(true);
      onCompleted?.(selectedBuyerId);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('mark_completed_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleResetAndClose} title={t('mark_completed_title')} maxWidth="sm">
      {isSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-white tracking-tight">{t('mark_completed_success')}</h4>
          <Button variant="primary" onClick={handleResetAndClose} className="mt-2">
            {t('done_label')}
          </Button>
        </div>
      ) : candidates.length === 0 ? (
        <div className="text-center py-6 space-y-3">
          <p className="text-xs text-slate-300">{t('mark_completed_no_candidates')}</p>
          <Button variant="secondary" size="sm" onClick={handleResetAndClose}>
            {t('cancel')}
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-xs text-slate-400">{t('mark_completed_description')}</p>
          <div className="space-y-1.5 max-h-52 overflow-y-auto">
            {candidates.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedBuyerId(c.id)}
                className={`w-full flex items-center gap-2.5 p-2.5 rounded-2xl border text-left text-sm transition-colors ${
                  selectedBuyerId === c.id ? 'bg-brand-400/10 border-brand-400/40 text-white' : 'border-white/10 text-slate-300 hover:bg-white/[0.04]'
                }`}
              >
                <User className="w-4 h-4 text-slate-400" />
                <span>{c.name}</span>
              </button>
            ))}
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
              {t('mark_completed_submit')}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
