import React, { useState } from 'react';
import {
  Store,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  Video,
  Lock,
  ArrowRight,
  Sparkles,
  Building2,
  Clock,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface MerchantLoginPageProps {
  onSwitchPortal: (portal: 'buyer' | 'authority') => void;
  onContinueGuest: () => void;
}

export const MerchantLoginPage: React.FC<MerchantLoginPageProps> = ({
  onSwitchPortal,
  onContinueGuest,
}) => {
  const { login } = useApp();
  const [email, setEmail] = useState('vault@crownchrono.co');
  const [password, setPassword] = useState('••••••••••••');
  const [gstin, setGstin] = useState('27AABCV1298L1ZT');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberTerminal, setRememberTerminal] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      login('seller', email);
      setIsSubmitting(false);
    }, 600);
  };

  const handleQuickDemoLogin = () => {
    setIsSubmitting(true);
    setEmail('vault@crownchrono.co');
    setTimeout(() => {
      login('seller', 'vault@crownchrono.co');
      setIsSubmitting(false);
    }, 400);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Royal Atelier Card Framing */}
      <div className="bg-[#080A0E]/95 border border-[#C5A059]/35 rounded-3xl p-6 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.9)] backdrop-blur-xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-[#C5A059]/10 rounded-full blur-[100px] pointer-events-none -z-0" />
        <div className="absolute -bottom-10 -right-10 w-72 h-72 bg-[#2D220E]/25 rounded-full blur-[100px] pointer-events-none -z-0" />

        {/* Portal Header Badge */}
        <div className="flex flex-col items-center text-center relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1E1B12] via-[#12141A] to-[#0A0C10] border border-[#C5A059]/50 flex items-center justify-center shadow-[0_4px_20px_rgba(197,160,89,0.2)] mb-4">
            <Store className="w-7 h-7 text-[#E2C479]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#18150D] border border-[#C5A059]/30 text-[#E2C479] text-[10px] uppercase font-mono-code tracking-[0.2em] mb-2 font-semibold">
            <Building2 className="w-3 h-3 text-[#C5A059]" />
            Consignor Atelier Terminal
          </div>

          <h2 className="text-2xl sm:text-3xl font-luxury text-white tracking-wide">
            Merchant Atelier Access
          </h2>
          <p className="text-xs sm:text-sm text-[#A69B82] mt-2 max-w-md font-light leading-relaxed">
            Authorized portal for verified horology houses, independent masters, and sovereign dealers managing timepieces, tamper videos, and dual escrow settlements.
          </p>
        </div>

        {/* 1-Click Merchant Fast Login Banner */}
        <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-r from-[#171510]/95 via-[#13110C] to-[#171510]/95 border border-[#C5A059]/40 relative z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#E2C479]">
                <Store className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-white tracking-wide">
                  Sovereign Tier Merchant
                </div>
                <div className="text-[10px] text-[#A69B82] font-mono-code">
                  Crown & Chrono Vault Ltd • Rating 4.98★
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={isSubmitting}
              className="px-3.5 py-2 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] text-black font-bold text-xs uppercase tracking-wider transition shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[40px]"
            >
              <span>1-Click Sign-In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Separator */}
        <div className="relative my-6 z-10 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#C5A059]/20" />
          </div>
          <span className="relative px-3 bg-[#080A0E] text-[10px] uppercase font-mono-code tracking-[0.18em] text-[#7A7463]">
            Or Atelier Terminal Credentials
          </span>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {/* Atelier Email */}
          <div>
            <label className="block text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#C5A059] mb-1.5 font-semibold">
              Atelier Business Email / Merchant ID
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vault@atelier.com"
                className="w-full px-4 py-3 rounded-xl bg-[#05060A] border border-[#C5A059]/25 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] text-white text-sm transition placeholder-[#555] font-light min-h-[48px]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#C5A059]/50">
                <Store className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Master Consignor Passcode */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#C5A059] font-semibold">
                Master Consignor PIN / Passcode
              </label>
              <button
                type="button"
                className="text-[10px] text-[#A69B82] hover:text-[#E2C479] transition tracking-wider"
              >
                Recover PIN?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter consignor security PIN"
                className="w-full px-4 py-3 rounded-xl bg-[#05060A] border border-[#C5A059]/25 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] text-white text-sm transition placeholder-[#555] font-mono-code min-h-[48px]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A69B82] hover:text-white transition p-1 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Merchant GSTIN / License Verification */}
          <div>
            <label className="block text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#C5A059] mb-1.5 font-semibold">
              Atelier Guild License / GSTIN (Optional)
            </label>
            <div className="relative">
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="e.g. 27AABCV1298L1ZT"
                className="w-full px-4 py-3 rounded-xl bg-[#05060A] border border-[#C5A059]/25 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] text-white text-sm transition placeholder-[#555] font-mono-code min-h-[48px]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#C5A059]/50">
                <FileCheck2 className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Terminal Persistence */}
          <div className="pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-[#8C887B]">
              <input
                type="checkbox"
                checked={rememberTerminal}
                onChange={(e) => setRememberTerminal(e.target.checked)}
                className="w-4 h-4 rounded border-[#C5A059]/40 bg-[#05060A] text-[#C5A059] focus:ring-[#C5A059]"
              />
              <span>Keep Atelier Terminal Session Authorized</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#E2C479] to-[#A38038] hover:brightness-110 active:scale-[0.99] text-black font-luxury font-bold text-sm tracking-[0.12em] uppercase transition shadow-[0_4px_25px_rgba(197,160,89,0.3)] flex items-center justify-center gap-2 min-h-[50px] cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2 text-black">
                <Clock className="w-4 h-4 animate-spin" />
                Authenticating Atelier Terminal...
              </span>
            ) : (
              <>
                <KeyRound className="w-4 h-4 text-black" />
                <span>Open Merchant Atelier Dashboard</span>
              </>
            )}
          </button>
        </form>

        {/* Atelier Operational Badges */}
        <div className="mt-8 pt-6 border-t border-[#C5A059]/20 grid grid-cols-3 gap-3 text-center">
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#C5A059]/10">
            <Video className="w-4 h-4 text-[#C5A059] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">Tamper Video</div>
            <div className="text-[9px] text-[#7A7463]">Pre-Dispatch Proof</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#C5A059]/10">
            <Lock className="w-4 h-4 text-[#C5A059] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">Escrow Release</div>
            <div className="text-[9px] text-[#7A7463]">Dual-Signature Vault</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#C5A059]/10">
            <Building2 className="w-4 h-4 text-[#C5A059] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">Guild Certified</div>
            <div className="text-[9px] text-[#7A7463]">Global Network</div>
          </div>
        </div>

        {/* Alternate Portals Switcher */}
        <div className="mt-6 pt-5 border-t border-[#C5A059]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A69B82]">
          <div>
            Need a different portal?
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSwitchPortal('buyer')}
              className="text-[#E2C479] hover:text-white underline underline-offset-4 decoration-[#C5A059]/40 transition font-medium cursor-pointer"
            >
              ← Collector Login
            </button>
            <span className="text-[#555]">•</span>
            <button
              onClick={() => onSwitchPortal('authority')}
              className="text-[#E2C479] hover:text-white underline underline-offset-4 decoration-[#C5A059]/40 transition font-medium cursor-pointer"
            >
              Authority Login →
            </button>
          </div>
        </div>

        {/* Continue as Guest */}
        <div className="mt-4 text-center">
          <button
            onClick={onContinueGuest}
            className="text-[11px] text-[#7A7463] hover:text-[#C5A059] transition tracking-wider uppercase font-mono-code cursor-pointer"
          >
            ← Browse Salon Showcase as Guest
          </button>
        </div>
      </div>
    </div>
  );
};
