import React, { useState } from 'react';
import {
  ShieldCheck,
  Store,
  Crown,
  Sparkles,
  ArrowRight,
  Lock,
  Eye,
  CheckCircle2,
  Watch,
  Award,
  ChevronRight,
  Shield,
  Layers,
  Scale,
  Camera,
  FileCheck2,
  Compass,
  Cloud,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { googleSignIn } from '../../services/googleAuthService';

interface LoginSelectionScreenProps {
  onSelectRole: (role: 'admin' | 'seller' | 'customer') => void;
}

export const LoginSelectionScreen: React.FC<LoginSelectionScreenProps> = ({ onSelectRole }) => {
  const { login, setCurrentRole } = useApp();
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  const handleGuestEnter = () => {
    login('customer', 'customer@truemotionqc.demo');
    setCurrentRole('customer');
  };

  const handleSellerEnter = () => {
    login('seller', 'seller@truemotionqc.demo');
    setCurrentRole('seller');
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleSigningIn(true);
    setGoogleAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        login('customer', res.user.email || 'google.user@truemotionqc.vault');
        setCurrentRole('customer');
      }
    } catch (err: any) {
      console.error('Google Sign-in error:', err);
      setGoogleAuthError(err?.message || 'Google Drive authentication could not be completed.');
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center py-6 sm:py-10 px-3 sm:px-6 animate-in fade-in duration-300">
      {/* Top Insignia & Brand Hero with Mechanical Horology Movement */}
      <div className="text-center mb-8 sm:mb-10 max-w-2xl flex flex-col items-center">
        {/* Synthetic Demo Data Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#071F16] border border-[#0F5C3E]/60 text-[#8FA89B] text-[11px] uppercase font-mono-code tracking-[0.22em] mb-4 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>SYNTHETIC DEMO DATA • TRUE MOTION QC PROTOTYPE</span>
        </div>

        {/* Subtle Mechanical Watch Movement Animation */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 mb-4 flex items-center justify-center">
          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-[#0F5C3E]/20 rounded-full blur-xl pointer-events-none" />

          {/* Outer Tourbillon / Movement Cage */}
          <svg
            className="w-full h-full text-[#D4AF37] animate-[spin_18s_linear_infinite]"
            viewBox="0 0 100 100"
            fill="none"
          >
            {/* Outer Fluted Bezel Ring */}
            <circle cx="50" cy="50" r="46" stroke="#0F5C3E" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="42" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.4" />

            {/* Escapement Wheel Spoke Structure */}
            <line x1="50" y1="8" x2="50" y2="92" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.5" />
            <line x1="8" y1="50" x2="92" y2="50" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.5" />
            <line x1="20" y1="20" x2="80" y2="80" stroke="#D4AF37" strokeWidth="0.75" strokeOpacity="0.3" />
            <line x1="80" y1="20" x2="20" y2="80" stroke="#D4AF37" strokeWidth="0.75" strokeOpacity="0.3" />

            {/* Perimeter Calibrated Screws / Weights */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <circle
                key={deg}
                cx={50 + 38 * Math.cos((deg * Math.PI) / 180)}
                cy={50 + 38 * Math.sin((deg * Math.PI) / 180)}
                r="1.5"
                fill="#D4AF37"
              />
            ))}
          </svg>

          {/* Inner Counter-Rotating Balance Wheel Hairspring */}
          <svg
            className="absolute w-16 h-16 text-[#34D399] animate-[spin_4s_ease-in-out_infinite_alternate]"
            viewBox="0 0 60 60"
            fill="none"
          >
            {/* Balance Rim */}
            <circle cx="30" cy="30" r="26" stroke="#0F5C3E" strokeWidth="1.5" />
            <circle cx="30" cy="30" r="18" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2 4" />
            {/* Center Ruby Jewel Pivot */}
            <circle cx="30" cy="30" r="4.5" fill="#DC2626" stroke="#D4AF37" strokeWidth="1" />
            <circle cx="30" cy="30" r="2" fill="#FCA5A5" />
          </svg>

          {/* Center Brand Shield Badge */}
          <div className="absolute w-10 h-10 rounded-xl bg-gradient-to-br from-[#071F16] to-[#0B1630] border border-[#D4AF37]/50 flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
          </div>
        </div>

        {/* Master Brand Heading & Official Tagline */}
        <h1 className="text-3xl sm:text-5xl font-serif text-[#FBFBF7] tracking-[0.08em] uppercase leading-tight font-bold">
          TRUE MOTION QC
        </h1>

        <p className="text-lg sm:text-xl text-[#D4AF37] font-serif italic tracking-wide mt-2">
          “Know the Watch. Trust the Journey.”
        </p>

        {/* Core Promise & Supporting Message */}
        <div className="mt-4 p-4 rounded-2xl bg-[#071F16]/70 border border-[#0F5C3E]/50 text-center max-w-lg space-y-1.5 shadow-lg">
          <p className="text-xs sm:text-sm text-[#FBFBF7] font-medium tracking-wide">
            “The watch you verify should be the watch you receive.”
          </p>
          <p className="text-[11px] text-[#8FA89B] leading-relaxed font-light">
            We don’t just verify the watch. We protect its identity throughout the journey.
          </p>
        </div>

        {/* Primary & Secondary Hero CTAs (Section 5) */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleGuestEnter}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#0F5C3E] via-[#10B981] to-[#0F5C3E] hover:brightness-110 text-white font-bold text-xs uppercase tracking-[0.16em] shadow-[0_4px_20px_rgba(16,185,129,0.3)] transition cursor-pointer flex items-center gap-2 min-h-[44px]"
          >
            <Eye className="w-4 h-4 text-[#D4AF37]" />
            <span>Explore Verified Watches</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleSellerEnter}
            className="px-6 py-3 rounded-xl bg-[#0B1630] hover:bg-[#111E40] text-[#D4AF37] border border-[#D4AF37]/40 font-bold text-xs uppercase tracking-[0.16em] transition cursor-pointer flex items-center gap-2 min-h-[44px]"
          >
            <Store className="w-4 h-4 text-[#D4AF37]" />
            <span>Sell / Verify a Watch</span>
          </button>
        </div>

        {/* 8 Core Architecture Pillars */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-mono-code text-[#8FA89B]">
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">Seller-Owned Inventory</span>
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">Guided Camera Scanner</span>
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">AI Vision Screening</span>
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">Admin Review & Decision</span>
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">Digital Watch Passport</span>
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">Tamper-Evident Proof</span>
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">Seller Packing Evidence</span>
          <span className="px-2.5 py-1 rounded-md bg-[#071F16] border border-[#0F5C3E]/40">Forensic Physical Inspection on Return</span>
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#0F5C3E]"></span>
          <span className="text-xs font-mono-code uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
            SELECT ROLE TO LOG IN
          </span>
          <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#0F5C3E]"></span>
        </div>
      </div>

      {/* 3 Dedicated Role Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 w-full mb-8">
        {/* CARD 1: CUSTOMER */}
        <div
          onClick={() => onSelectRole('customer')}
          className="group relative bg-gradient-to-b from-[#0B1630] to-[#070D1A] hover:to-[#0A1428] border border-[#1E2E4A] hover:border-[#D4AF37]/60 rounded-2xl p-6 sm:p-7 transition-all duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_15px_45px_rgba(212,175,55,0.15)] cursor-pointer flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-[#0F5C3E]/15 rounded-full blur-[60px] pointer-events-none -z-0 group-hover:bg-[#0F5C3E]/25 transition-colors" />

          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#060B14] border border-[#1E2E4A] flex items-center justify-center text-[#D4AF37] group-hover:scale-105 transition-transform shadow-inner">
                <Crown className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono-code font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#060B14] text-[#D4AF37] border border-[#D4AF37]/30">
                Buyer Portal
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#FBFBF7] tracking-wide group-hover:text-[#D4AF37] transition-colors">
              CUSTOMER
            </h3>
            <p className="text-xs text-[#8FA89B] font-medium mt-1 uppercase tracking-wider font-mono-code">
              Verify Before You Buy
            </p>

            <p className="text-xs text-[#8FA89B] mt-3 leading-relaxed font-light">
              Explore verified timepieces, review pre-purchase evidence dossiers, verify Digital Watch Passports, purchase with simulated escrow protection, and inspect pre-dispatch packing proof.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#060B14] border border-[#1E2E4A] text-[#8FA89B] font-mono-code">
                Watch Passport
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#060B14] border border-[#1E2E4A] text-[#8FA89B] font-mono-code">
                Proof Record
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#060B14] border border-[#1E2E4A] text-[#8FA89B] font-mono-code">
                Simulated Escrow
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1E2E4A] flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
              CUSTOMER LOGIN
            </span>
            <div className="w-8 h-8 rounded-full bg-[#060B14] border border-[#1E2E4A] flex items-center justify-center text-[#D4AF37] group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 2: SELLER */}
        <div
          onClick={() => onSelectRole('seller')}
          className="group relative bg-gradient-to-b from-[#071F16] to-[#04120D] hover:to-[#071911] border border-[#0F5C3E]/40 hover:border-[#10B981]/60 rounded-2xl p-6 sm:p-7 transition-all duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_15px_45px_rgba(16,185,129,0.2)] cursor-pointer flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-[#10B981]/15 rounded-full blur-[60px] pointer-events-none -z-0 group-hover:bg-[#10B981]/25 transition-colors" />

          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#030A07] border border-[#0F5C3E]/40 flex items-center justify-center text-[#10B981] group-hover:scale-105 transition-transform shadow-inner">
                <Store className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono-code font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#030A07] text-[#10B981] border border-[#10B981]/30">
                Merchant Atelier
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#FBFBF7] tracking-wide group-hover:text-[#10B981] transition-colors">
              SELLER
            </h3>
            <p className="text-xs text-[#8FA89B] font-medium mt-1 uppercase tracking-wider font-mono-code">
              Listings & Evidence Scanner
            </p>

            <p className="text-xs text-[#8FA89B] mt-3 leading-relaxed font-light">
              Create listings, operate the TrueMotion Evidence Scanner across 5 angles with AI alignment guidance, receive AI pre-screening reports, and submit packing evidence before courier dispatch.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#030A07] border border-[#0F5C3E]/40 text-[#8FA89B] font-mono-code">
                Evidence Scanner
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#030A07] border border-[#0F5C3E]/40 text-[#8FA89B] font-mono-code">
                AI Vision Screening
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#030A07] border border-[#0F5C3E]/40 text-[#8FA89B] font-mono-code">
                Packing Evidence
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#0F5C3E]/40 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10B981]">
              SELLER LOGIN
            </span>
            <div className="w-8 h-8 rounded-full bg-[#030A07] border border-[#0F5C3E]/40 flex items-center justify-center text-[#10B981] group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 3: ADMIN / QC */}
        <div
          onClick={() => onSelectRole('admin')}
          className="group relative bg-gradient-to-b from-[#111614] to-[#0A0D0C] hover:to-[#0E1210] border border-[#222E28] hover:border-[#D4AF37]/60 rounded-2xl p-6 sm:p-7 transition-all duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.6)] hover:shadow-[0_15px_45px_rgba(212,175,55,0.15)] cursor-pointer flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-[#D4AF37]/10 rounded-full blur-[60px] pointer-events-none -z-0 group-hover:bg-[#D4AF37]/20 transition-colors" />

          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#060807] border border-[#222E28] flex items-center justify-center text-[#D4AF37] group-hover:scale-105 transition-transform shadow-inner">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono-code font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#060807] text-[#D4AF37] border border-[#D4AF37]/30">
                QC Authority
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#FBFBF7] tracking-wide group-hover:text-[#D4AF37] transition-colors">
              ADMIN / QC
            </h3>
            <p className="text-xs text-[#8FA89B] font-medium mt-1 uppercase tracking-wider font-mono-code">
              QC Verification Center & Disputes
            </p>

            <p className="text-xs text-[#8FA89B] mt-3 leading-relaxed font-light">
              Review seller-submitted evidence dossiers and AI screening results. Approve, request additional evidence, or reject. Conduct forensic side-by-side physical inspection during returns and disputes.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#060807] border border-[#222E28] text-[#8FA89B] font-mono-code">
                Evidence Review
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#060807] border border-[#222E28] text-[#8FA89B] font-mono-code">
                Passport Issuance
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#060807] border border-[#222E28] text-[#8FA89B] font-mono-code">
                Return Arbitration
              </span>
            </div>

            {/* Note about admin registration */}
            <div className="mt-3 p-2 rounded-lg bg-[#060807] border border-amber-500/20 text-[10px] text-amber-300 font-mono-code flex items-center gap-1.5">
              <Lock className="w-3 h-3 shrink-0 text-amber-400" />
              <span>Restricted: Admin has no public registration.</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#222E28] flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
              ADMIN LOGIN
            </span>
            <div className="w-8 h-8 rounded-full bg-[#060807] border border-[#222E28] flex items-center justify-center text-[#D4AF37] group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Google Workspace & Drive Authentication Option */}
      <div className="w-full bg-[#0A0D15] border border-[#D4AF37]/35 rounded-2xl p-5 mb-5 text-center max-w-2xl shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#D4AF37]" />
              <h4 className="text-sm font-bold text-white font-serif">Google Drive Workspace Integration</h4>
            </div>
            <p className="text-xs text-[#8FA89B] mt-1 max-w-sm">
              Sign in with your Google account to automatically connect your personal Google Drive for watch passport backups and chronometric certificates.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleSigningIn}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-5 py-2.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-semibold text-xs shadow-md transition transform active:scale-95 cursor-pointer disabled:opacity-60 shrink-0"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            <span>{isGoogleSigningIn ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>
        </div>
        {googleAuthError && (
          <p className="text-xs text-red-400 mt-2 font-mono-code text-left">{googleAuthError}</p>
        )}
      </div>

      {/* Guest Explore & Demo Account Credentials Banner */}
      <div className="w-full bg-[#071F16]/50 border border-[#0F5C3E]/50 rounded-2xl p-5 mb-6 text-center max-w-2xl shadow-xl">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-xs font-mono-code uppercase tracking-[0.18em] text-[#D4AF37] font-semibold flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
            ONE-CLICK DEMO CREDENTIALS
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          <div
            onClick={() => onSelectRole('customer')}
            className="p-3 bg-[#0B1630] rounded-xl border border-[#1E2E4A] hover:border-[#D4AF37]/50 cursor-pointer transition"
          >
            <span className="text-[10px] font-mono-code uppercase text-[#D4AF37] block font-bold">CUSTOMER</span>
            <span className="text-xs font-mono-code text-[#FBFBF7] block truncate">customer@truemotionqc.demo</span>
            <span className="text-[11px] font-mono-code text-[#8FA89B] block">Customer@123</span>
          </div>
          <div
            onClick={() => onSelectRole('seller')}
            className="p-3 bg-[#071F16] rounded-xl border border-[#0F5C3E]/50 hover:border-[#10B981]/50 cursor-pointer transition"
          >
            <span className="text-[10px] font-mono-code uppercase text-[#10B981] block font-bold">SELLER</span>
            <span className="text-xs font-mono-code text-[#FBFBF7] block truncate">seller@truemotionqc.demo</span>
            <span className="text-[11px] font-mono-code text-[#8FA89B] block">Seller@123</span>
          </div>
          <div
            onClick={() => onSelectRole('admin')}
            className="p-3 bg-[#111614] rounded-xl border border-[#222E28] hover:border-[#D4AF37]/50 cursor-pointer transition"
          >
            <span className="text-[10px] font-mono-code uppercase text-[#D4AF37] block font-bold">ADMIN</span>
            <span className="text-xs font-mono-code text-[#FBFBF7] block truncate">admin@truemotionqc.demo</span>
            <span className="text-[11px] font-mono-code text-[#8FA89B] block">Admin@123</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#0F5C3E]/30 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleGuestEnter}
            className="inline-flex items-center gap-2 text-xs text-[#8FA89B] hover:text-[#FBFBF7] transition cursor-pointer min-h-[44px]"
          >
            <span>Explore Marketplace as Guest Customer</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
          </button>
          <span className="text-[10px] font-mono-code text-[#8FA89B]">
            TrueMotion QC Prototype v3.0
          </span>
        </div>
      </div>
    </div>
  );
};
