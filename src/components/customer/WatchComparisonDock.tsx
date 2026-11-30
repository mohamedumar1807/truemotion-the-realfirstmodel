import React from 'react';
import {
  Scale,
  X,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Activity,
  FileCheck,
  Layers,
  PlusCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch } from '../../types';

interface WatchComparisonDockProps {
  selectedWatchIds: string[];
  onRemoveWatch: (watchId: string) => void;
  onClearAll: () => void;
  onOpenComparison: () => void;
  onOpenDiffReport?: () => void;
  onOpenCharts?: () => void;
  onAutoPair?: () => void;
}

export const WatchComparisonDock: React.FC<WatchComparisonDockProps> = ({
  selectedWatchIds,
  onRemoveWatch,
  onClearAll,
  onOpenComparison,
  onOpenDiffReport,
  onOpenCharts,
  onAutoPair,
}) => {
  const { watches, salonTheme } = useApp();
  const isHeritage = salonTheme === 'heritage-green';

  // Do not show dock if no watches are queued
  if (selectedWatchIds.length === 0) return null;

  // Resolve watch objects for selected IDs
  const selectedWatches = selectedWatchIds
    .map((id) => watches.find((w) => w.watchId === id || w.tmqcWatchId === id))
    .filter((w): w is Watch => Boolean(w));

  const isSingle = selectedWatchIds.length === 1;

  return (
    <div
      role="region"
      aria-label="Compare Selected Floating Action Bar"
      className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-4xl animate-slide-up"
    >
      <div
        className={`p-3 sm:p-4 rounded-2xl border shadow-[0_16px_50px_rgba(0,0,0,0.92)] backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-3.5 transition-all duration-500 ${
          isHeritage
            ? 'bg-[#061810]/95 border-[#C9A050]/60 text-[#FAF7EE] shadow-[0_12px_45px_rgba(201,160,80,0.25)]'
            : 'bg-[#070912]/95 border-[#D4AF37]/50 text-white shadow-[0_12px_45px_rgba(212,175,55,0.22)]'
        }`}
      >
        {/* Left: Indicator & Selected Watches Preview */}
        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto py-0.5 scrollbar-thin">
          {/* Header indicator */}
          <div className="flex items-center gap-2.5 pr-3 border-r border-[#C5A059]/25 shrink-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-inner ${
                isHeritage
                  ? 'bg-[#123827] border-[#C9A050]/60 text-[#E2C479]'
                  : 'bg-[#181926] border-[#D4AF37]/60 text-[#D4AF37]'
              }`}
            >
              <Scale className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="text-[10px] uppercase font-mono-code leading-tight select-none">
              <span className="text-[#D4AF37] block font-bold tracking-wider">
                {isSingle ? '1 of 2 Selected' : `${selectedWatchIds.length} Watches Selected`}
              </span>
              <span className="text-[#9A9486] font-normal">
                {isSingle ? 'Pick 2nd to Compare' : 'QC Diff Ready'}
              </span>
            </div>
          </div>

          {/* Watch preview chips */}
          <div className="flex items-center gap-2 shrink-0">
            {selectedWatches.map((w) => (
              <div
                key={w.watchId}
                className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-white/[0.06] border border-[#C5A059]/30 min-w-0 max-w-[175px] sm:max-w-[210px] group transition hover:border-[#D4AF37]/70"
              >
                <img
                  src={w.images.front}
                  alt={w.model}
                  className="w-8 h-8 rounded-lg object-cover border border-[#C5A059]/40 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[8.5px] uppercase font-mono-code text-[#D4AF37] block truncate font-semibold">
                    {w.brand}
                  </span>
                  <span className="text-xs font-luxury text-white block truncate leading-tight">
                    {w.model}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveWatch(w.watchId)}
                  className="p-1 rounded-md text-[#888] hover:text-[#FF8080] hover:bg-white/10 transition cursor-pointer shrink-0"
                  title={`Remove ${w.model} from comparison`}
                  aria-label={`Remove ${w.model} from comparison`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {/* Placeholder Slot for Second Watch when only 1 is selected */}
            {isSingle && (
              <div className="flex items-center gap-2 p-1.5 px-3 rounded-xl border border-dashed border-[#C5A059]/35 bg-white/[0.02] text-[#A69B82] text-xs font-mono-code select-none">
                <PlusCircle className="w-4 h-4 text-[#C5A059]/60" />
                <span className="text-[11px] hidden sm:inline">Select 2nd watch from list</span>
                <span className="text-[11px] sm:hidden">Select 2nd watch</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions Row */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#C5A059]/15">
          <button
            type="button"
            onClick={onClearAll}
            className="px-2.5 py-2 text-xs text-[#9E9788] hover:text-white transition font-mono-code cursor-pointer uppercase tracking-wider rounded-lg hover:bg-white/5"
          >
            Clear
          </button>

          {/* If single watch selected, offer Auto-Pair button */}
          {isSingle && onAutoPair && (
            <button
              type="button"
              onClick={onAutoPair}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all duration-300 border shadow-lg cursor-pointer transform hover:scale-[1.02] active:scale-[0.98] ${
                isHeritage
                  ? 'border-[#C9A050]/60 bg-[#0F3523] text-[#E2C479] hover:bg-[#15462F]'
                  : 'border-[#D4AF37]/60 bg-[#161726] text-[#E6CA65] hover:bg-[#202236] hover:text-white'
              }`}
              title="Automatically pair with a recommended alternative watch and view Diff Report"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="font-mono-code">Auto-Pair & Diff</span>
            </button>
          )}

          {/* When 2+ watches selected: Diff Report Primary Button */}
          {!isSingle && (
            <>
              {/* Telemetry Charts Button */}
              {onOpenCharts && (
                <button
                  type="button"
                  onClick={onOpenCharts}
                  className={`hidden sm:flex px-3 py-2 sm:py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider items-center justify-center gap-1.5 transition-all duration-300 border shadow-md cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                    isHeritage
                      ? 'border-[#C9A050]/40 bg-[#0A2216] text-[#E2C479] hover:bg-[#123827]'
                      : 'border-[#D4AF37]/40 bg-[#0B0D18] text-[#D4AF37] hover:bg-[#181B2C] hover:text-white'
                  }`}
                  title="Open Recharts Visualizer for Accuracy, Power Reserve, and Water Resistance"
                >
                  <Activity className="w-3.5 h-3.5 stroke-[2.2]" />
                  <span className="font-mono-code text-[11px]">Charts</span>
                </button>
              )}

              {/* Forensic Matrix Button */}
              <button
                type="button"
                onClick={onOpenComparison}
                className={`px-3 py-2 sm:py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all duration-300 border shadow-md cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                  isHeritage
                    ? 'border-[#C9A050]/50 bg-[#0A2216] text-[#FAF7EE] hover:bg-[#123827]'
                    : 'border-[#D4AF37]/50 bg-[#11131F] text-[#FAF7EE] hover:bg-[#1C1F30]'
                }`}
                title="View Full Side-by-Side Specifications Matrix"
              >
                <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="font-mono-code text-[11px]">Matrix</span>
              </button>

              {/* PRIMARY GOLD CTA: View Diff Report */}
              <button
                type="button"
                onClick={onOpenDiffReport || onOpenComparison}
                className={`flex-1 md:flex-initial px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-300 shadow-xl cursor-pointer transform hover:scale-[1.02] active:scale-[0.98] ${
                  isHeritage
                    ? 'bg-gradient-to-r from-[#C9A050] via-[#E2C479] to-[#AD853A] text-[#071912] hover:brightness-110 shadow-[0_4px_25px_rgba(201,160,80,0.45)]'
                    : 'bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#B89246] text-black hover:brightness-110 shadow-[0_4px_25px_rgba(212,175,55,0.45)]'
                }`}
                title="Generate Side-by-Side Diff Report of Specifications and Verification Status"
              >
                <FileCheck className="w-4 h-4 stroke-[2.4]" />
                <span className="tracking-wide">Diff Report</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.4]" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
