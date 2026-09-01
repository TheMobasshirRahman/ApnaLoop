import type { Metadata } from 'next';
import { Hind, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/lib/i18n/context';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { PwaRegister } from '@/components/PwaRegister';

// Hind: chosen deliberately for Hindi — designed by the Indian Type Foundry
// as a genuine Latin/Devanagari pair, not a system font pressed into service.
// Self-hosted via next/font (built at compile time): no external font
// request, no layout shift waiting on a stylesheet, which matters on 3G.
const hind = Hind({
  subsets: ['latin', 'devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind',
  display: 'swap',
});

// Reserved for numerals only — prices, countdowns, distances.
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ApnaLoop — Hyperlocal Circular Marketplace',
  description: 'Hyperlocal circular community marketplace for Greater Noida & Noida. Buy, sell, exchange, and auction items in your neighborhood.',
  keywords: ['hyperlocal marketplace', 'noida exchange', 'greater noida buy sell', 'college barter', 'student marketplace', 'local auctions'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${hind.variable} ${plexMono.variable}`}>
      <body className="min-h-screen flex flex-col antialiased bg-board text-paper font-sans selection:bg-sell/30 selection:text-white">
        <LanguageProvider>
          <PwaRegister />
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <MobileBottomNav />
        </LanguageProvider>
      </body>
    </html>
  );
}
