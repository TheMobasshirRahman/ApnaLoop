import React from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
  showCount?: boolean;
}

export function RatingStars({
  rating,
  count,
  size = 'sm',
  showCount = true,
}: RatingStarsProps) {
  const starSize = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center text-amber-400">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= Math.round(rating)
                ? 'fill-amber-400 text-amber-400'
                : 'text-white/20'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-bold text-slate-200 ml-0.5">
        {rating.toFixed(1)}
      </span>
      {showCount && count !== undefined && (
        <span className="text-[11px] text-slate-400 font-mono">({count})</span>
      )}
    </div>
  );
}
