import React, { useState } from 'react';
import {
  Crown,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Award,
  BookOpen,
  Scroll,
  Clock,
  Compass,
  CheckCircle2,
  FileCheck,
  Feather,
  Layers,
  Lock,
} from 'lucide-react';
import { VintageMarbleWatchHero } from './VintageMarbleWatchHero';
import { useApp } from '../../context/AppContext';

interface HeritageAntiqueSectionProps {
  onExploreCollection: () => void;
  onOpenVault: () => void;
}

export const HeritageAntiqueSection: React.FC<HeritageAntiqueSectionProps> = ({
  onExploreCollection,
  onOpenVault,
}) => {
  const { setSelectedWatchIdForProfile, setPublicVerifyWatchId, watches } = useApp();
  const [lightingMode, setLightingMode] = useState<'mayfair' | 'kensington' | 'atelier'>('mayfair');

  // Featured flagship vintage watch
  const vintageWatch =
    watches.find((w) => w.tmqcWatchId === 'TMQC-W-2026-00184') || watches[0];

  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-[#C9A050]/40 shadow-[0_30px_90px_rgba(0,0,0,0.95)] transition-colors duration-700 bg-[#071912]">
      {/* Deep British Racing Green Background with Subtle Radial Depth */}
      <div
        className={`absolute inset-0 transition-all duration-1000 ${
          lightingMode === 'mayfair'
            ? 'bg-gradient-to-b from-[#061912] via-[#0B261D] to-[#04100C]'
            : lightingMode === 'kensington'
            ? 'bg-gradient-to-b from-[#081F17] via-[#0E2E22] to-[#05140E]'
            : 'bg-gradient-to-b from-[#05150E] via-[#092118] to-[#030D08]'
        }`}
      />

      {/* Heritage Damask / Guilloché Lattice Micro-Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.045] pointer-events-none guilloche-pattern" />

      {/* Warm Ambient Lamp Glow from Top-Center */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-radial from-[#E2C479]/15 via-[#C9A050]/5 to-transparent blur-[140px] pointer-events-none" />

      {/* Side Vignettes for Classical Gallery Framing */}
      <div className="absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-[#030E09] to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-36 bg-gradient-to-l from-[#030E09] to-transparent pointer-events-none" />

      <div className="relative z-10 px-6 sm:px-10 lg:px-16 pt-12 pb-16 flex flex-col items-center text-center">
        {/* ================================================================= */}
        {/* 1. ROYAL HERITAGE MASTHEAD & PROVENANCE WARRANT                  */}
        {/* ================================================================= */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 border-b border-[#C9A050]/25 mb-10">
          {/* Royal Atelier Heraldic Crest */}
          <div className="flex items-center gap-3.5 text-left">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B3B2C] via-[#0B2117] to-[#040E0A] border-2 border-[#C9A050]/60 flex items-center justify-center text-[#E2C479] shadow-lg shadow-[#000]/60">
              <Crown className="w-5 h-5 text-[#E2C479]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.26em] font-mono-code font-bold text-[#E2C479] block">
                  ATELIER D'ANTIQUITÉ HORLOGÈRE
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#113324] text-[#FAF7EE] text-[9px] font-mono-code border border-[#C9A050]/30 uppercase">
                  EST. 1888
                </span>
              </div>
              <span className="text-xs text-[#E8DFC8] font-serif italic tracking-wide">
                Purveyors of Certified Antique Timepieces • Mayfair Salon & Geneva Vault
              </span>
            </div>
          </div>

          {/* Heritage Archival Trust Badges */}
          <div className="flex items-center gap-4 text-xs">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#051610]/80 border border-[#C9A050]/30 text-[#E8DFC8]">
              <Award className="w-3.5 h-3.5 text-[#C9A050]" />
              <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#FAF7EE]">
                Archival Extract Guaranteed
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#051610]/80 border border-[#C9A050]/30 text-[#E8DFC8]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A050]" />
              <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#FAF7EE]">
                Unpolished Original Provenance
              </span>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* 2. REGAL TYPOGRAPHY & HERITAGE MANIFESTO                         */}
        {/* ================================================================= */}
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0E281D]/90 border border-[#C9A050]/40 text-[#E2C479] text-[10px] tracking-[0.28em] uppercase font-mono-code font-semibold shadow-md">
            <Feather className="w-3.5 h-3.5 text-[#E2C479]" />
            <span>The Antique Horological Collection • Calibre Archives</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-luxury text-[#FAF7EE] tracking-[0.06em] leading-tight sm:leading-none">
            Where Historic Craftsmanship <br />
            <span className="text-gold-gradient font-bold">Endures Through Centuries</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#E8DFC8] leading-relaxed font-serif italic tracking-wide pt-2 text-balance">
            Restored to museum standards by master horologists. Every piece carries its authentic
            patina, untouched radium-burnt indices, vegetable-tanned bridle leather, and an immutable
            forensic passport.
          </p>
        </div>

        {/* ================================================================= */}
        {/* 3. CENTERPIECE: CLASSIC LEATHER-STRAP VINTAGE WATCH ON MARBLE    */}
        {/* ================================================================= */}
        <div className="my-8 w-full">
          <VintageMarbleWatchHero
            lightingMode={lightingMode}
            onLightingChange={(mode) => setLightingMode(mode)}
            onInspectDetails={() => {
              if (vintageWatch) {
                setSelectedWatchIdForProfile(vintageWatch.watchId);
              }
            }}
          />
        </div>

        {/* ================================================================= */}
        {/* 4. HERITAGE ACTION CONTROLS & CURATED REGISTRY ACCESS            */}
        {/* ================================================================= */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-4 mb-14 w-full max-w-lg">
          <button
            onClick={onExploreCollection}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#C9A050] via-[#F3E0AC] to-[#B38734] hover:brightness-110 text-[#071912] font-bold text-xs tracking-[0.22em] uppercase transition duration-300 shadow-[0_6px_30px_rgba(201,160,80,0.35)] flex items-center justify-center gap-2 cursor-pointer group font-mono-code"
          >
            <span>Explore Antique Salon</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => setPublicVerifyWatchId('TMQC-W-2026-00184')}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#092218]/90 hover:bg-[#0F3022] border-2 border-[#C9A050]/50 hover:border-[#C9A050] text-[#FAF7EE] font-semibold text-xs tracking-[0.18em] uppercase transition duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer font-mono-code"
          >
            <Scroll className="w-4 h-4 text-[#E2C479]" />
            <span>Verify Archival Extract</span>
          </button>
        </div>

        {/* ================================================================= */}
        {/* 5. HERITAGE PROVENANCE & ATELIER STANDARDS PILLARS               */}
        {/* ================================================================= */}
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-[#C9A050]/25 text-left">
          {/* Pillar 01 */}
          <div className="p-6 rounded-2xl bg-[#082117]/80 border border-[#C9A050]/30 space-y-3 transition duration-300 hover:border-[#C9A050]/60 hover:bg-[#0B291D]/90 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code text-[#E2C479] font-bold tracking-widest">
                01 / HISTORICAL PROVENANCE
              </span>
              <BookOpen className="w-4 h-4 text-[#C9A050]" />
            </div>
            <h3 className="text-base font-luxury text-[#FAF7EE] tracking-wide">
              Manufacture Ledger Extracts
            </h3>
            <p className="text-xs text-[#E8DFC8] leading-relaxed font-serif">
              Every antique reference is matched directly against manufacturer registry archives in
              Geneva, Le Locle, and London to certify serial sequences and casing hallmarks.
            </p>
          </div>

          {/* Pillar 02 */}
          <div className="p-6 rounded-2xl bg-[#082117]/80 border border-[#C9A050]/30 space-y-3 transition duration-300 hover:border-[#C9A050]/60 hover:bg-[#0B291D]/90 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code text-[#E2C479] font-bold tracking-widest">
                02 / ARTISANAL LEATHERWORK
              </span>
              <Award className="w-4 h-4 text-[#C9A050]" />
            </div>
            <h3 className="text-base font-luxury text-[#FAF7EE] tracking-wide">
              Hand-Sewn Tuscan Calfskin
            </h3>
            <p className="text-xs text-[#E8DFC8] leading-relaxed font-serif">
              Custom saddlery crafted using centuries-old vegetable tanning methods, hand-stitched
              with waxed French linen thread and fitted with era-correct antique brass buckles.
            </p>
          </div>

          {/* Pillar 03 */}
          <div className="p-6 rounded-2xl bg-[#082117]/80 border border-[#C9A050]/30 space-y-3 transition duration-300 hover:border-[#C9A050]/60 hover:bg-[#0B291D]/90 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code text-[#E2C479] font-bold tracking-widest">
                03 / NON-INVASIVE FORENSICS
              </span>
              <ShieldCheck className="w-4 h-4 text-[#C9A050]" />
            </div>
            <h3 className="text-base font-luxury text-[#FAF7EE] tracking-wide">
              Preserved Original Condition
            </h3>
            <p className="text-xs text-[#E8DFC8] leading-relaxed font-serif">
              Strict preservation doctrine. No aggressive polishing or artificial re-dialing. The
              original factory chamfers, radium warm patina, and movement integrity remain pristine.
            </p>
          </div>
        </div>

        {/* Bottom Historical Warrant Footnote */}
        <div className="mt-12 pt-6 border-t border-[#C9A050]/15 w-full flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-[#C9A050] font-mono-code tracking-widest uppercase">
          <span className="flex items-center gap-1.5 text-[#E8DFC8]">
            <Crown className="w-3.5 h-3.5 text-[#C9A050]" />
            SOVEREIGN HOROLOGICAL ARCHIVE • NERO MARQUINA PRESENTATION
          </span>
          <span className="text-[#E8DFC8]/70 italic font-serif text-xs">
            "In tempo veritas, in ferro virtus."
          </span>
        </div>
      </div>
    </section>
  );
};
