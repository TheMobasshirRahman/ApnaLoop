'use client';

import React, { useState } from 'react';
import { Need } from '@/types/marketplace';
import { Button } from '@/components/common/Button';
import { formatPrice } from '@/utils/currency';
import { formatDistance } from '@/lib/geo';
import { NeedResponseModal } from '@/components/needs/NeedResponseModal';

interface NeedCardProps {
  need: Need;
}

/**
 * Need notice — a classified ad, deliberately with no photo slot at all.
 * A buyer is asking, not showing, so the torn-tab dashed border carries the
 * signal a photo would on every other card. Turmeric pin: an open request
 * reads as an invitation, not a listing.
 */
export function NeedCard({ need }: NeedCardProps) {
  const [isResponseModalOpen, setIsResponseModalOpen] = useState(false);

  return (
    <>
      <div className="torn-tab-border border-turmeric/50 bg-paper rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-turmeric shrink-0" />
          <span className="text-[11px] font-semibold text-turmeric-text">Wanted</span>
        </div>

        <h3 className="text-sm font-semibold text-paper-ink leading-snug line-clamp-2">
          {need.title}
        </h3>

        <p className="text-xs text-paper-ink-soft line-clamp-2 leading-relaxed">
          {need.description}
        </p>

        <div className="flex items-center justify-between text-xs pt-1">
          <span className="font-mono font-medium text-paper-ink">
            {need.max_budget ? `Up to ${formatPrice(need.max_budget)}` : 'Budget open'}
          </span>
          <span className="font-mono text-paper-ink-soft">{formatDistance(need.distance_km)}</span>
        </div>

        <Button size="sm" variant="need" onClick={() => setIsResponseModalOpen(true)} className="w-full mt-1">
          I have this
        </Button>
      </div>

      <NeedResponseModal
        isOpen={isResponseModalOpen}
        onClose={() => setIsResponseModalOpen(false)}
        targetNeed={need}
      />
    </>
  );
}
