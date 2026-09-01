import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface BadgeProps {
  variant?: 'sell' | 'exchange' | 'auction' | 'need' | 'verified' | 'distance' | 'gray' | 'lime';
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'gray', children, className }: BadgeProps) {
  // Filled, not outlined — a pin colour is a solid marker, not a tint.
  // Turmeric runs dark text (it's too light for white text to pass AA);
  // every other pin colour is dark enough for white.
  const styles = {
    sell: 'bg-sell text-white',
    exchange: 'bg-ledger text-white',
    auction: 'bg-departure text-white',
    need: 'bg-turmeric text-turmeric-text',
    verified: 'bg-sell/15 text-sell border border-sell/40',
    lime: 'bg-paper/15 text-paper border border-paper/30',
    distance: 'bg-board-raised text-paper border border-board-line font-mono text-[11px]',
    gray: 'bg-board-raised text-paper/70 border border-board-line',
  };

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold tracking-normal',
          styles[variant],
          className
        )
      )}
    >
      {children}
    </span>
  );
}
