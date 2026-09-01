'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  MapPin, 
  Globe, 
  PlusCircle, 
  MessageSquare, 
  Flame, 
  ArrowLeftRight, 
  HelpCircle,
  Menu,
  X,
  User,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useTranslation } from '@/lib/i18n/context';
import { LocationModal } from './LocationModal';
import { NotificationBell } from './NotificationBell';
import { DEFAULT_LOCATION, Coordinates } from '@/lib/geo';

export function Navbar() {
  const router = useRouter();
  const { language, setLanguage, t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [currentNeighborhood, setCurrentNeighborhood] = useState('Knowledge Park I/II/III');
  const [currentRadiusKm, setCurrentRadiusKm] = useState(5);
  const [currentCoords, setCurrentCoords] = useState<Coordinates>(DEFAULT_LOCATION);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLocationChange = (name: string, coords: Coordinates, radius: number) => {
    setCurrentNeighborhood(name);
    setCurrentCoords(coords);
    setCurrentRadiusKm(radius);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full pt-3 px-3 sm:px-6 pb-2">
        <div className="max-w-7xl mx-auto bg-[#121319]/85 backdrop-blur-xl border border-white/[0.12] rounded-full px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between shadow-2xl shadow-black/60 transition-all">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-full bg-brand-400 text-black font-black text-sm flex items-center justify-center shadow-md shadow-brand-400/20 group-hover:scale-105 transition-transform duration-200">
                AL
              </div>
              <div className="flex flex-col">
                <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-white leading-none">
                  Apna<span className="text-brand-400">Loop</span>
                </span>
                <span className="text-[9px] font-bold text-slate-400 tracking-widest uppercase mt-0.5">
                  {language === 'en' ? 'Hyperlocal' : 'लोकल बाज़ार'}
                </span>
              </div>
            </Link>

            {/* Location Selector Pill */}
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.09] text-slate-200 rounded-full border border-white/10 text-xs font-medium transition-all group"
            >
              <MapPin className="w-3.5 h-3.5 text-brand-400 group-hover:scale-110 transition-transform" />
              <span className="max-w-[130px] truncate">{currentNeighborhood}</span>
              <span className="text-brand-400 font-bold font-mono">({currentRadiusKm}km)</span>
            </button>
          </div>

          {/* Central Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-4 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('search_placeholder')}
              className="w-full pl-9 pr-4 py-2 bg-white/[0.05] border border-white/10 rounded-full text-xs text-white placeholder:text-slate-400 focus:bg-white/[0.09] focus:outline-none focus:ring-1 focus:ring-brand-400 focus:border-brand-400 transition-all backdrop-blur-md"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          </form>

          {/* Nav Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Hub Links */}
            <nav className="hidden xl:flex items-center gap-1 text-xs font-semibold text-slate-300">
              <Link 
                href="/auctions" 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-orange-500/10 hover:text-orange-400 border border-transparent hover:border-orange-500/30 transition-all"
              >
                <Flame className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
                <span>{t('live_auctions')}</span>
              </Link>
              <Link 
                href="/exchange" 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-blue-500/10 hover:text-blue-400 border border-transparent hover:border-blue-500/30 transition-all"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-blue-400" />
                <span>{t('exchanges')}</span>
              </Link>
              <Link 
                href="/needs" 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-purple-500/10 hover:text-purple-300 border border-transparent hover:border-purple-500/30 transition-all"
              >
                <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
                <span>{t('need_board')}</span>
              </Link>
            </nav>

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              title="Toggle Language"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 rounded-full border border-white/10 transition-all"
            >
              <Globe className="w-3.5 h-3.5 text-brand-400" />
              <span>{language === 'en' ? 'हिन्दी' : 'EN'}</span>
            </button>

            {/* Notifications */}
            <NotificationBell />

            {/* Messages Inbox */}
            <Link
              href="/chat"
              className="relative p-2 text-slate-300 hover:text-white hover:bg-white/[0.08] rounded-full border border-white/[0.08] transition-all"
              title="Messages"
            >
              <MessageSquare className="w-4 h-4" />
            </Link>

            {/* Post Item CTA Button */}
            <Link href="/listings/create" className="hidden sm:inline-flex">
              <Button variant="primary" size="sm" className="rounded-full shadow-md font-bold">
                <PlusCircle className="w-3.5 h-3.5 mr-1" />
                <span>{t('post_item')}</span>
              </Button>
            </Link>

            {/* User Profile */}
            <Link
              href="/profile"
              className="flex items-center p-1 text-slate-300 hover:text-white rounded-full transition-colors"
              title="My Profile"
            >
              <div className="w-8 h-8 rounded-full bg-white/[0.08] border border-brand-400/40 flex items-center justify-center text-brand-400 font-bold text-xs">
                <User className="w-4 h-4" />
              </div>
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-2 text-slate-300 hover:text-white rounded-full hover:bg-white/[0.08] transition-colors"
              aria-label="Toggle Navigation"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Panel */}
        {isMobileMenuOpen && (
          <div className="xl:hidden mt-2 max-w-7xl mx-auto bg-[#121319]/95 backdrop-blur-2xl border border-white/12 rounded-3xl p-4 shadow-2xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search_placeholder')}
                className="w-full pl-9 pr-4 py-2.5 bg-white/[0.06] border border-white/10 rounded-2xl text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-400"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </form>

            {/* Mobile Navigation Links */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link 
                href="/auctions" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs font-semibold text-orange-400"
              >
                <Flame className="w-4 h-4" />
                <span>{t('live_auctions')}</span>
              </Link>
              <Link 
                href="/exchange" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs font-semibold text-blue-400"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>{t('exchanges')}</span>
              </Link>
              <Link 
                href="/needs" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs font-semibold text-purple-300"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{t('need_board')}</span>
              </Link>
              <Link 
                href="/search" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs font-semibold text-slate-300"
              >
                <Search className="w-4 h-4" />
                <span>Search All</span>
              </Link>
            </div>

            {/* Mobile Location Quick Button */}
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsLocationModalOpen(true);
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-brand-400/10 border border-brand-400/30 text-xs font-semibold text-brand-300"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-400" />
                <span>{currentNeighborhood}</span>
              </span>
              <span className="font-mono">({currentRadiusKm} km)</span>
            </button>
          </div>
        )}
      </header>

      {/* Location Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentNeighborhood={currentNeighborhood}
        currentRadiusKm={currentRadiusKm}
        onSelectLocation={handleLocationChange}
      />
    </>
  );
}
