'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, LogIn, ArrowRight, ShieldCheck, Sparkles, CheckCircle2, AlertCircle, Phone, KeyRound } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useTranslation } from '@/lib/i18n/context';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

type AuthMethod = 'email' | 'phone';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const nextPath = searchParams.get('next') || '/';
  const mockMode = !isSupabaseConfigured();

  const [method, setMethod] = useState<AuthMethod>('email');
  const [email, setEmail] = useState(mockMode ? 'aryan.sharma@galgotias.edu' : '');
  const [password, setPassword] = useState(mockMode ? 'password123' : '');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mockMode) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setSuccess(true);
        setTimeout(() => router.push(nextPath), 800);
      }, 600);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setIsLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push(nextPath), 500);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mockMode) {
      setOtpSent(true);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error: otpError } = await supabase.auth.signInWithOtp({ phone });
    setIsLoading(false);

    if (otpError) {
      setError(otpError.message);
      return;
    }
    setOtpSent(true);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mockMode) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setSuccess(true);
        setTimeout(() => router.push(nextPath), 800);
      }, 600);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({ phone, token: otpCode, type: 'sms' });
    setIsLoading(false);

    if (verifyError) {
      setError(verifyError.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push(nextPath), 500);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#14151c]/90 rounded-4xl border border-white/[0.08] p-8 shadow-2xl space-y-6 backdrop-blur-xl text-slate-100">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-brand-400 flex items-center justify-center text-black font-black text-lg mx-auto shadow-lg shadow-brand-400/20">
            AL
          </div>
          <h1 className="font-display text-2xl font-extrabold text-white tracking-tight">
            Welcome to Apna<span className="text-brand-400">Loop</span>
          </h1>
          <p className="text-xs text-slate-400">
            Log in to buy, sell, exchange, and auction in your neighborhood.
          </p>
        </div>

        {mockMode && (
          <div className="p-3.5 bg-brand-400/10 border border-brand-400/30 rounded-2xl space-y-1">
            <div className="text-[11px] font-bold text-brand-300 flex items-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span>Demo mode — no Supabase credentials configured:</span>
            </div>
            <div className="text-xs text-brand-200 font-mono">
              aryan.sharma@galgotias.edu
            </div>
          </div>
        )}

        {/* Method toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.03] border border-white/10 rounded-2xl">
          <button
            type="button"
            onClick={() => { setMethod('email'); setError(null); setOtpSent(false); }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
              method === 'email' ? 'bg-brand-400 text-black' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email</span>
          </button>
          <button
            type="button"
            onClick={() => { setMethod('phone'); setError(null); }}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
              method === 'phone' ? 'bg-brand-400 text-black' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Phone OTP</span>
          </button>
        </div>

        {method === 'email' ? (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                Email or College ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu or gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-brand-400 transition-all font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Password
                </label>
                <a href="#" className="text-[11px] font-semibold text-brand-400 hover:underline font-mono">
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-brand-400 transition-all font-mono"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold rounded-2xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold rounded-2xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Login successful! Redirecting to marketplace...</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full font-bold shadow-lg shadow-brand-400/20"
              isLoading={isLoading}
            >
              <LogIn className="w-4 h-4 mr-1.5" />
              <span>Sign In</span>
            </Button>
          </form>
        ) : (
          <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91XXXXXXXXXX"
                  disabled={otpSent}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-brand-400 transition-all font-mono disabled:opacity-60"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1 font-mono">Include country code, e.g. +91</p>
            </div>

            {otpSent && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                  6-digit code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-brand-400 transition-all font-mono tracking-widest"
                    required
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold rounded-2xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold rounded-2xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Login successful! Redirecting to marketplace...</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full font-bold shadow-lg shadow-brand-400/20"
              isLoading={isLoading}
            >
              <LogIn className="w-4 h-4 mr-1.5" />
              <span>{otpSent ? 'Verify & Sign In' : 'Send OTP'}</span>
            </Button>

            {otpSent && (
              <button
                type="button"
                onClick={() => { setOtpSent(false); setOtpCode(''); }}
                className="w-full text-center text-[11px] text-slate-400 hover:text-slate-200 font-mono"
              >
                Use a different number
              </button>
            )}
          </form>
        )}

        {/* Footer info */}
        <div className="pt-4 border-t border-white/[0.08] text-center space-y-2">
          <p className="text-xs text-slate-400">
            Don&apos;t have an account yet?{' '}
            <Link href="/signup" className="text-brand-400 font-bold hover:underline">
              Create one now
            </Link>
          </p>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
            <span>Privacy Jitter & Verified Launch Zone</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh]" />}>
      <LoginForm />
    </Suspense>
  );
}
