import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  FileCheck2,
  Award,
  Sparkles,
  Clock,
  Info,
} from 'lucide-react';
import { TrustBadgeType } from '../../types';
import { TRUST_BADGE_DEFINITIONS } from '../../utils/trustBadges';

interface TrustBadgeProps {
  type: TrustBadgeType;
  size?: 'xs' | 'sm' | 'md';
  showTooltip?: boolean;
  onClick?: () => void;
}

const BADGE_STYLES: Record<
  TrustBadgeType,
  { bg: string; text: string; border: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  'Seller Verified': {
    bg: 'bg-[#E6F2EB]',
    text: 'text-[#1B5E3A]',
    border: 'border-[#B8DEC7]',
    Icon: CheckCircle2,
  },
  'Listing Verified': {
    bg: 'bg-[#EAF1F8]',
    text: 'text-[#1E4B7A]',
    border: 'border-[#C5D9EE]',
    Icon: FileCheck2,
  },
  'Evidence Matched': {
    bg: 'bg-[#F5EFE2]',
    text: 'text-[#6B4F2A]',
    border: 'border-[#DFD2B8]',
    Icon: ShieldCheck,
  },
  'Quality Inspected': {
    bg: 'bg-[#EEF2EB]',
    text: 'text-[#2D4F2E]',
    border: 'border-[#C9D8C5]',
    Icon: Sparkles,
  },
  'Authenticity Verified': {
    bg: 'bg-[#162C22]',
    text: 'text-[#FAF7F2]',
    border: 'border-[#162C22]',
    Icon: Award,
  },
  'Under Review': {
    bg: 'bg-[#FEF5E7]',
    text: 'text-[#8A5300]',
    border: 'border-[#F5D6A7]',
    Icon: Clock,
  },
};

export const TrustBadge: React.FC<TrustBadgeProps> = ({
  type,
  size = 'sm',
  showTooltip = true,
  onClick,
}) => {
  const [open, setOpen] = useState(false);
  const style = BADGE_STYLES[type] || BADGE_STYLES['Listing Verified'];
  const def = TRUST_BADGE_DEFINITIONS[type];
  const Icon = style.Icon;

  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-[10px] gap-1'
      : size === 'md'
      ? 'px-3 py-1.5 text-xs gap-1.5'
      : 'px-2.5 py-1 text-[11px] gap-1.5';

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onClick) onClick();
          else if (showTooltip) setOpen((prev) => !prev);
        }}
        onMouseEnter={() => showTooltip && setOpen(true)}
        onMouseLeave={() => showTooltip && setOpen(false)}
        className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap transition cursor-pointer ${style.bg} ${style.text} ${style.border} ${sizeClasses}`}
        title={def.meaning}
      >
        <Icon className={size === 'xs' ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
        <span>{def.shortLabel}</span>
        {showTooltip && <Info className="w-2.5 h-2.5 opacity-60 shrink-0" />}
      </button>

      {showTooltip && open && (
        <div
          role="tooltip"
          className="absolute bottom-full left-0 mb-2 w-64 p-3 rounded-xl bg-[#162C22] text-[#FAF7F2] text-xs shadow-xl border border-[#2A4A3B] z-50 pointer-events-none"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-bold text-white">{def.type}</span>
            <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] uppercase tracking-wider">
              {def.scope} Scope
            </span>
          </div>
          <p className="text-[#D9E2DC] leading-relaxed text-[11px]">{def.meaning}</p>
        </div>
      )}
    </span>
  );
};

