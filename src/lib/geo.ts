// ==============================================================================
// Hyperlocal Geolocation & Privacy-Preserving Distance Utilities
// ==============================================================================

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export const DEFAULT_LOCATION: Coordinates & { city: string; neighborhood: string } = {
  latitude: 28.4744, // Knowledge Park, Greater Noida
  longitude: 77.5040,
  city: 'Greater Noida',
  neighborhood: 'Knowledge Park III',
};

export const NOIDA_NEIGHBORHOODS = [
  { name: 'Knowledge Park I/II/III', city: 'Greater Noida', lat: 28.4744, lng: 77.5040 },
  { name: 'Pari Chowk', city: 'Greater Noida', lat: 28.4673, lng: 77.5138 },
  { name: 'Alpha 1 & 2', city: 'Greater Noida', lat: 28.4812, lng: 77.5186 },
  { name: 'Beta 1 & 2', city: 'Greater Noida', lat: 28.4878, lng: 77.5122 },
  { name: 'Gamma 1 & 2', city: 'Greater Noida', lat: 28.4950, lng: 77.5250 },
  { name: 'Delta 1', city: 'Greater Noida', lat: 28.5020, lng: 77.5300 },
  { name: 'Gautam Buddha University Campus', city: 'Greater Noida', lat: 28.4234, lng: 77.5276 },
  { name: 'Sector 62 (IT Hub)', city: 'Noida', lat: 28.6280, lng: 77.3649 },
  { name: 'Sector 18 (Atta Market)', city: 'Noida', lat: 28.5708, lng: 77.3271 },
  { name: 'Sector 137 (Expressway)', city: 'Noida', lat: 28.5085, lng: 77.4060 },
  { name: 'Sector 76 (Metro Corridor)', city: 'Noida', lat: 28.5670, lng: 77.3820 },
];

/**
 * Calculates straight-line distance in kilometers between two coordinates using Haversine formula.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  
  const R = 6371; // Earth's mean radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Number(distance.toFixed(1));
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Formats distance into a human-friendly neighborhood label without revealing exact coordinates.
 */
export function formatDistance(distanceKm: number | undefined): string {
  if (distanceKm === undefined || isNaN(distanceKm)) {
    return 'Nearby';
  }
  if (distanceKm < 0.3) {
    return '< 300m away';
  }
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

/**
 * Applies a random 300-500m privacy jitter to coordinate sets before saving.
 */
export function obfuscateCoordinates(coords: Coordinates): Coordinates {
  // ~0.003 to ~0.005 degrees is approximately 300m to 500m
  const jitterLat = (Math.random() - 0.5) * 0.006;
  const jitterLng = (Math.random() - 0.5) * 0.006;
  
  return {
    latitude: Number((coords.latitude + jitterLat).toFixed(6)),
    longitude: Number((coords.longitude + jitterLng).toFixed(6)),
  };
}
