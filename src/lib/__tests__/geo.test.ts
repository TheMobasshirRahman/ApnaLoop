import { describe, it, expect } from 'vitest';
import { calculateDistanceKm, formatDistance } from '@/lib/geo';

describe('calculateDistanceKm', () => {
  it('returns 0 for identical coordinates', () => {
    expect(calculateDistanceKm(28.4744, 77.5040, 28.4744, 77.5040)).toBe(0);
  });

  it('computes a plausible distance between two nearby real points (Knowledge Park III to Pari Chowk)', () => {
    const distance = calculateDistanceKm(28.4744, 77.5040, 28.4673, 77.5138);
    expect(distance).toBeGreaterThan(0.5);
    expect(distance).toBeLessThan(2);
  });

  it('is symmetric regardless of argument order', () => {
    const a = calculateDistanceKm(28.4744, 77.5040, 28.6280, 77.3649);
    const b = calculateDistanceKm(28.6280, 77.3649, 28.4744, 77.5040);
    expect(a).toBeCloseTo(b, 5);
  });

  it('returns 0 when any coordinate is falsy (existing guard clause)', () => {
    expect(calculateDistanceKm(0, 77.5040, 28.4744, 77.5040)).toBe(0);
  });
});

describe('formatDistance', () => {
  it('formats sub-300m as "< 300m away"', () => {
    expect(formatDistance(0.2)).toBe('< 300m away');
  });

  it('formats sub-1km in meters', () => {
    expect(formatDistance(0.5)).toBe('500m away');
  });

  it('formats >=1km with one decimal place', () => {
    expect(formatDistance(4.567)).toBe('4.6 km away');
  });

  it('falls back to "Nearby" when distance is undefined', () => {
    expect(formatDistance(undefined)).toBe('Nearby');
  });
});
