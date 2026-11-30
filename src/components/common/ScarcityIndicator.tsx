import React from 'react';
import { Flame, Crown, Award, Lock, Sparkles, Eye, AlertCircle } from 'lucide-react';
import { Watch } from '../../types';
import { getWatchScarcity, WatchScarcityInfo } from '../../utils/watchScarcity';

interface ScarcityIndicatorProps {
  watch: Watch;
  variant?: 'overlay' | 'body-bar' | 'compact' | 'pill';
  className?: string;
  showViewers?: boolean;
}

export const ScarcityIndicator: React.FC<ScarcityIndicatorProps> = ({
  watch,
  variant = 'overlay',
  className = '',
  showViewers = true,
}) => {
  const scarcity: WatchScarcityInfo = getWatchScarcity(watch);

  // Styling maps based on scarcity variant (ruby, gold, emerald, amber)
  const stylesByVariant = {
    ruby: {
      overlayBg: 'bg-[#180808]/90 border-red-500/50 text-red-200 shadow-[0_4px_16px_rgba(239,68,68,0.25)]',
      dotColor: 'bg-red-400',
      iconColor: 'text-red-400',
      badgeBg: 'bg-red-950/80 border-red-600/50 text-red-300',
      glowRing: 'ring-red-500/30',
      barBg: 'bg-gradient-to-r from-red-950/40 via-[#180A0A] to-transparent border-red-500/30 text-red-200',
    },
    gold: {
      overlayBg: 'bg-[#141208]/90 border-[#D4AF37]/60 text-[#F5E6B3] shadow-[0_4px_16px_rgba(212,175,55,0.28)]',
      dotColor: 'bg-[#D4AF37]',
      iconColor: 'text-[#D4AF37]',
      badgeBg: 'bg-[#221C0B]/90 border-[#D4AF37]/50 text-[#F3E5AB]',
      glowRing: 'ring-[#D4AF37]/30',
      barBg: 'bg-gradient-to-r from-[#221C0B]/50 via-[#141208] to-transparent border-[#D4AF37]/30 text-[#F3E5AB]',
    },
    emerald: {
      overlayBg: 'bg-[#071710]/90 border-emerald-500/50 text-emerald-200 shadow-[0_4px_16px_rgba(16,185,129,0.22)]',
      dotColor: 'bg-emerald-400',
      iconColor: 'text-emerald-400',
      badgeBg: 'bg-emerald-950/80 border-emerald-600/50 text-emerald-300',
      glowRing: 'ring-emerald-500/30',
      barBg: 'bg-gradient-to-r from-emerald-950/40 via-[#071710] to-transparent border-emerald-500/30 text-emerald-200',
    },
    amber: {
      overlayBg: 'bg-[#181106]/90 border-amber-500/50 text-amber-200 shadow-[0_4px_16px_rgba(245,158,11,0.22)]',
      dotColor: 'bg-amber-400',
      iconColor: 'text-amber-400',
      badgeBg: 'bg-amber-950/80 border-amber-600/50 text-amber-300',
      glowRing: 'ring-amber-500/30',
      barBg: 'bg-gradient-to-r from-amber-950/40 via-[#181106] to-transparent border-amber-500/30 text-amber-200',
    },
  };

  const currentStyle = stylesByVariant[scarcity.variant];

  // Render Icon
  const renderIcon = (sizeClass = 'w-3 h-3') => {
    switch (scarcity.type) {
      case 'Low Stock':
        return <Flame className={`${sizeClass} ${currentStyle.iconColor} stroke-[2.2] animate-pulse`} />;
      case 'Limited Edition':
        return <Crown className={`${sizeClass} ${currentStyle.iconColor} stroke-[2.2]`} />;
      case 'Rare Find':
        return <Award className={`${sizeClass} ${currentStyle.iconColor} stroke-[2.2]`} />;
      case 'Vault Exclusive':
      default:
        return <Lock className={`${sizeClass} ${currentStyle.iconColor} stroke-[2.2]`} />;
    }
  };

  // 1. OVERLAY VARIANT: Floats on the watch photo with glassmorphism & pulse
  if (variant === 'overlay') {
    return (
      <div
        className={`px-2.5 py-1 rounded-lg backdrop-blur-md border flex items-center gap-1.5 text-[9px] font-mono-code font-bold uppercase tracking-wider transition-all select-none ${currentStyle.overlayBg} ${className}`}
      >
        <span className="relative flex h-2 w-2">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${currentStyle.dotColor}`}
          />
          <span className={`relative inline-flex rounded-full h-2 w-2 ${currentStyle.dotColor}`} />
        </span>
        {renderIcon('w-3 h-3')}
        <span>{scarcity.badgeLabel}</span>
        <span className="opacity-40">•</span>
        <span className="font-normal font-sans tracking-normal capitalize text-[9.5px] text-white">
          {scarcity.stockRemaining === 1 ? '1 in Vault' : `${scarcity.stockRemaining} in Vault`}
        </span>
      </div>
    );
  }

  // 2. BODY-BAR VARIANT: Sits inside the watch card above/below price with active viewers
  if (variant === 'body-bar') {
    return (
      <div
        className={`py-1.5 px-2.5 rounded-lg border flex items-center justify-between gap-2 text-[10px] font-mono-code ${currentStyle.barBg} ${className}`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {renderIcon('w-3.5 h-3.5 shrink-0')}
          <span className="font-bold tracking-wider uppercase shrink-0">
            {scarcity.badgeLabel}:
          </span>
          <span className="text-[#C8C4B8] font-sans truncate text-[10.5px]">
            {scarcity.subtext}
          </span>
        </div>

        {showViewers && (
          <div className="flex items-center gap-1 text-[9.5px] text-[#A69B82] shrink-0 font-mono-code">
            <Eye className="w-3 h-3 text-[#C5A059]" />
            <span>{scarcity.activeViewers} viewing</span>
          </div>
        )}
      </div>
    );
  }

  // 3. PILL / COMPACT VARIANT: Sleek pill for modal or comparison rows
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9.5px] font-mono-code font-semibold tracking-wider uppercase ${currentStyle.badgeBg} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${currentStyle.dotColor} animate-pulse`} />
      {renderIcon('w-2.5 h-2.5')}
      <span>{scarcity.badgeLabel}</span>
      <span className="text-[#A69B82] font-normal lowercase tracking-normal">
        ({scarcity.stockRemaining === 1 ? 'sole unit' : `${scarcity.stockRemaining} left`})
      </span>
    </div>
  );
};
