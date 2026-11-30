import React, { useState } from 'react';
import {
  Crown,
  Lock,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  Sparkles,
  UserPlus,
  ShoppingBag,
  Search,
  Truck,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface CustomerLoginPageProps {
  onBack: () => void;
  onSwitchPortal?: (portal: 'seller' | 'admin' | 'selection') => void;
}

export const CustomerLoginPage: React.FC<CustomerLoginPageProps> = ({ onBack, onSwitchPortal }) => {
  const { login } = useApp();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('customer@truemotionqc.demo');
  const [password, setPassword] = useState('Customer@123');
  const [fullName, setFullName] = useState('Marcus Vance');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your email and password.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      login('customer', email);
      setIsSubmitting(false);
    }, 350);
  };

  const handleQuickFill = () => {
    setEmail('customer@truemotionqc.demo');
    setPassword('Customer@123');
    setFullName('Marcus Vance');
    setError(null);
  };

  return (
    <div className="w-full max-w-xl mx-auto py-6 sm:py-10 px-3 sm:px-6 animate-in fade-in duration-300">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs text-[#A69B82] hover:text-[#93C5FD] transition mb-6 font-mono-code uppercase tracking-wider cursor-pointer min-h-[44px]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>← Back to Account Selection</span>
      </button>

      {/* Main Customer Card */}
      <div className="bg-[#090E17]/95 border border-[#3B82F6]/35 rounded-3xl p-6 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.9)] backdrop-blur-xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#3B82F6]/15 rounded-full blur-[100px] pointer-events-none -z-0" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none -z-0" />

        {/* Header Badge */}
        <div className="flex flex-col items-center text-center relative z-10 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#132238] via-[#0D1624] to-[#070B12] border border-[#60A5FA]/60 flex items-center justify-center shadow-[0_4px_25px_rgba(59,130,246,0.25)] mb-4">
            <Crown className="w-7 h-7 text-[#93C5FD]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1A2D] border border-[#60A5FA]/40 text-[#93C5FD] text-[10px] uppercase font-mono-code tracking-[0.2em] mb-2 font-semibold">
            <Sparkles className="w-3 h-3 text-[#60A5FA]" />
            VIP Collector Private Salon
          </div>

          <h1 className="text-2xl sm:text-3xl font-luxury font-bold text-white tracking-wide">
            TRUE MOTION QC — CUSTOMER
          </h1>
          <p className="text-xs sm:text-sm text-[#A69B82] mt-2 max-w-md font-light leading-relaxed">
            Acquire certified timepieces protected by 6-stage video evidence, dual-sided escrow release, and live armored courier telemetry.
          </p>
        </div>

        {/* 1-Click Fast Demo Credentials Banner */}
        <div className="mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-[#0C1726]/90 via-[#070D16] to-[#0C1726]/90 border border-[#3B82F6]/35 relative z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#3B82F6]/20 border border-[#60A5FA]/40 flex items-center justify-center text-[#93C5FD]">
                <Crown className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-white tracking-wide flex items-center gap-1.5">
                  <span>Marcus Vance</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#3B82F6]/20 text-[#93C5FD] font-mono-code font-bold">
                    VIP Collector
                  </span>
                </div>
                <div className="text-[10px] text-[#A69B82] font-mono-code">
                  Geneva Salon Vault Member #CH-882
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickFill}
              className="px-2.5 py-1.5 rounded-lg bg-[#142338] hover:bg-[#1B2F4C] border border-[#60A5FA]/40 text-[#93C5FD] text-[11px] font-mono-code transition cursor-pointer shrink-0"
              title="Autofill Marcus Vance Demo Account"
            >
              Autofill
            </button>
          </div>
        </div>

        {/* Customer Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          {isRegisterMode && (
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] font-mono-code text-[#C9A050] mb-2 font-semibold">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Marcus Vance"
                className="w-full px-4 py-3 bg-[#060A10]/90 border border-[#3B82F6]/35 focus:border-[#60A5FA] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans"
              />
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] font-mono-code text-[#C9A050] mb-2 font-semibold">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@domain.com"
                className="w-full px-4 py-3 bg-[#060A10]/90 border border-[#3B82F6]/35 focus:border-[#60A5FA] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] font-mono-code text-[#C9A050] mb-2 font-semibold">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 bg-[#060A10]/90 border border-[#3B82F6]/35 focus:border-[#60A5FA] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7463] hover:text-white transition p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Action Buttons: CUSTOMER LOGIN and CREATE CUSTOMER ACCOUNT */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#60A5FA] text-white font-bold text-sm tracking-[0.12em] uppercase font-luxury hover:brightness-110 active:scale-[0.99] transition shadow-[0_4px_25px_rgba(59,130,246,0.35)] cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
            >
              {isSubmitting ? (
                <span>Accessing Private Salon...</span>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>{isRegisterMode ? 'SUBMIT COLLECTOR REGISTRATION' : 'CUSTOMER LOGIN'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsRegisterMode(!isRegisterMode)}
              className="w-full py-3 px-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-[#3B82F6]/35 text-[#93C5FD] hover:text-white text-xs font-mono-code uppercase tracking-wider transition cursor-pointer min-h-[44px] flex items-center justify-center gap-2"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isRegisterMode ? 'ALREADY HAVE AN ACCOUNT? SIGN IN' : 'CREATE CUSTOMER ACCOUNT'}</span>
            </button>
          </div>
        </form>

        {/* Customer Features Included Guarantee */}
        <div className="mt-8 pt-5 border-t border-[#3B82F6]/20">
          <div className="text-[10px] font-mono-code uppercase tracking-[0.18em] text-[#C9A050] mb-2 font-semibold">
            Customer Dashboard Features:
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-[#A69B82]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#60A5FA]" />
              Marketplace & Search
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#60A5FA]" />
              Watch Details & Macro Views
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#60A5FA]" />
              Purchase via Escrow Vault
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#60A5FA]" />
              Live Armored Orders & Tracking
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#60A5FA]" />
              Digital Passport & Certificate
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#60A5FA]" />
              Returns & Dispute Evidence
            </span>
          </div>

          {/* Cross-Portal Switcher Footer */}
          <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8E8B80]">
            <span className="font-mono-code text-[11px]">Need a different portal?</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSwitchPortal ? onSwitchPortal('seller') : onBack()}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/35 text-[#E6CA65] font-mono-code text-[11px] transition cursor-pointer flex items-center gap-1"
              >
                <span>Seller Login Page</span>
                <span>→</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchPortal ? onSwitchPortal('admin') : onBack()}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-[#10B981]/20 border border-[#10B981]/35 text-[#34D399] font-mono-code text-[11px] transition cursor-pointer flex items-center gap-1"
              >
                <span>Admin Login (Restricted)</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
