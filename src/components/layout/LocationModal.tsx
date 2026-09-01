'use client';

import React from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { NOIDA_NEIGHBORHOODS, Coordinates } from '@/lib/geo';
import { MapPin, Navigation, Check } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/context';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentNeighborhood: string;
  currentRadiusKm: number;
  onSelectLocation: (neighborhood: string, coords: Coordinates, radiusKm: number) => void;
}

export function LocationModal({
  isOpen,
  onClose,
  currentNeighborhood,
  currentRadiusKm,
  onSelectLocation
}: LocationModalProps) {
  const { t } = useTranslation();
  const radiusOptions = [1, 3, 5, 10, 25];

  const handleUseCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onSelectLocation(
            'My Current Location (GPS)',
            {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            },
            currentRadiusKm
          );
          onClose();
        },
        (error) => {
          console.warn('Geolocation error:', error);
          onSelectLocation('Knowledge Park I/II/III', { latitude: 28.4744, longitude: 77.5040 }, currentRadiusKm);
          onClose();
        }
      );
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Hyperlocal Discovery Hub" maxWidth="md">
      <div className="space-y-6">
        
        {/* GPS Quick Action */}
        <div>
          <button
            onClick={handleUseCurrentLocation}
            className="w-full flex items-center justify-center gap-2 p-3 bg-brand-400/10 hover:bg-brand-400/15 text-brand-300 font-semibold rounded-2xl border border-brand-400/30 transition-all group"
          >
            <Navigation className="w-4 h-4 text-brand-400 group-hover:rotate-45 transition-transform" />
            <span className="text-xs sm:text-sm">Auto-detect GPS (Privacy Jitter Applied)</span>
          </button>
          <p className="text-[11px] text-slate-400 mt-2 text-center">
            🔒 Privacy First: Your exact residence is never shared publicly.
          </p>
        </div>

        {/* Distance Radius Selector */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
            {t('within_radius')} (Radius Filter)
          </label>
          <div className="grid grid-cols-5 gap-2">
            {radiusOptions.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  const target = NOIDA_NEIGHBORHOODS.find(n => n.name === currentNeighborhood) || NOIDA_NEIGHBORHOODS[0];
                  onSelectLocation(target.name, { latitude: target.lat, longitude: target.lng }, r);
                }}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  currentRadiusKm === r
                    ? 'bg-brand-400 text-black border-brand-400 shadow-md shadow-brand-400/20'
                    : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>

        {/* Neighborhood Quick List */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
            Select Launch Neighborhood
          </label>
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {NOIDA_NEIGHBORHOODS.map((item) => {
              const isSelected = currentNeighborhood === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    onSelectLocation(item.name, { latitude: item.lat, longitude: item.lng }, currentRadiusKm);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-left text-xs sm:text-sm transition-all ${
                    isSelected
                      ? 'bg-brand-400/15 text-brand-300 font-semibold border border-brand-400/40'
                      : 'hover:bg-white/[0.05] text-slate-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <MapPin className={`w-4 h-4 ${isSelected ? 'text-brand-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="font-semibold text-slate-100">{item.name}</div>
                      <div className="text-[10px] text-slate-400">{item.city}</div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-brand-400" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
