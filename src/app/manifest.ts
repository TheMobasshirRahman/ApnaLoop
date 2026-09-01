import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ApnaLoop — Hyperlocal Circular Marketplace',
    short_name: 'ApnaLoop',
    description: 'Buy, sell, exchange, and auction with neighbors in Greater Noida & Noida.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0b0e',
    theme_color: '#0a0b0e',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
