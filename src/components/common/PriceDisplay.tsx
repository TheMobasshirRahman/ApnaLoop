import React from 'react';
import { formatPrice } from '@/utils/currency';
import { ListingType } from '@/types/marketplace';
import { ArrowLeftRight, Flame } from 'lucide-react';

interface PriceDisplayProps {
  price: number;
  listingType: ListingType;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /** 'dark' (default) = the legacy dark glass panels this still renders on
   *  in ChatWindow; 'paper' = the new light notice-paper card surface. */
  surface?: 'dark' | 'paper';
}

export function PriceDisplay({
  price,
  listingType,
  className = '',
  size = 'md',
  surface = 'dark',
}: PriceDisplayProps) {
  const sizeClasses = {
    sm: 'text-sm font-bold',
    md: 'text-lg font-black',
    lg: 'text-3xl font-mono font-semibold tracking-tight',
  };

  if (listingType === 'EXCHANGE') {
    const color = surface === 'paper' ? 'text-ledger-text' : 'text-blue-400';
    return (
      <span className={`inline-flex items-center gap-1.5 ${color} ${sizeClasses[size]} ${className}`}>
        <ArrowLeftRight className={size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5'} />
        <span>Swap — no cash</span>
      </span>
    );
  }

  if (listingType === 'AUCTION') {
    const color = surface === 'paper' ? 'text-departure-text' : 'text-orange-400';
    return (
      <span className={`inline-flex items-center gap-1.5 font-mono ${color} ${sizeClasses[size]} ${className}`}>
        <Flame className={size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5'} />
        <span>{formatPrice(price)}</span>
      </span>
    );
  }

  const color = surface === 'paper' ? 'text-paper-ink' : 'text-white';
  return (
    <span className={`font-mono ${color} ${sizeClasses[size]} ${className}`}>
      {formatPrice(price)}
    </span>
  );
}
