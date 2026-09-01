'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ListingImage } from '@/types/marketplace';

interface ImageGalleryProps {
  images: ListingImage[];
  title: string;
}

export function ImageGallery({ images, title }: ImageGalleryProps) {
  const safeImages = images.length > 0 ? images : [
    { id: 'def-1', listing_id: 'temp', image_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80', is_primary: true, display_order: 1 }
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-3">
      {/* Primary Hero Image Container */}
      <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden bg-[#14151b] border border-white/10 shadow-2xl">
        <Image
          src={safeImages[activeIndex].image_url}
          alt={`${title} - photo ${activeIndex + 1}`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Thumbnails Row if multiple images */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 bg-[#14151b] ${
                activeIndex === idx
                  ? 'border-brand-400 ring-2 ring-brand-400/30'
                  : 'border-white/10 opacity-60 hover:opacity-100'
              }`}
            >
              <Image
                src={img.image_url}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
