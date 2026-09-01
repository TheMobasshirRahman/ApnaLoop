'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Listing } from '@/types/marketplace';
import { ExchangeService } from '@/services/exchange.service';
import { ArrowLeftRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface SwapProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetListing: Listing;
}

export function SwapProposalModal({
  isOpen,
  onClose,
  targetListing
}: SwapProposalModalProps) {
  const { userId } = useAuth();
  const [offeredDescription, setOfferedDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offeredDescription.trim()) {
      setError('Please describe what item you want to swap');
      return;
    }
    if (!userId) {
      setError('Please sign in to propose a swap.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await ExchangeService.submitProposal({
        listingId: targetListing.id,
        offeredItemDescription: offeredDescription.trim(),
        requesterId: userId
      });
      setIsSuccess(true);
    } catch {
      setError('Failed to send swap proposal. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setOfferedDescription('');
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleResetAndClose} title="Propose an Item Swap" maxWidth="md">
      {isSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-white tracking-tight">Exchange Proposal Sent!</h4>
          <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
            The owner will review your offer and can accept, reject, or start a direct chat with you.
          </p>
          <Button variant="primary" onClick={handleResetAndClose} className="mt-2">
            Back to Listing
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Target Item summary */}
          <div className="p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-400 font-mono">
              You are requesting:
            </div>
            <div className="font-bold text-sm text-white truncate mt-0.5">
              {targetListing.title}
            </div>
            {targetListing.wants_item_description && (
              <div className="text-xs text-blue-300 mt-1">
                <span className="font-semibold text-blue-400">Owner wants: </span>
                {targetListing.wants_item_description}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              What are you offering in exchange?
            </label>
            <textarea
              value={offeredDescription}
              onChange={(e) => setOfferedDescription(e.target.value)}
              placeholder="e.g. Royal Kludge RK61 Mechanical Keyboard (Red Switches) in original box with all cables..."
              rows={3}
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-blue-400 transition-all"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Include brand, condition (e.g. 9/10), and any accessories included.
            </p>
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
            <Button type="submit" variant="exchange" size="sm" isLoading={isLoading}>
              <ArrowLeftRight className="w-4 h-4 mr-1.5" />
              <span>Send Swap Proposal</span>
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
