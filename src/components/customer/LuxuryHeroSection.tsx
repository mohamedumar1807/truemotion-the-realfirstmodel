import React, { useState } from 'react';
import {
  Crown,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Award,
  Layers,
  Lock,
  ChevronDown,
  Clock,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { MechanicalGoldWatchHero } from './MechanicalGoldWatchHero';
import { useApp } from '../../context/AppContext';

interface LuxuryHeroSectionProps {
  onExploreCollection: () => void;
  onOpenVault: () => void;
}

export const LuxuryHeroSection: React.FC<LuxuryHeroSectionProps> = ({
  onExploreCollection,
  onOpenVault,
}) => {
  const { setSelectedWatchIdForProfile, setPublicVerifyWatchId, watches } = useApp();
  const [lightingMode, setLightingMode] = useState<'obsidian' | 'midnight' | 'emerald'>('obsidian');

  // Featured flagship watch for detailed modal inspection
  const flagshipWatch = watches.find((w) => w.tmqcWatchId === 'TMQC-W-2026-00184') || watches[0];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/25 shadow-[0_25px_70px_rgba(0,0,0,0.9)] transition-colors duration-700">
      {/* Background: Mix of Deep Obsidian Black & Dark Charcoal with Palette Tonal Variations */}
      <div
        className={`absolute inset-0 transition-all duration-1000 ${
          lightingMode === 'obsidian'
            ? 'bg-gradient-to-b from-[#050609] via-[#090B12] to-[#040507]'
            : lightingMode === 'midnight'
            ? 'bg-gradient-to-b from-[#060914] via-[#0B1021] to-[#05070E]'
            : 'bg-gradient-to-b from-[#040D09] via-[#071711] to-[#030806]'
        }`}
      />

      {/* Haute Guilloché Micro-Dot Lattice Pattern */}
      <div className="absolute inset-0 opacity-[0.035] guilloche-pattern pointer-events-none" />

      {/* Dramatic Studio Overhead Spotlights */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-radial from-[#D4AF37]/15 via-[#C5A059]/5 to-transparent blur-[120px] pointer-events-none" />

      {/* Side Vignettes for Cinematic Studio Framing */}
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#040507] to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#040507] to-transparent pointer-events-none" />

      <div className="relative z-10 px-6 sm:px-10 lg:px-16 pt-12 pb-16 flex flex-col items-center text-center">
        {/* Top Atmospheric Badge & Studio Lighting Mode Switcher */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 border-b border-[#D4AF37]/15 mb-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#251D0F] to-[#0D0E15] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shadow-sm">
              <Crown className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="text-[10px] uppercase tracking-[0.25em] font-mono-code font-semibold text-[#D4AF37] block">
                HAUTE HORLOGERIE ATELIER
              </span>
              <span className="text-xs text-[#A69B82] font-serif italic">
                Geneva Vault Registry • Verification & Cryptographic Custody
              </span>
            </div>
          </div>

          {/* Studio Atmosphere Lighting Palette Selector */}
          <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#0A0B10]/90 border border-[#D4AF37]/25 text-[11px] backdrop-blur-md">
            <span className="text-[10px] text-[#8C887B] uppercase font-mono-code px-2.5">
              Studio Lighting:
            </span>
            <button
              onClick={() => setLightingMode('obsidian')}
              className={`px-3 py-1 rounded-full font-mono-code transition cursor-pointer ${
                lightingMode === 'obsidian'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold shadow-sm'
                  : 'text-[#8C887B] hover:text-[#E8D28A]'
              }`}
            >
              Obsidian Noir
            </button>
            <button
              onClick={() => setLightingMode('midnight')}
              className={`px-3 py-1 rounded-full font-mono-code transition cursor-pointer ${
                lightingMode === 'midnight'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold shadow-sm'
                  : 'text-[#8C887B] hover:text-[#E8D28A]'
              }`}
            >
              Midnight Navy
            </button>
            <button
              onClick={() => setLightingMode('emerald')}
              className={`px-3 py-1 rounded-full font-mono-code transition cursor-pointer ${
                lightingMode === 'emerald'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold shadow-sm'
                  : 'text-[#8C887B] hover:text-[#E8D28A]'
              }`}
            >
              Imperial Emerald
            </button>
          </div>
        </div>

        {/* Minimalist Regal Hero Typography */}
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#18150D]/80 border border-[#D4AF37]/35 text-[#D4AF37] text-[10px] tracking-[0.28em] uppercase font-mono-code font-semibold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#E6CA65]" />
            <span>The Sovereign Art of Horological Purity</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-luxury text-[#FAF7EE] tracking-[0.06em] leading-tight sm:leading-none">
            The Architecture of <br />
            <span className="text-gold-gradient font-bold">Infinite Precision</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#A69B82] leading-relaxed font-light tracking-wide pt-1">
            Where centuries of hand-finished mechanical mastery converge with dual-party escrow,
            7-stage forensic optical verification, and cryptographically sealed digital passports.
          </p>
        </div>

        {/* CENTERPIECE: HYPER-REALISTIC LUXURY MECHANICAL GOLD WATCH WITH MOVING GEARS */}
        <div className="my-6 sm:my-8 w-full max-w-2xl relative">
          <MechanicalGoldWatchHero
            lightingMode={lightingMode}
            onInspectWatch={() => {
              if (flagshipWatch) {
                setSelectedWatchIdForProfile(flagshipWatch.watchId);
              }
            }}
          />
        </div>

        {/* Minimalist Call-to-Action Controls & Direct Salon Access */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-2 mb-12 w-full max-w-md">
          <button
            onClick={onExploreCollection}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#C5A059] hover:brightness-110 text-black font-bold text-xs tracking-[0.2em] uppercase transition duration-300 shadow-[0_4px_25px_rgba(212,175,55,0.35)] flex items-center justify-center gap-2 cursor-pointer group"
          >
            <span>Explore Verified Salon</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => setPublicVerifyWatchId('TMQC-W-2026-00184')}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#0F111A]/90 hover:bg-[#181C2E] border border-[#D4AF37]/40 hover:border-[#D4AF37]/80 text-[#FAF7EE] font-semibold text-xs tracking-[0.16em] uppercase transition duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>Verify Passport #00184</span>
          </button>
        </div>

        {/* Minimalist Luxury Pillars with Generous Whitespace */}
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-[#D4AF37]/20 text-left">
          {/* Pillar 01 */}
          <div className="p-6 rounded-2xl bg-royal-card border border-[#D4AF37]/20 space-y-3 transition duration-300 hover:border-[#D4AF37]/45">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code text-[#D4AF37] font-bold tracking-widest">
                01 / FORENSIC OPTICAL INTAKE
              </span>
              <Layers className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <h3 className="text-base font-luxury text-[#FAF7EE] tracking-wide">
              7-Stage Microscopic AI Scan
            </h3>
            <p className="text-xs text-[#A69B82] leading-relaxed font-light">
              Dial typography, movement escapement geometry, laser rehaut serials, and casing bevels
              are verified against factory hallmarks prior to vault listing.
            </p>
          </div>

          {/* Pillar 02 */}
          <div className="p-6 rounded-2xl bg-royal-card border border-[#D4AF37]/20 space-y-3 transition duration-300 hover:border-[#D4AF37]/45">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code text-[#D4AF37] font-bold tracking-widest">
                02 / ARMORED TRANSIT & ESCORT
              </span>
              <Lock className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <h3 className="text-base font-luxury text-[#FAF7EE] tracking-wide">
              Dual-Party Security Handshake
            </h3>
            <p className="text-xs text-[#A69B82] leading-relaxed font-light">
              Escorted exclusively by armed couriers with level 5 ballistic protection. Funds remain
              held in escrow until physical dual-PIN delivery verification.
            </p>
          </div>

          {/* Pillar 03 */}
          <div className="p-6 rounded-2xl bg-royal-card border border-[#D4AF37]/20 space-y-3 transition duration-300 hover:border-[#D4AF37]/45">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code text-[#D4AF37] font-bold tracking-widest">
                03 / CRYPTOGRAPHIC PASSPORT
              </span>
              <Award className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <h3 className="text-base font-luxury text-[#FAF7EE] tracking-wide">
              Immutable Chain of Custody
            </h3>
            <p className="text-xs text-[#A69B82] leading-relaxed font-light">
              Each sovereign timepiece is paired with a permanent digital passport anchoring intake
              photographs, timegrapher metrics, and tamper seal serials.
            </p>
          </div>
        </div>

        {/* Bottom Micro Scroll Cue */}
        <div
          onClick={onExploreCollection}
          className="mt-12 inline-flex items-center gap-2 text-[10px] text-[#A69B82] hover:text-[#FAF7EE] font-mono-code uppercase tracking-[0.25em] cursor-pointer transition"
        >
          <span>Descend to Curated Salon</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37] animate-bounce" />
        </div>
      </div>
    </section>
  );
};
