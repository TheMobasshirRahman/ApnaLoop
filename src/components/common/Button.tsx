import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'accent' | 'exchange' | 'need' | 'glass';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turmeric disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] select-none min-h-[44px]';

  const variants = {
    // Primary: a generic action isn't owned by any one commerce mode, so it
    // gets the neutral paper/ink treatment, not a mode's pin colour.
    primary: 'bg-paper hover:bg-white text-paper-ink font-semibold shadow-pin',
    secondary: 'bg-board-raised hover:bg-board-raised/70 text-paper border border-board-line',
    outline: 'border border-board-line-strong hover:border-paper/40 text-paper',
    // Mode-owned colours — used only where the action belongs to that mode.
    accent: 'bg-departure hover:bg-departure/90 text-white font-semibold shadow-pin',
    exchange: 'bg-ledger hover:bg-ledger/90 text-white font-semibold shadow-pin',
    need: 'bg-turmeric hover:bg-turmeric/90 text-turmeric-text font-semibold shadow-pin',
    danger: 'bg-departure/90 hover:bg-departure text-white font-semibold',
    ghost: 'hover:bg-board-raised text-paper',
    glass: 'bg-black/40 hover:bg-black/60 text-white backdrop-blur-xl border border-white/10 shadow-lg',
  };

  const sizes = {
    xs: 'text-[11px] px-2.5 py-1.5 gap-1',
    sm: 'text-xs px-3.5 py-2 gap-1.5 font-medium',
    md: 'text-sm px-4 py-2.5 gap-2 font-semibold',
    lg: 'text-base px-6 py-3 gap-2.5 font-bold',
  };

  return (
    <button
      className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin h-3.5 w-3.5 text-current shrink-0" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  );
}
