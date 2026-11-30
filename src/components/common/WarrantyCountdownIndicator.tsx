import React, { useState } from 'react';
import { ShieldCheck, Clock, CheckCircle2, Award, Info, ChevronRight, Wrench, X } from 'lucide-react';
import { Watch } from '../../types';
import { getWatchWarrantyInfo, WatchWarrantyInfo } from '../../utils/watchWarranty';

interface WarrantyCountdownIndicatorProps {
  watch: Watch;
  variant?: 'badge' | 'compact' | 'dossier';
  className?: string;
  showTooltip?: boolean;
}

export const WarrantyCountdownIndicator: React.FC<WarrantyCountdownIndicatorProps> = ({
  watch,
  variant = 'badge',
  className = '',
  showTooltip = true,
}) => {
  const warranty: WatchWarrantyInfo = getWatchWarrantyInfo(watch);
  const [showDossierModal, setShowDossierModal] = useState(false);

  // Compact variant for comparison tables or tight spaces
  if (variant === 'compact') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono-code font-semibold tracking-wide transition-all ${
          warranty.isExpiringSoon
            ? 'bg-[#B5833A]/10 border-[#B5833A]/40 text-[#B5833A]'
            : 'bg-[#145A43]/15 border-[#145A43]/40 text-[#145A43] dark:text-[#5ED2A2]'
        } ${className}`}
        title={`Serviced by ${warranty.servicedBy} • Active through ${warranty.expiryDateFormatted}`}
      >
        <ShieldCheck className="w-3 h-3 text-[#145A43] dark:text-[#5ED2A2]" />
        <span>{warranty.badgeText}</span>
      </div>
    );
  }

  // Dossier variant for detail views
  if (variant === 'dossier') {
    return (
      <div
        className={`p-3.5 rounded-xl border transition-all ${
          warranty.isExpiringSoon
            ? 'bg-[#B5833A]/10 border-[#B5833A]/30'
            : 'bg-[#145A43]/10 border-[#145A43]/25'
        } ${className}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#145A43]/20 border border-[#145A43]/40 flex items-center justify-center text-[#145A43] dark:text-[#5ED2A2]">
              <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono-code font-bold text-[#145A43] dark:text-[#5ED2A2] block">
                {warranty.badgeText}
              </span>
              <span className="text-xs text-[#24231F] dark:text-[#E8DFC8] font-medium">
                {warranty.serviceType}
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-white/40 dark:bg-black/40 text-[#65706A] dark:text-[#A69B82]">
            Exp: {warranty.expiryDateFormatted}
          </span>
        </div>

        {/* Coverage Progress Bar */}
        <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 overflow-hidden my-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#145A43] to-[#B99A5B] transition-all duration-500"
            style={{ width: `${warranty.percentRemaining}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono-code text-[#65706A] dark:text-[#A69B82] pt-1">
          <span>Serviced: {warranty.lastServiceDate}</span>
          <span className="text-[#145A43] dark:text-[#5ED2A2] font-semibold">{warranty.pressureTestResult}</span>
        </div>
      </div>
    );
  }

  // Default 'badge' variant: displayed prominently on watch cards
  return (
    <>
      <div
        onClick={(e) => {
          if (showTooltip) {
            e.stopPropagation();
            setShowDossierModal(true);
          }
        }}
        className={`group/warranty relative py-1.5 px-2.5 rounded-lg border transition-all duration-200 cursor-pointer select-none flex items-center justify-between gap-2 text-[10.5px] font-mono-code ${
          warranty.isExpiringSoon
            ? 'bg-[#B5833A]/10 border-[#B5833A]/30 text-[#8C6228] dark:text-[#E6B86C] hover:border-[#B5833A]/60'
            : 'bg-[#145A43]/10 border-[#145A43]/30 text-[#0F4734] dark:text-[#67E2AE] hover:border-[#145A43]/60 hover:bg-[#145A43]/15'
        } ${className}`}
        title="Click to view verified horological service history & warranty details"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#145A43] dark:text-[#5ED2A2]" />
          <span className="font-bold tracking-tight truncate">
            {warranty.badgeText}
          </span>
        </div>

        <div className="flex items-center gap-1 text-[9.5px] text-[#65706A] dark:text-[#A69B82] shrink-0">
          <span className="hidden sm:inline font-sans text-[10px] text-[#145A43]/80 dark:text-[#5ED2A2]/80 group-hover/warranty:underline">
            Verified Service
          </span>
          <ChevronRight className="w-3 h-3 text-[#65706A] group-hover/warranty:translate-x-0.5 transition-transform" />
        </div>
      </div>

      {/* Verified Service Dossier Modal Popover */}
      {showDossierModal && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setShowDossierModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#F8F5EE] dark:bg-[#0C1210] border border-[#145A43]/40 rounded-2xl p-5 shadow-2xl text-[#24231F] dark:text-[#FAF7EE] space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#145A43]/15 border border-[#145A43]/30 flex items-center justify-center text-[#145A43] dark:text-[#5ED2A2]">
                  <Award className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-luxury">
                    Verified Service & Warranty Dossier
                  </h3>
                  <p className="text-[11px] text-[#65706A] dark:text-[#A69B82] font-mono-code">
                    {watch.brand} {watch.model} • {watch.tmqcWatchId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDossierModal(false)}
                className="p-1 rounded-lg text-[#65706A] hover:text-[#24231F] dark:hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Active Countdown Box */}
            <div className="p-3.5 rounded-xl bg-[#145A43]/10 border border-[#145A43]/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono-code font-bold text-[#145A43] dark:text-[#5ED2A2] block">
                  Coverage Status
                </span>
                <span className="text-base font-bold font-mono-code text-[#145A43] dark:text-[#5ED2A2]">
                  {warranty.badgeText}
                </span>
                <span className="text-[10px] text-[#65706A] dark:text-[#A69B82] block mt-0.5">
                  Full caliber & mechanical coverage through {warranty.expiryDateFormatted}
                </span>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#145A43] text-white flex flex-col items-center justify-center text-[10px] font-mono-code font-bold shadow">
                <span>{warranty.monthsRemaining}</span>
                <span className="text-[7.5px] uppercase opacity-80">Months</span>
              </div>
            </div>

            {/* Service History Details */}
            <div className="space-y-2.5 text-xs font-mono-code">
              <div className="flex items-center justify-between p-2 rounded-lg bg-black/5 dark:bg-white/5">
                <span className="text-[#65706A] dark:text-[#A69B82]">Service Type:</span>
                <span className="font-bold text-right truncate max-w-[220px]">{warranty.serviceType}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-black/5 dark:bg-white/5">
                <span className="text-[#65706A] dark:text-[#A69B82]">Serviced By:</span>
                <span className="font-bold text-right truncate max-w-[220px]">{warranty.servicedBy}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-black/5 dark:bg-white/5">
                <span className="text-[#65706A] dark:text-[#A69B82]">Service Date:</span>
                <span className="font-bold">{warranty.lastServiceDate}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-black/5 dark:bg-white/5">
                <span className="text-[#65706A] dark:text-[#A69B82]">Hydrostatic Pressure:</span>
                <span className="font-bold text-[#145A43] dark:text-[#5ED2A2]">{warranty.pressureTestResult}</span>
              </div>
            </div>

            {/* Peace of Mind Notice */}
            <div className="p-3 rounded-xl bg-white/60 dark:bg-black/30 border border-black/10 dark:border-white/10 text-[11px] text-[#65706A] dark:text-[#A69B82] flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#145A43] dark:text-[#5ED2A2] shrink-0 mt-0.5" />
              <span>
                Protected under TrueMotion QC buyer custody terms. Any mechanical rate anomaly or seal defect within the active warranty window is eligible for authorized service.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowDossierModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#145A43] hover:bg-[#0F4734] text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer shadow"
            >
              Close Dossier
            </button>
          </div>
        </div>
      )}
    </>
  );
};
