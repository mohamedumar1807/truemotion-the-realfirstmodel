import React, { useState } from 'react';
import {
  Store,
  Lock,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  Sparkles,
  UserPlus,
  Watch,
  Camera,
  Video,
  Package,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SellerLoginPageProps {
  onBack: () => void;
  onSwitchPortal?: (portal: 'customer' | 'admin' | 'selection') => void;
}

export const SellerLoginPage: React.FC<SellerLoginPageProps> = ({ onBack, onSwitchPortal }) => {
  const { login } = useApp();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('seller@truemotionqc.demo');
  const [password, setPassword] = useState('Seller@123');
  const [businessName, setBusinessName] = useState('Horology Direct');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your seller email and password.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      login('seller', email);
      setIsSubmitting(false);
    }, 350);
  };

  const handleQuickFill = () => {
    setEmail('seller@truemotionqc.demo');
    setPassword('Seller@123');
    setBusinessName('Horology Direct');
    setError(null);
  };

  return (
    <div className="w-full max-w-xl mx-auto py-6 sm:py-10 px-3 sm:px-6 animate-in fade-in duration-300">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs text-[#A69B82] hover:text-[#E6CA65] transition mb-6 font-mono-code uppercase tracking-wider cursor-pointer min-h-[44px]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>← Back to Account Selection</span>
      </button>

      {/* Main Seller Card */}
      <div className="bg-[#0C120E]/95 border border-[#C5A059]/40 rounded-3xl p-6 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.9)] backdrop-blur-xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF37]/15 rounded-full blur-[100px] pointer-events-none -z-0" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-[#10B981]/10 rounded-full blur-[100px] pointer-events-none -z-0" />

        {/* Header Badge */}
        <div className="flex flex-col items-center text-center relative z-10 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#241E10] via-[#141208] to-[#0A0C0A] border border-[#D4AF37]/60 flex items-center justify-center shadow-[0_4px_25px_rgba(212,175,55,0.25)] mb-4">
            <Store className="w-7 h-7 text-[#E6CA65]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A160C] border border-[#D4AF37]/40 text-[#E6CA65] text-[10px] uppercase font-mono-code tracking-[0.2em] mb-2 font-semibold">
            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
            Certified Watch Merchant Atelier
          </div>

          <h1 className="text-2xl sm:text-3xl font-luxury font-bold text-white tracking-wide">
            TRUE MOTION QC — SELLER
          </h1>
          <p className="text-xs sm:text-sm text-[#A69B82] mt-2 max-w-md font-light leading-relaxed">
            Merchant atelier terminal to list timepieces, perform real camera intake, record continuous video verifications, and fulfill orders.
          </p>
        </div>

        {/* 1-Click Fast Demo Credentials Banner */}
        <div className="mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-[#17140B]/90 via-[#0E1017] to-[#17140B]/90 border border-[#D4AF37]/35 relative z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#E6CA65]">
                <Store className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-white tracking-wide flex items-center gap-1.5">
                  <span>Crown & Chrono Vault Ltd</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#D4AF37]/20 text-[#E6CA65] font-mono-code font-bold">
                    Verified Atelier
                  </span>
                </div>
                <div className="text-[10px] text-[#A69B82] font-mono-code">
                  Authorized High-Horology Merchant
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickFill}
              className="px-2.5 py-1.5 rounded-lg bg-[#241F12] hover:bg-[#332C19] border border-[#D4AF37]/40 text-[#E6CA65] text-[11px] font-mono-code transition cursor-pointer shrink-0"
              title="Autofill Crown & Chrono Vault Demo Account"
            >
              Autofill
            </button>
          </div>
        </div>

        {/* Seller Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          {isRegisterMode && (
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] font-mono-code text-[#C9A050] mb-2 font-semibold">
                Atelier / Merchant Business Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Zurich Timepiece Gallery"
                className="w-full px-4 py-3 bg-[#080E0A]/90 border border-[#C5A059]/35 focus:border-[#D4AF37] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans"
              />
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] font-mono-code text-[#C9A050] mb-2 font-semibold">
              Seller Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seller@atelier.com"
                className="w-full px-4 py-3 bg-[#080E0A]/90 border border-[#C5A059]/35 focus:border-[#D4AF37] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans"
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
                className="w-full px-4 py-3 bg-[#080E0A]/90 border border-[#C5A059]/35 focus:border-[#D4AF37] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans pr-10"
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

          {/* Action Buttons: SELLER LOGIN and CREATE SELLER ACCOUNT */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#C5A059] text-black font-bold text-sm tracking-[0.12em] uppercase font-luxury hover:brightness-110 active:scale-[0.99] transition shadow-[0_4px_25px_rgba(212,175,55,0.3)] cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
            >
              {isSubmitting ? (
                <span>Accessing Merchant Atelier...</span>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>{isRegisterMode ? 'SUBMIT MERCHANT REGISTRATION' : 'SELLER LOGIN'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsRegisterMode(!isRegisterMode)}
              className="w-full py-3 px-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-[#C5A059]/35 text-[#E6CA65] hover:text-white text-xs font-mono-code uppercase tracking-wider transition cursor-pointer min-h-[44px] flex items-center justify-center gap-2"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isRegisterMode ? 'ALREADY HAVE AN ACCOUNT? SIGN IN' : 'CREATE SELLER ACCOUNT'}</span>
            </button>
          </div>
        </form>

        {/* Seller Features Included Guarantee */}
        <div className="mt-8 pt-5 border-t border-[#C5A059]/20">
          <div className="text-[10px] font-mono-code uppercase tracking-[0.18em] text-[#C9A050] mb-2 font-semibold">
            Seller Dashboard Features:
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-[#A69B82]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
              Add Watch & Intake
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
              6-Step Real Device Camera
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
              Continuous Video Verification
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
              Gemini AI Inspection
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
              Inventory Listings
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
              Orders & Packing Proof
            </span>
          </div>

          {/* Cross-Portal Switcher Footer */}
          <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8E8B80]">
            <span className="font-mono-code text-[11px]">Need a different portal?</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSwitchPortal ? onSwitchPortal('customer') : onBack()}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-[#3B82F6]/20 border border-[#3B82F6]/35 text-[#93C5FD] font-mono-code text-[11px] transition cursor-pointer flex items-center gap-1"
              >
                <span>Customer Login Page</span>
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
