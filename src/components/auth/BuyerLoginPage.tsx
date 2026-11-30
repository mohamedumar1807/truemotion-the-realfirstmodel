import React, { useState } from 'react';
import {
  Crown,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  ArrowRight,
  Sparkles,
  Award,
  CheckCircle2,
  Clock,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface BuyerLoginPageProps {
  onSwitchPortal: (portal: 'merchant' | 'authority') => void;
  onContinueGuest: () => void;
}

export const BuyerLoginPage: React.FC<BuyerLoginPageProps> = ({
  onSwitchPortal,
  onContinueGuest,
}) => {
  const { login } = useApp();
  const [email, setEmail] = useState('marcus.vance@collector.io');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [usePasskey, setUsePasskey] = useState(true);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      login('customer', email);
      setIsSubmitting(false);
    }, 600);
  };

  const handleQuickDemoLogin = () => {
    setIsSubmitting(true);
    setEmail('marcus.vance@collector.io');
    setTimeout(() => {
      login('customer', 'marcus.vance@collector.io');
      setIsSubmitting(false);
    }, 400);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Royal Card Framing */}
      <div className="bg-[#090B12]/95 border border-[#D4AF37]/30 rounded-3xl p-6 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.9)] backdrop-blur-xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none -z-0" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-[#1B2745]/30 rounded-full blur-[100px] pointer-events-none -z-0" />

        {/* Portal Header Badge */}
        <div className="flex flex-col items-center text-center relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1C1A14] via-[#0E1019] to-[#0A0C14] border border-[#D4AF37]/50 flex items-center justify-center shadow-[0_4px_20px_rgba(212,175,55,0.2)] mb-4">
            <Crown className="w-7 h-7 text-[#E6CA65]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141824] border border-[#D4AF37]/25 text-[#E6CA65] text-[10px] uppercase font-mono-code tracking-[0.2em] mb-2 font-semibold">
            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
            Private Collector Salon
          </div>

          <h2 className="text-2xl sm:text-3xl font-luxury text-white tracking-wide">
            Collector Vault Access
          </h2>
          <p className="text-xs sm:text-sm text-[#A69B82] mt-2 max-w-md font-light leading-relaxed">
            Enter your certified credentials to inspect verified horological acquisitions, manage private escrows, and access immutable passports.
          </p>
        </div>

        {/* 1-Click VIP Fast Login Banner */}
        <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-r from-[#141A29]/90 via-[#101524] to-[#141A29]/90 border border-[#D4AF37]/35 relative z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#E6CA65]">
                <UserCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-white tracking-wide">
                  VIP Demo Collector Profile
                </div>
                <div className="text-[10px] text-[#A69B82] font-mono-code">
                  Marcus Vance • Verified Buyer Tier
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={isSubmitting}
              className="px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E6CA65] text-black font-bold text-xs uppercase tracking-wider transition shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[40px]"
            >
              <span>1-Click Sign-In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Separator */}
        <div className="relative my-6 z-10 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#D4AF37]/20" />
          </div>
          <span className="relative px-3 bg-[#090B12] text-[10px] uppercase font-mono-code tracking-[0.18em] text-[#7A7463]">
            Or Enter Credentials
          </span>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {/* Email / Collector ID */}
          <div>
            <label className="block text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#C5A059] mb-1.5 font-semibold">
              Collector Email / Member ID
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@domain.com"
                className="w-full px-4 py-3 rounded-xl bg-[#06080E] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] text-white text-sm transition placeholder-[#555] font-light min-h-[48px]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37]/50">
                <Crown className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Vault Passcode */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#C5A059] font-semibold">
                Vault Passcode / PIN
              </label>
              <button
                type="button"
                className="text-[10px] text-[#A69B82] hover:text-[#E6CA65] transition tracking-wider"
              >
                Reset Vault Key?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter secret vault passcode"
                className="w-full px-4 py-3 rounded-xl bg-[#06080E] border border-[#D4AF37]/25 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] text-white text-sm transition placeholder-[#555] font-mono-code min-h-[48px]"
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

          {/* Hardware Passkey & Remember Options */}
          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-[#C5BBA4]">
              <input
                type="checkbox"
                checked={usePasskey}
                onChange={(e) => setUsePasskey(e.target.checked)}
                className="w-4 h-4 rounded border-[#D4AF37]/40 bg-[#06080E] text-[#D4AF37] focus:ring-[#D4AF37]"
              />
              <span className="flex items-center gap-1.5">
                <Fingerprint className="w-3.5 h-3.5 text-[#D4AF37]" />
                Use WebAuthn Hardware Key / Touch ID
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-[#8C887B]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#D4AF37]/40 bg-[#06080E] text-[#D4AF37] focus:ring-[#D4AF37]"
              />
              <span>Remember Collector Terminal for 30 days</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#ECD996] to-[#B89246] hover:brightness-110 active:scale-[0.99] text-black font-luxury font-bold text-sm tracking-[0.12em] uppercase transition shadow-[0_4px_25px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2 min-h-[50px] cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2 text-black">
                <Clock className="w-4 h-4 animate-spin" />
                Unlocking Vault...
              </span>
            ) : (
              <>
                <KeyRound className="w-4 h-4 text-black" />
                <span>Enter Private Collector Salon</span>
              </>
            )}
          </button>
        </form>

        {/* Security Assurance Badges */}
        <div className="mt-8 pt-6 border-t border-[#D4AF37]/20 grid grid-cols-3 gap-3 text-center">
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#D4AF37]/10">
            <Lock className="w-4 h-4 text-[#D4AF37] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">Dual Escrow</div>
            <div className="text-[9px] text-[#7A7463]">Funds Protected</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#D4AF37]/10">
            <Award className="w-4 h-4 text-[#D4AF37] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">Geneva Passports</div>
            <div className="text-[9px] text-[#7A7463]">Immutable Hash</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#D4AF37]/10">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">7-Stage QC</div>
            <div className="text-[9px] text-[#7A7463]">100% Certified</div>
          </div>
        </div>

        {/* Alternate Portals Switcher */}
        <div className="mt-6 pt-5 border-t border-[#D4AF37]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A69B82]">
          <div>
            Need a different portal?
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSwitchPortal('merchant')}
              className="text-[#E6CA65] hover:text-white underline underline-offset-4 decoration-[#D4AF37]/40 transition font-medium cursor-pointer"
            >
              Merchant Login →
            </button>
            <span className="text-[#555]">•</span>
            <button
              onClick={() => onSwitchPortal('authority')}
              className="text-[#E6CA65] hover:text-white underline underline-offset-4 decoration-[#D4AF37]/40 transition font-medium cursor-pointer"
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
