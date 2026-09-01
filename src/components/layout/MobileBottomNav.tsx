'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, PlusCircle, HelpCircle, MessageSquare } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/context';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const navItems = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Search', href: '/search', icon: Search },
    { label: 'Post', href: '/listings/create', icon: PlusCircle, isCta: true },
    { label: 'Needs', href: '/needs', icon: HelpCircle },
    { label: 'Chat', href: '/chat', icon: MessageSquare },
  ];

  return (
    <div className="md:hidden fixed bottom-3 left-3 right-3 z-40 bg-[#121319]/90 backdrop-blur-2xl border border-white/15 px-3 py-2 rounded-full shadow-2xl shadow-black/80">
      <nav className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          if (item.isCta) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-6 group"
              >
                <div className="w-12 h-12 rounded-full bg-brand-400 text-black flex items-center justify-center shadow-lg shadow-brand-400/30 ring-4 ring-[#0a0b0e] active:scale-95 transition-all group-hover:scale-105">
                  <PlusCircle className="w-6 h-6 stroke-[2.5]" />
                </div>
                <span className="text-[10px] font-bold text-brand-400 mt-0.5">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-full transition-colors ${
                isActive ? 'text-brand-400 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
