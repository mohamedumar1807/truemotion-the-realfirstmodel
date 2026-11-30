import React, { useState } from 'react';
import {
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  Lock,
  ArrowRight,
  Cpu,
  Clock,
  CheckCircle2,
  Binary,
  Scale,
  Crown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AuthorityLoginPageProps {
  onSwitchPortal: (portal: 'buyer' | 'merchant') => void;
  onContinueGuest: () => void;
}

export const AuthorityLoginPage: React.FC<AuthorityLoginPageProps> = ({
  onSwitchPortal,
  onContinueGuest,
}) => {
  const { login } = useApp();
  const [email, setEmail] = useState('julian.sterling@truemotionqc.internal');
  const [password, setPassword] = useState('••••••••••••••••');
  const [otpToken, setOtpToken] = useState('849-204');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      login('admin', email);
      setIsSubmitting(false);
    }, 600);
  };

  const handleQuickDemoLogin = () => {
    setIsSubmitting(true);
    setEmail('julian.sterling@truemotionqc.internal');
    setTimeout(() => {
      login('admin', 'julian.sterling@truemotionqc.internal');
      setIsSubmitting(false);
    }, 400);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Royal Authority Card Framing */}
      <div className="bg-[#060907]/95 border border-[#34D399]/35 rounded-3xl p-6 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.9)] backdrop-blur-xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#10B981]/15 rounded-full blur-[100px] pointer-events-none -z-0" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none -z-0" />

        {/* Portal Header Badge */}
        <div className="flex flex-col items-center text-center relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F261B] via-[#081710] to-[#040D09] border border-[#34D399]/60 flex items-center justify-center shadow-[0_4px_20px_rgba(52,211,153,0.25)] mb-4">
            <ShieldCheck className="w-7 h-7 text-[#34D399]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B1E15] border border-[#34D399]/40 text-[#34D399] text-[10px] uppercase font-mono-code tracking-[0.2em] mb-2 font-semibold">
            <Cpu className="w-3 h-3 text-[#34D399]" />
            Geneva Laboratory Clearance Level 5
          </div>

          <h2 className="text-2xl sm:text-3xl font-luxury text-white tracking-wide">
            QC Authority Horologist Vault
          </h2>
          <p className="text-xs sm:text-sm text-[#A69B82] mt-2 max-w-md font-light leading-relaxed">
            Restricted console for Lead Horologists, forensic microscopists, and dispute arbitrators verifying timepieces, minting passports, and sealing custodial ledgers.
          </p>
        </div>

        {/* 1-Click Fast Login Banner */}
        <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-r from-[#0C1D15]/90 via-[#07130E] to-[#0C1D15]/90 border border-[#34D399]/40 relative z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#34D399]/20 border border-[#34D399]/40 flex items-center justify-center text-[#34D399]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-white tracking-wide flex items-center gap-1.5">
                  <span>Julian Sterling</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#34D399]/20 text-[#34D399] font-mono-code">Master</span>
                </div>
                <div className="text-[10px] text-[#A69B82] font-mono-code">
                  Lead Horologist & Forensic Cryptographer
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickDemoLogin}
              disabled={isSubmitting}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#34D399] to-[#10B981] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider transition shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[40px]"
            >
              <span>1-Click Sign-In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Separator */}
        <div className="relative my-6 z-10 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#34D399]/25" />
          </div>
          <span className="relative px-3 bg-[#060907] text-[10px] uppercase font-mono-code tracking-[0.18em] text-[#34D399]/70">
            Laboratory Clearance Credentials
          </span>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {/* Horologist Identifier */}
          <div>
            <label className="block text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#34D399] mb-1.5 font-semibold">
              Authorized Horologist ID / Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="horologist@truemotionqc.internal"
                className="w-full px-4 py-3 rounded-xl bg-[#040806] border border-[#34D399]/30 focus:border-[#34D399] focus:ring-1 focus:ring-[#34D399] text-white text-sm transition placeholder-[#555] font-light min-h-[48px]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#34D399]/60">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Master Cryptographic Passcode */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#34D399] font-semibold">
                Authority Cryptographic Passcode
              </label>
              <span className="text-[10px] text-[#A69B82] font-mono-code">
                SHA-256 HSM Enforced
              </span>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter master authority key"
                className="w-full px-4 py-3 rounded-xl bg-[#040806] border border-[#34D399]/30 focus:border-[#34D399] focus:ring-1 focus:ring-[#34D399] text-white text-sm transition placeholder-[#555] font-mono-code min-h-[48px]"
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

          {/* Geneva Physical 2FA OTP Token */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-mono-code uppercase tracking-[0.18em] text-[#34D399] font-semibold flex items-center gap-1.5">
                <Binary className="w-3.5 h-3.5 text-[#34D399]" />
                Geneva Physical 2FA OTP Token
              </label>
              <span className="text-[10px] text-[#34D399] font-mono-code animate-pulse">
                • Synchronized
              </span>
            </div>
            <input
              type="text"
              required
              value={otpToken}
              onChange={(e) => setOtpToken(e.target.value)}
              placeholder="e.g. 849-204"
              className="w-full px-4 py-3 rounded-xl bg-[#040806] border border-[#34D399]/30 focus:border-[#34D399] focus:ring-1 focus:ring-[#34D399] text-[#34D399] text-sm transition font-mono-code tracking-[0.2em] font-bold min-h-[48px]"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#34D399] via-[#6EE7B7] to-[#10B981] hover:brightness-110 active:scale-[0.99] text-black font-luxury font-bold text-sm tracking-[0.12em] uppercase transition shadow-[0_4px_25px_rgba(52,211,153,0.3)] flex items-center justify-center gap-2 min-h-[50px] cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2 text-black">
                <Clock className="w-4 h-4 animate-spin" />
                Validating Geneva Keycard Clearance...
              </span>
            ) : (
              <>
                <KeyRound className="w-4 h-4 text-black" />
                <span>Authorize Authority Console</span>
              </>
            )}
          </button>
        </form>

        {/* Authority Operational Badges */}
        <div className="mt-8 pt-6 border-t border-[#34D399]/20 grid grid-cols-3 gap-3 text-center">
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#34D399]/15">
            <Cpu className="w-4 h-4 text-[#34D399] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">7-Stage Optical AI</div>
            <div className="text-[9px] text-[#7A7463]">Consistency Engine</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#34D399]/15">
            <Scale className="w-4 h-4 text-[#34D399] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">Dispute Arbitrator</div>
            <div className="text-[9px] text-[#7A7463]">Return Forensic QC</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.02] border border-[#34D399]/15">
            <Lock className="w-4 h-4 text-[#34D399] mx-auto mb-1" />
            <div className="text-[10px] font-semibold text-white">Escrow Finalizer</div>
            <div className="text-[9px] text-[#7A7463]">Dual Release Seal</div>
          </div>
        </div>

        {/* Alternate Portals Switcher */}
        <div className="mt-6 pt-5 border-t border-[#34D399]/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A69B82]">
          <div>
            Need a different portal?
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSwitchPortal('buyer')}
              className="text-[#34D399] hover:text-white underline underline-offset-4 decoration-[#34D399]/40 transition font-medium cursor-pointer"
            >
              ← Collector Login
            </button>
            <span className="text-[#555]">•</span>
            <button
              onClick={() => onSwitchPortal('merchant')}
              className="text-[#34D399] hover:text-white underline underline-offset-4 decoration-[#34D399]/40 transition font-medium cursor-pointer"
            >
              Merchant Login →
            </button>
          </div>
        </div>

        {/* Continue as Guest */}
        <div className="mt-4 text-center">
          <button
            onClick={onContinueGuest}
            className="text-[11px] text-[#7A7463] hover:text-[#34D399] transition tracking-wider uppercase font-mono-code cursor-pointer"
          >
            ← Browse Salon Showcase as Guest
          </button>
        </div>
      </div>
    </div>
  );
};
