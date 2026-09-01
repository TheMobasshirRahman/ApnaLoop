import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={twMerge(
            clsx(
              'w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400/80 focus:bg-white/[0.07] transition-all duration-200 backdrop-blur-md',
              error && 'border-red-500/60 focus:ring-red-500/40 focus:border-red-500',
              className
            )
          )}
          {...props}
        />
        {hint && !error && (
          <p className="text-[11px] text-slate-500">{hint}</p>
        )}
        {error && (
          <p className="text-[11px] text-red-400 font-medium">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
