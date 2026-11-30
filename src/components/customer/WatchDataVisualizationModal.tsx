import React from 'react';
import {
  X,
  Scale,
  Crown,
  Activity,
  ArrowRightLeft,
  ChevronDown,
  Download,
  Share2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch } from '../../types';
import { WatchComparisonCharts } from './WatchComparisonCharts';

interface WatchDataVisualizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  watchId1?: string | null;
  watchId2?: string | null;
  onSelectWatch1?: (id: string) => void;
  onSelectWatch2?: (id: string) => void;
}

export const WatchDataVisualizationModal: React.FC<WatchDataVisualizationModalProps> = ({
  isOpen,
  onClose,
  watchId1,
  watchId2,
  onSelectWatch1,
  onSelectWatch2,
}) => {
  const { watches, proofRecords, verifications, salonTheme } = useApp();
  const isHeritage = salonTheme === 'heritage-green';

  const availableWatches = React.useMemo(() => {
    return watches.filter((w) => w.status === 'Listed' || w.status === 'Verified' || w.status === 'Sold');
  }, [watches]);

  const currentWatch1 = React.useMemo(() => {
    if (watchId1) {
      return watches.find((w) => w.watchId === watchId1 || w.tmqcWatchId === watchId1) || availableWatches[0];
    }
    return availableWatches[0];
  }, [watchId1, watches, availableWatches]);

  const currentWatch2 = React.useMemo(() => {
    if (watchId2) {
      return watches.find((w) => w.watchId === watchId2 || w.tmqcWatchId === watchId2) || availableWatches[1] || availableWatches[0];
    }
    return availableWatches.find((w) => w.watchId !== currentWatch1?.watchId) || availableWatches[1] || availableWatches[0];
  }, [watchId2, watches, availableWatches, currentWatch1]);

  if (!isOpen || !currentWatch1 || !currentWatch2) return null;

  const proof1 = proofRecords.find((p) => p.watchId === currentWatch1.watchId || p.tmqcWatchId === currentWatch1.tmqcWatchId);
  const proof2 = proofRecords.find((p) => p.watchId === currentWatch2.watchId || p.tmqcWatchId === currentWatch2.tmqcWatchId);
  const verif1 = verifications.find((v) => v.watchId === currentWatch1.watchId || v.tmqcWatchId === currentWatch1.tmqcWatchId);
  const verif2 = verifications.find((v) => v.watchId === currentWatch2.watchId || v.tmqcWatchId === currentWatch2.tmqcWatchId);

  const handleSwap = () => {
    if (onSelectWatch1 && onSelectWatch2) {
      const temp1 = currentWatch1.watchId;
      const temp2 = currentWatch2.watchId;
      onSelectWatch1(temp2);
      onSelectWatch2(temp1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden bg-black/85 backdrop-blur-xl animate-fade-in">
      <div
        className={`w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl md:rounded-3xl border shadow-2xl overflow-hidden transition-colors duration-500 ${
          isHeritage
            ? 'bg-[#05110B] border-[#C9A050]/40 text-[#FAF7EE]'
            : 'bg-[#07080B] border-[#C5A059]/30 text-[#E5E5E7]'
        }`}
      >
        {/* =========================================================================
            HEADER: Regal Horological Telemetry Header
        ========================================================================== */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-4 shrink-0 transition-colors ${
            isHeritage ? 'bg-[#091D13] border-[#C9A050]/30' : 'bg-[#0D0F16] border-[#C5A059]/20'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-md ${
                isHeritage
                  ? 'bg-gradient-to-br from-[#123827] to-[#0A2216] border-[#C9A050]/50 text-[#E2C479]'
                  : 'bg-gradient-to-br from-[#1A1813] to-[#0B0C10] border-[#D4AF37]/40 text-[#D4AF37]'
              }`}
            >
              <Activity className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[9px] uppercase tracking-[0.25em] font-mono-code font-bold flex items-center gap-1 ${
                    isHeritage ? 'text-[#E2C479]' : 'text-[#D4AF37]'
                  }`}
                >
                  <Crown className="w-3 h-3" />
                  RECHARTS TELEMETRY VISUALIZATION
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-emerald-400 font-mono-code uppercase font-semibold">
                  Live Horological Plots
                </span>
              </div>
              <h2 className="text-base sm:text-xl font-luxury text-white tracking-wide">
                Technical Specifications & Performance Analytics
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className={`p-2 rounded-xl border text-[#A69B82] hover:text-white transition cursor-pointer ${
                isHeritage
                  ? 'bg-[#081810] border-[#C9A050]/30 hover:bg-[#123827]'
                  : 'bg-[#10121A] border-[#C5A059]/25 hover:bg-[#181B26]'
              }`}
              aria-label="Close Visualization"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            STICKY WATCH SELECTORS BAR
        ========================================================================== */}
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border-b shrink-0 relative ${
            isHeritage ? 'bg-[#081810]/80 border-[#C9A050]/20' : 'bg-[#0B0C12]/80 border-[#C5A059]/15'
          }`}
        >
          {/* Center Swap Button */}
          <button
            onClick={handleSwap}
            className={`hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full border items-center justify-center transition shadow-lg cursor-pointer ${
              isHeritage
                ? 'bg-[#0F3523] border-[#C9A050] text-[#E2C479] hover:bg-[#15462F]'
                : 'bg-[#181924] border-[#D4AF37] text-[#D4AF37] hover:bg-[#202230]'
            }`}
            title="Swap Watch Positions"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
          </button>

          {/* Timepiece A */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-[#D4AF37]/30">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37] shrink-0" />
              <img
                src={currentWatch1.images.front}
                alt={currentWatch1.model}
                className="w-10 h-10 rounded-lg object-cover border border-[#D4AF37]/40 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono-code text-[#D4AF37] block font-bold">
                  Timepiece A ({currentWatch1.brand})
                </span>
                <span className="text-xs font-luxury text-white truncate block">
                  {currentWatch1.model}
                </span>
              </div>
            </div>

            <div className="relative shrink-0 max-w-[170px]">
              <select
                value={currentWatch1.watchId}
                onChange={(e) => onSelectWatch1 && onSelectWatch1(e.target.value)}
                className="w-full py-1.5 px-2.5 rounded-lg border border-[#D4AF37]/30 text-xs font-mono-code bg-black/60 text-white appearance-none cursor-pointer pr-7"
              >
                {availableWatches.map((w) => (
                  <option key={w.watchId} value={w.watchId} className="bg-[#090A0F] text-white">
                    {w.brand} {w.model}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A69B82] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Timepiece B */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-sky-400/30">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0" />
              <img
                src={currentWatch2.images.front}
                alt={currentWatch2.model}
                className="w-10 h-10 rounded-lg object-cover border border-sky-400/40 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-mono-code text-sky-400 block font-bold">
                  Timepiece B ({currentWatch2.brand})
                </span>
                <span className="text-xs font-luxury text-white truncate block">
                  {currentWatch2.model}
                </span>
              </div>
            </div>

            <div className="relative shrink-0 max-w-[170px]">
              <select
                value={currentWatch2.watchId}
                onChange={(e) => onSelectWatch2 && onSelectWatch2(e.target.value)}
                className="w-full py-1.5 px-2.5 rounded-lg border border-sky-400/30 text-xs font-mono-code bg-black/60 text-white appearance-none cursor-pointer pr-7"
              >
                {availableWatches.map((w) => (
                  <option key={w.watchId} value={w.watchId} className="bg-[#090A0F] text-white">
                    {w.brand} {w.model}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A69B82] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* =========================================================================
            SCROLLABLE BODY WITH RECHARTS VISUALIZATION
        ========================================================================== */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
          <WatchComparisonCharts
            watch1={currentWatch1}
            watch2={currentWatch2}
            proof1={proof1}
            proof2={proof2}
            verif1={verif1}
            verif2={verif2}
            isHeritage={isHeritage}
            onSwapWatches={handleSwap}
            availableWatches={availableWatches}
            onSelectWatch1={onSelectWatch1}
            onSelectWatch2={onSelectWatch2}
          />
        </div>
      </div>
    </div>
  );
};
