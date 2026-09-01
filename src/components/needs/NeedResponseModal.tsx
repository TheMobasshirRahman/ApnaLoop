'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Need } from '@/types/marketplace';
import { NeedsService } from '@/services/needs.service';
import { CheckCircle2, AlertCircle, HandHeart } from 'lucide-react';
import { formatPrice } from '@/utils/currency';
import { useAuth } from '@/hooks/useAuth';

interface NeedResponseModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetNeed: Need;
}

export function NeedResponseModal({
  isOpen,
  onClose,
  targetNeed
}: NeedResponseModalProps) {
  const { userId } = useAuth();
  const [offerPrice, setOfferPrice] = useState<number | ''>(targetNeed.max_budget || '');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please provide details about the item you have');
      return;
    }
    if (!userId) {
      setError('Please sign in to respond to this need.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await NeedsService.respondToNeed({
        needId: targetNeed.id,
        message: message.trim(),
        offerPrice: typeof offerPrice === 'number' ? offerPrice : undefined,
        sellerId: userId
      });
      setIsSuccess(true);
    } catch {
      setError('Failed to send offer. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setMessage('');
    setOfferPrice('');
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleResetAndClose} title="Respond to Community Need" maxWidth="md">
      {isSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-white tracking-tight">Offer Sent to Neighbor!</h4>
          <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
            They will receive your message and offer price and can initiate a direct chat with you.
          </p>
          <Button variant="primary" onClick={handleResetAndClose} className="mt-2">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3.5 bg-purple-500/10 border border-purple-500/20 rounded-2xl">
            <div className="text-[10px] font-bold uppercase text-purple-400 font-mono">
              Responding to request:
            </div>
            <div className="font-bold text-sm text-white line-clamp-1 mt-0.5">
              {targetNeed.title}
            </div>
            {targetNeed.max_budget && (
              <div className="text-xs text-purple-300 mt-1">
                Buyer Budget: <span className="font-bold text-white font-mono">{formatPrice(targetNeed.max_budget)}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Your Offer Price (₹ - Optional)
            </label>
            <input
              type="number"
              value={offerPrice}
              onChange={(e) => setOfferPrice(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="e.g. 1500"
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-mono text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-purple-400 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Describe your item & condition
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="I have a Prestige 1600W Induction Cooktop in excellent working condition in Knowledge Park III..."
              rows={3}
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-purple-400 transition-all"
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
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-purple-600 hover:bg-purple-500 text-white font-bold" isLoading={isLoading}>
              <HandHeart className="w-4 h-4 mr-1.5" />
              <span>Send My Offer</span>
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
