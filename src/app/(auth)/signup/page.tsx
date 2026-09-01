'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, MapPin, UserPlus, ShieldCheck, CheckCircle2, Phone, KeyRound, AlertCircle } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { NOIDA_NEIGHBORHOODS } from '@/lib/geo';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

type AuthMethod = 'email' | 'phone';

export default function SignupPage() {
  const router = useRouter();
  const mockMode = !isSupabaseConfigured();

  const [method, setMethod] = useState<AuthMethod>('email');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [neighborhood, setNeighborhood] = useState('Knowledge Park I/II/III');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedLoc = NOIDA_NEIGHBORHOODS.find((n) => n.name === neighborhood) || NOIDA_NEIGHBORHOODS[0];

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mockMode) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setSuccess(true);
        setTimeout(() => router.push('/'), 900);
      }, 600);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          city: selectedLoc.city,
          neighborhood: selectedLoc.name,
          latitude: selectedLoc.lat,
          longitude: selectedLoc.lng,
        },
      },
    });
    setIsLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    // handle_new_user() picks up full_name/city/neighborhood/lat/lng from the
    // metadata above regardless of whether email confirmation is required, so
    // there's no follow-up profile UPDATE needed here (see migration 008).
    if (!data.session) {
      setNeedsEmailConfirmation(true);
      setSuccess(true);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push('/'), 700);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your name before requesting a code');
      return;
    }

    if (mockMode) {
      setOtpSent(true);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error: otpError } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        data: {
          full_name: fullName,
          city: selectedLoc.city,
          neighborhood: selectedLoc.name,
          latitude: selectedLoc.lat,
          longitude: selectedLoc.lng,
        },
      },
    });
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
        setTimeout(() => router.push('/'), 900);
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
    setTimeout(() => router.push('/'), 700);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#14151c]/90 rounded-4xl border border-white/[0.08] p-8 shadow-2xl space-y-6 backdrop-blur-xl text-slate-100">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-brand-400 flex items-center justify-center text-black font-black text-lg mx-auto shadow-lg shadow-brand-400/20">
            AL
          </div>
          <h1 className="font-display text-2xl font-extrabold text-white tracking-tight">
            Join Your <span className="gradient-text-lime">Neighborhood</span>
          </h1>
          <p className="text-xs text-slate-400">
            Create an account to start buying, selling, swapping, and auctioning.
          </p>
        </div>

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

        {/* Form */}
        <form onSubmit={method === 'email' ? handleEmailSignup : (otpSent ? handleVerifyOtp : handleSendOtp)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aryan Sharma"
                disabled={method === 'phone' && otpSent}
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-brand-400 transition-all disabled:opacity-60"
                required
              />
            </div>
          </div>

          {method === 'email' ? (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                  College or Personal Email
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
            </>
          ) : (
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
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Primary Neighborhood (Greater Noida / Noida)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <select
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                disabled={method === 'phone' && otpSent}
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-1 focus:ring-brand-400 disabled:opacity-60"
              >
                {NOIDA_NEIGHBORHOODS.map((n) => (
                  <option key={n.name} value={n.name} className="bg-[#121319]">
                    {n.name} ({n.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {method === 'email' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                Create Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={6}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-brand-400 transition-all font-mono"
                  required
                />
              </div>
            </div>
          )}

          {method === 'phone' && otpSent && (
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
              <span>
                {needsEmailConfirmation
                  ? 'Account created! Check your email to confirm your address, then log in.'
                  : 'Account created! Redirecting to marketplace...'}
              </span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full font-bold shadow-lg shadow-brand-400/20"
            isLoading={isLoading}
          >
            <UserPlus className="w-4 h-4 mr-1.5" />
            <span>
              {method === 'email' ? 'Create Free Account' : (otpSent ? 'Verify & Create Account' : 'Send OTP')}
            </span>
          </Button>

          {method === 'phone' && otpSent && (
            <button
              type="button"
              onClick={() => { setOtpSent(false); setOtpCode(''); }}
              className="w-full text-center text-[11px] text-slate-400 hover:text-slate-200 font-mono"
            >
              Use a different number
            </button>
          )}
        </form>

        <div className="pt-4 border-t border-white/[0.08] text-center space-y-2">
          <p className="text-xs text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-brand-400 font-bold hover:underline">
              Sign in
            </Link>
          </p>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
            <span>Encrypted credentials & privacy safeguards</span>
          </div>
        </div>

      </div>
    </div>
  );
}
