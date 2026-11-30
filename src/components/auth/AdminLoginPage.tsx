import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Cpu,
  KeyRound,
  CheckCircle2,
  Sparkles,
  Crown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AdminLoginPageProps {
  onBack: () => void;
  onSwitchPortal?: (portal: 'customer' | 'seller' | 'selection') => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onBack, onSwitchPortal }) => {
  const { login } = useApp();
  const [email, setEmail] = useState('admin@truemotionqc.demo');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your admin email and password.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    setTimeout(() => {
      login('admin', email);
      setIsSubmitting(false);
    }, 350);
  };

  const handleQuickFill = () => {
    setEmail('admin@truemotionqc.demo');
    setPassword('Admin@123');
    setError(null);
  };

  return (
    <div className="w-full max-w-xl mx-auto py-6 sm:py-10 px-3 sm:px-6 animate-in fade-in duration-300">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs text-[#A69B82] hover:text-[#34D399] transition mb-6 font-mono-code uppercase tracking-wider cursor-pointer min-h-[44px]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>← Back to Account Selection</span>
      </button>

      {/* Main Admin Card */}
      <div className="bg-[#051710]/95 border border-[#10B981]/40 rounded-3xl p-6 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.9)] backdrop-blur-xl relative overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#10B981]/15 rounded-full blur-[100px] pointer-events-none -z-0" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none -z-0" />

        {/* Header Badge */}
        <div className="flex flex-col items-center text-center relative z-10 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F3826] via-[#082218] to-[#04120C] border border-[#34D399]/60 flex items-center justify-center shadow-[0_4px_25px_rgba(52,211,153,0.3)] mb-4">
            <ShieldCheck className="w-7 h-7 text-[#34D399]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#08291C] border border-[#34D399]/40 text-[#34D399] text-[10px] uppercase font-mono-code tracking-[0.2em] mb-2 font-semibold">
            <Cpu className="w-3 h-3 text-[#34D399]" />
            Geneva Laboratory Clearance Level 5
          </div>

          <h1 className="text-2xl sm:text-3xl font-luxury font-bold text-white tracking-wide">
            TRUE MOTION QC — ADMIN
          </h1>
          <p className="text-xs sm:text-sm text-[#A69B82] mt-2 max-w-md font-light leading-relaxed">
            Restricted console for Lead Horologists, forensic microscopists, and dispute arbitrators. Admin must only see Admin features.
          </p>
        </div>

        {/* 1-Click Fast Demo Credentials Banner */}
        <div className="mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-[#072418]/90 via-[#051810] to-[#072418]/90 border border-[#10B981]/40 relative z-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#10B981]/20 border border-[#34D399]/40 flex items-center justify-center text-[#34D399]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-white tracking-wide flex items-center gap-1.5">
                  <span>Julian Sterling</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#10B981]/20 text-[#34D399] font-mono-code font-bold">
                    Master Horologist
                  </span>
                </div>
                <div className="text-[10px] text-[#A69B82] font-mono-code">
                  Lead QC Specialist & Cryptographer
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickFill}
              className="px-2.5 py-1.5 rounded-lg bg-[#0F3826] hover:bg-[#144932] border border-[#34D399]/40 text-[#34D399] text-[11px] font-mono-code transition cursor-pointer shrink-0"
              title="Autofill Julian Sterling Demo Account"
            >
              Autofill
            </button>
          </div>
        </div>

        {/* Admin Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-[0.14em] font-mono-code text-[#C9A050] mb-2 font-semibold">
              Admin Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@truemotionqc.internal"
                className="w-full px-4 py-3 bg-[#04120C]/90 border border-[#10B981]/35 focus:border-[#34D399] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans"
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
                className="w-full px-4 py-3 bg-[#04120C]/90 border border-[#10B981]/35 focus:border-[#34D399] rounded-xl text-sm text-white placeholder-[#5A6E63] outline-none transition font-sans pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6E63] hover:text-white transition p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#059669] text-black font-bold text-sm tracking-[0.12em] uppercase font-luxury hover:brightness-110 active:scale-[0.99] transition shadow-[0_4px_25px_rgba(16,185,129,0.35)] cursor-pointer flex items-center justify-center gap-2 min-h-[48px] mt-6"
          >
            {isSubmitting ? (
              <span>Authenticating Geneva Vault...</span>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>ADMIN LOGIN</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Admin Exclusive Features Guarantee */}
        <div className="mt-8 pt-5 border-t border-[#10B981]/20">
          <div className="text-[10px] font-mono-code uppercase tracking-[0.18em] text-[#C9A050] mb-2 font-semibold">
            Admin Dedicated Features:
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-[#A69B82]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#34D399]" />
              Watch Verification Queue
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#34D399]" />
              6-Step & Video Inspections
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#34D399]" />
              Gemini AI Micro-Telemetry
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-[#34D399]" />
              Dispute & Escrow Arbitrator
            </span>
          </div>

          {/* Cross-Portal Switcher Footer */}
          <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8E8B80]">
            <span className="font-mono-code text-[11px]">Not an authority personnel?</span>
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
                onClick={() => onSwitchPortal ? onSwitchPortal('seller') : onBack()}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/35 text-[#E6CA65] font-mono-code text-[11px] transition cursor-pointer flex items-center gap-1"
              >
                <span>Seller Login Page</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
