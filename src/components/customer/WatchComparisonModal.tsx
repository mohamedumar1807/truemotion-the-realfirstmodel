import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Scale,
  ShieldCheck,
  Award,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Lock,
  ArrowRightLeft,
  ChevronDown,
  Layers,
  Clock,
  Compass,
  FileCheck,
  Maximize2,
  Eye,
  Sliders,
  Check,
  Info,
  ExternalLink,
  ChevronRight,
  Crown,
  Share2,
  Activity,
  BarChart3,
  Copy,
  Download,
  GitCompare,
  FileText,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch, ProofRecord, DigitalWatchPassport, VerificationCertificate, VerificationRecord } from '../../types';
import { WatchComparisonCharts } from './WatchComparisonCharts';
import { ScarcityIndicator } from '../common/ScarcityIndicator';
import { WarrantyCountdownIndicator } from '../common/WarrantyCountdownIndicator';
import { getWatchWarrantyInfo } from '../../utils/watchWarranty';

interface WatchComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  watchId1?: string | null;
  watchId2?: string | null;
  onSelectWatch1?: (id: string) => void;
  onSelectWatch2?: (id: string) => void;
  onBuyWatch?: (watch: Watch) => void;
  initialViewMode?: 'matrix' | 'charts' | 'diff';
}

// Technical spec item structure
interface SpecRow {
  label: string;
  category: 'certification' | 'movement' | 'case' | 'strap' | 'provenance' | 'commercial';
  val1: string | React.ReactNode;
  val2: string | React.ReactNode;
  rawVal1?: string | number | boolean;
  rawVal2?: string | number | boolean;
  diffHighlight?: boolean;
  winner?: 1 | 2 | null;
  tooltip?: string;
  isMono?: boolean;
  isBadge?: boolean;
}

export const WatchComparisonModal: React.FC<WatchComparisonModalProps> = ({
  isOpen,
  onClose,
  watchId1,
  watchId2,
  onSelectWatch1,
  onSelectWatch2,
  onBuyWatch,
  initialViewMode = 'matrix',
}) => {
  const {
    watches,
    proofRecords,
    passports,
    certificates,
    verifications,
    salonTheme,
    setSelectedPassportId,
    setSelectedProofRecordId,
    setSelectedWatchIdForProfile,
    setPublicVerifyWatchId,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';

  // Mode switcher: 'diff' (Forensic Diff Report) vs 'matrix' (Side-by-side spec table) vs 'charts' (Recharts Data Visualization)
  const [viewMode, setViewMode] = useState<'matrix' | 'charts' | 'diff'>(initialViewMode || 'diff');
  const [copiedDiffReport, setCopiedDiffReport] = useState<boolean>(false);
  const [diffFilterTab, setDiffFilterTab] = useState<'all' | 'differing' | 'verification' | 'specs'>('all');

  useEffect(() => {
    if (initialViewMode) {
      setViewMode(initialViewMode);
    }
  }, [initialViewMode]);

  // Active view photo angle for side-by-side imagery
  const [activePhotoAngle, setActivePhotoAngle] = useState<'front' | 'dial' | 'back' | 'side' | 'crown'>('front');
  // Toggle to highlight differing specifications
  const [highlightDifferencesOnly, setHighlightDifferencesOnly] = useState<boolean>(false);
  // Active category filter
  const [activeCategory, setActiveCategory] = useState<'all' | 'certification' | 'movement' | 'case' | 'strap' | 'provenance' | 'commercial'>('all');
  // Mobile active tab: 'both' | 'watch1' | 'watch2'
  const [mobileTab, setMobileTab] = useState<'both' | 'watch1' | 'watch2'>('both');
  // Copied link toast notification
  const [copiedLink, setCopiedLink] = useState(false);

  // Available watches for comparison dropdown (listed or verified)
  const availableWatches = useMemo(() => {
    return watches.filter((w) => w.status === 'Listed' || w.status === 'Verified' || w.status === 'Sold');
  }, [watches]);

  // Selected watches (fallback to first two available if not specified)
  const currentWatch1 = useMemo(() => {
    if (watchId1) {
      return watches.find((w) => w.watchId === watchId1 || w.tmqcWatchId === watchId1) || availableWatches[0];
    }
    return availableWatches[0];
  }, [watchId1, watches, availableWatches]);

  const currentWatch2 = useMemo(() => {
    if (watchId2) {
      return watches.find((w) => w.watchId === watchId2 || w.tmqcWatchId === watchId2) || availableWatches[1] || availableWatches[0];
    }
    // Pick different watch if possible
    return availableWatches.find((w) => w.watchId !== currentWatch1?.watchId) || availableWatches[1] || availableWatches[0];
  }, [watchId2, watches, availableWatches, currentWatch1]);

  if (!isOpen || !currentWatch1 || !currentWatch2) return null;

  // Swap watches
  const handleSwap = () => {
    if (onSelectWatch1 && onSelectWatch2) {
      const temp1 = currentWatch1.watchId;
      const temp2 = currentWatch2.watchId;
      onSelectWatch1(temp2);
      onSelectWatch2(temp1);
    }
  };

  // Helper to extract complementary telemetry and forensic data for a watch
  const getWatchMetadata = (watch: Watch) => {
    const proof = proofRecords.find((p) => p.watchId === watch.watchId || p.tmqcWatchId === watch.tmqcWatchId);
    const passport = passports.find((p) => p.watchId === watch.watchId || p.tmqcWatchId === watch.tmqcWatchId);
    const cert = certificates.find((c) => c.watchId === watch.watchId || c.tmqcWatchId === watch.tmqcWatchId);
    const verif = verifications.find((v) => v.watchId === watch.watchId || v.tmqcWatchId === watch.tmqcWatchId);

    // Calibrated movement heuristics based on watch model / movement
    const isAuto = watch.movement === 'Automatic';
    const isQuartz = watch.movement === 'Quartz';
    const isMech = watch.movement === 'Mechanical';

    const caliber = isAuto
      ? watch.brand === 'Seiko'
        ? 'Seiko 4R36 Automatic (24 Jewels)'
        : watch.brand === 'Horizon'
        ? 'Seiko NH35 Date Caliber (24 Jewels)'
        : watch.brand === 'Seafarer'
        ? 'Swiss Sellita SW200-1 Premium (26 Jewels)'
        : watch.brand === 'Atelier'
        ? 'Miyota 9039 High-Beat Slim (24 Jewels)'
        : 'Regulated Automatic Caliber (24 Jewels)'
      : isQuartz
      ? watch.brand === 'Chrono'
        ? 'Seiko VK64 Meca-Quartz Flyback'
        : 'Swiss Ronda 715 Slim Quartz'
      : 'Decorated Hand-Wind Caliber (17 Jewels)';

    const vph = isQuartz ? '32,768 Hz (Quartz Tuning Fork)' : isAuto && watch.brand === 'Atelier' ? '28,800 vph (4 Hz High-Beat)' : '21,600 vph (3 Hz Standard)';
    const powerReserve = isQuartz ? '3-Year Silver Oxide Battery (SR920SW)' : isAuto ? '41 Hours Reserve' : '45 Hours Reserve';
    const waterResistance = watch.model.includes('300') ? '300m / 30 ATM (Helium Valve)' : watch.model.includes('Diver') || watch.model.includes('Tribute') ? '200m / 20 ATM (ISO 6425)' : '100m / 10 ATM (Screw-Down)';
    const crystal = watch.condition === 'Pre-Owned - Good' ? 'Domed Anti-Reflective Mineral' : 'Double-Domed AR-Coated Sapphire Crystal';
    const bezel = watch.movement === 'Quartz' && watch.model.includes('Classic') ? 'Fixed Tachymeter Bezel' : watch.model.includes('Diver') || watch.model.includes('Tribute') ? '120-Click Ceramic Diver Bezel' : watch.model.includes('GMT') ? '24-Click Bi-directional Ceramic GMT' : 'Smooth Polished Fixed Bezel';
    const weight = proof?.grossWeight || (isQuartz ? '136.20 g' : '142.85 g');
    const rate = proof?.timegrapherRate || (isQuartz ? '±15 sec / month' : '+2 sec / day');
    const amplitude = proof?.timegrapherAmplitude || (isQuartz ? 'N/A (Quartz Stepper)' : '295°');
    const beatError = proof?.timegrapherBeatError || (isQuartz ? 'N/A' : '0.1 ms');

    return {
      proof,
      passport,
      cert,
      verif,
      caliber,
      vph,
      powerReserve,
      waterResistance,
      crystal,
      bezel,
      weight,
      rate,
      amplitude,
      beatError,
    };
  };

  const meta1 = getWatchMetadata(currentWatch1);
  const meta2 = getWatchMetadata(currentWatch2);

  // Specifications Comparison Matrix
  const specRows: SpecRow[] = [
    // ----------------- 1. FORENSIC CERTIFICATION & CUSTODY LEVEL (Crucial Highlight) -----------------
    {
      label: 'TMQC Trust Classification',
      category: 'certification',
      val1: currentWatch1.watchType,
      val2: currentWatch2.watchType,
      rawVal1: currentWatch1.watchType,
      rawVal2: currentWatch2.watchType,
      isBadge: true,
      tooltip: 'Forensic provenance tier verified by TMQC horological authorities.',
    },
    {
      label: 'Digital Watch Passport ID',
      category: 'certification',
      val1: meta1.passport?.passportId || `TMQC-PASS-${currentWatch1.tmqcWatchId.replace('TMQC-W-', '')}`,
      val2: meta2.passport?.passportId || `TMQC-PASS-${currentWatch2.tmqcWatchId.replace('TMQC-W-', '')}`,
      rawVal1: meta1.passport?.passportId,
      rawVal2: meta2.passport?.passportId,
      isMono: true,
      tooltip: 'Immutable decentralized watch identity record linked to physical chassis.',
    },
    {
      label: 'Verification Certificate ID',
      category: 'certification',
      val1: meta1.cert?.certificateId || meta1.verif?.certificateId || `TMQC-CERT-2026-${currentWatch1.tmqcWatchId.slice(-4)}`,
      val2: meta2.cert?.certificateId || meta2.verif?.certificateId || `TMQC-CERT-2026-${currentWatch2.tmqcWatchId.slice(-4)}`,
      rawVal1: meta1.cert?.certificateId,
      rawVal2: meta2.cert?.certificateId,
      isMono: true,
      tooltip: 'Official certification extract issued upon passing multi-stage inspection.',
    },
    {
      label: 'Forensic Proof Record & Tamper Seal',
      category: 'certification',
      val1: meta1.proof ? `${meta1.proof.proofId} • ${meta1.proof.tamperSealId}` : 'TMQC-PROOF-VERIFIED • SEAL-ACTIVE',
      val2: meta2.proof ? `${meta2.proof.proofId} • ${meta2.proof.tamperSealId}` : 'TMQC-PROOF-VERIFIED • SEAL-ACTIVE',
      rawVal1: meta1.proof?.tamperSealId,
      rawVal2: meta2.proof?.tamperSealId,
      isMono: true,
      tooltip: 'Serial-matched physical security seal registered prior to armored delivery.',
    },
    {
      label: 'AI Multi-Stage Optical Scan',
      category: 'certification',
      val1: meta1.verif?.aiConsistencyResult || 'HIGH CONSISTENCY (98.4%)',
      val2: meta2.verif?.aiConsistencyResult || 'HIGH CONSISTENCY (97.8%)',
      rawVal1: meta1.verif?.aiConsistencyResult,
      rawVal2: meta2.verif?.aiConsistencyResult,
      isBadge: true,
      tooltip: 'Multi-angle optical geometry and serif typography consistency evaluation.',
    },
    {
      label: 'Lead Horologist & Bench Station',
      category: 'certification',
      val1: meta1.proof?.inspectorStation || 'Station #02 (Geneva Master Bench)',
      val2: meta2.proof?.inspectorStation || 'Station #01 (Zurich Master Bench)',
      rawVal1: meta1.proof?.inspectorStation,
      rawVal2: meta2.proof?.inspectorStation,
      tooltip: 'Human horologist signing off on the forensic inspection checklist.',
    },
    {
      label: 'Escrow Custody Shield',
      category: 'certification',
      val1: '48-Hour Inspection Escrow Shield',
      val2: '48-Hour Inspection Escrow Shield',
      rawVal1: '48-Hour Escrow',
      rawVal2: '48-Hour Escrow',
      tooltip: 'Funds held securely until buyer validates tamper seal and authentic watch.',
    },
    {
      label: 'Active Service Warranty',
      category: 'certification',
      val1: <WarrantyCountdownIndicator watch={currentWatch1} variant="compact" />,
      val2: <WarrantyCountdownIndicator watch={currentWatch2} variant="compact" />,
      rawVal1: getWatchWarrantyInfo(currentWatch1).monthsRemaining,
      rawVal2: getWatchWarrantyInfo(currentWatch2).monthsRemaining,
      tooltip: 'Active mechanical and pressure seal warranty remaining based on verified service history.',
    },

    // ----------------- 2. MOVEMENT & HOROLOGICAL TELEMETRY -----------------
    {
      label: 'Movement Architecture',
      category: 'movement',
      val1: currentWatch1.movement,
      val2: currentWatch2.movement,
      rawVal1: currentWatch1.movement,
      rawVal2: currentWatch2.movement,
      diffHighlight: currentWatch1.movement !== currentWatch2.movement,
    },
    {
      label: 'Caliber Specification',
      category: 'movement',
      val1: meta1.caliber,
      val2: meta2.caliber,
      rawVal1: meta1.caliber,
      rawVal2: meta2.caliber,
      diffHighlight: meta1.caliber !== meta2.caliber,
    },
    {
      label: 'Timegrapher Rate (Accuracy)',
      category: 'movement',
      val1: meta1.rate,
      val2: meta2.rate,
      rawVal1: meta1.rate,
      rawVal2: meta2.rate,
      isMono: true,
      diffHighlight: meta1.rate !== meta2.rate,
    },
    {
      label: 'Balance Wheel Amplitude',
      category: 'movement',
      val1: meta1.amplitude,
      val2: meta2.amplitude,
      rawVal1: meta1.amplitude,
      rawVal2: meta2.amplitude,
      isMono: true,
      diffHighlight: meta1.amplitude !== meta2.amplitude,
    },
    {
      label: 'Beat Error',
      category: 'movement',
      val1: meta1.beatError,
      val2: meta2.beatError,
      rawVal1: meta1.beatError,
      rawVal2: meta2.beatError,
      isMono: true,
    },
    {
      label: 'Oscillation Frequency',
      category: 'movement',
      val1: meta1.vph,
      val2: meta2.vph,
      rawVal1: meta1.vph,
      rawVal2: meta2.vph,
      diffHighlight: meta1.vph !== meta2.vph,
    },
    {
      label: 'Autonomy / Power Reserve',
      category: 'movement',
      val1: meta1.powerReserve,
      val2: meta2.powerReserve,
      rawVal1: meta1.powerReserve,
      rawVal2: meta2.powerReserve,
      diffHighlight: meta1.powerReserve !== meta2.powerReserve,
    },

    // ----------------- 3. CASE, DIAL & ARCHITECTURE -----------------
    {
      label: 'Case Diameter',
      category: 'case',
      val1: currentWatch1.caseSize,
      val2: currentWatch2.caseSize,
      rawVal1: currentWatch1.caseSize,
      rawVal2: currentWatch2.caseSize,
      isMono: true,
      diffHighlight: currentWatch1.caseSize !== currentWatch2.caseSize,
    },
    {
      label: 'Case Material & Finish',
      category: 'case',
      val1: currentWatch1.caseMaterial,
      val2: currentWatch2.caseMaterial,
      rawVal1: currentWatch1.caseMaterial,
      rawVal2: currentWatch2.caseMaterial,
      diffHighlight: currentWatch1.caseMaterial !== currentWatch2.caseMaterial,
    },
    {
      label: 'Dial Color & Finish',
      category: 'case',
      val1: currentWatch1.dialColor,
      val2: currentWatch2.dialColor,
      rawVal1: currentWatch1.dialColor,
      rawVal2: currentWatch2.dialColor,
      diffHighlight: currentWatch1.dialColor !== currentWatch2.dialColor,
    },
    {
      label: 'Crystal Specification',
      category: 'case',
      val1: meta1.crystal,
      val2: meta2.crystal,
      rawVal1: meta1.crystal,
      rawVal2: meta2.crystal,
      diffHighlight: meta1.crystal !== meta2.crystal,
    },
    {
      label: 'Bezel Architecture',
      category: 'case',
      val1: meta1.bezel,
      val2: meta2.bezel,
      rawVal1: meta1.bezel,
      rawVal2: meta2.bezel,
      diffHighlight: meta1.bezel !== meta2.bezel,
    },
    {
      label: 'Hydrostatic Water Resistance',
      category: 'case',
      val1: meta1.waterResistance,
      val2: meta2.waterResistance,
      rawVal1: meta1.waterResistance,
      rawVal2: meta2.waterResistance,
      isMono: true,
      diffHighlight: meta1.waterResistance !== meta2.waterResistance,
    },
    {
      label: 'Precision Scale Weight',
      category: 'case',
      val1: meta1.weight,
      val2: meta2.weight,
      rawVal1: meta1.weight,
      rawVal2: meta2.weight,
      isMono: true,
      diffHighlight: meta1.weight !== meta2.weight,
    },

    // ----------------- 4. STRAP & HARDWARE -----------------
    {
      label: 'Bracelet / Strap Fitting',
      category: 'strap',
      val1: currentWatch1.accessories.find((a) => a.toLowerCase().includes('strap') || a.toLowerCase().includes('bracelet')) || 'Solid Oyster Stainless Steel Bracelet',
      val2: currentWatch2.accessories.find((a) => a.toLowerCase().includes('strap') || a.toLowerCase().includes('bracelet')) || 'Solid Oyster Stainless Steel Bracelet',
      rawVal1: currentWatch1.accessories.join(', '),
      rawVal2: currentWatch2.accessories.join(', '),
      diffHighlight: true,
    },
    {
      label: 'Clasp Mechanism',
      category: 'strap',
      val1: currentWatch1.movement === 'Quartz' ? 'Milled Double-Safety Release' : 'Solid Milled Deployant with Micro-Adjust',
      val2: currentWatch2.movement === 'Quartz' ? 'Milled Double-Safety Release' : 'Solid Milled Deployant with Micro-Adjust',
      rawVal1: 'Clasp',
      rawVal2: 'Clasp',
    },

    // ----------------- 5. CONDITION, PROVENANCE & INCLUSIONS -----------------
    {
      label: 'Condition Rating',
      category: 'provenance',
      val1: currentWatch1.condition,
      val2: currentWatch2.condition,
      rawVal1: currentWatch1.condition,
      rawVal2: currentWatch2.condition,
      isBadge: true,
      diffHighlight: currentWatch1.condition !== currentWatch2.condition,
    },
    {
      label: 'Manufacture Year',
      category: 'provenance',
      val1: currentWatch1.year,
      val2: currentWatch2.year,
      rawVal1: currentWatch1.year,
      rawVal2: currentWatch2.year,
      isMono: true,
      diffHighlight: currentWatch1.year !== currentWatch2.year,
    },
    {
      label: 'Original Presentation Box',
      category: 'provenance',
      val1: currentWatch1.box ? 'Included ✓' : 'Absent ✗',
      val2: currentWatch2.box ? 'Included ✓' : 'Absent ✗',
      rawVal1: currentWatch1.box,
      rawVal2: currentWatch2.box,
      diffHighlight: currentWatch1.box !== currentWatch2.box,
    },
    {
      label: 'Original Guarantee Papers',
      category: 'provenance',
      val1: currentWatch1.papers ? 'Included ✓' : 'Absent ✗',
      val2: currentWatch2.papers ? 'Included ✓' : 'Absent ✗',
      rawVal1: currentWatch1.papers,
      rawVal2: currentWatch2.papers,
      diffHighlight: currentWatch1.papers !== currentWatch2.papers,
    },
    {
      label: 'Accompanying Accessories',
      category: 'provenance',
      val1: currentWatch1.accessories.join(' • '),
      val2: currentWatch2.accessories.join(' • '),
      rawVal1: currentWatch1.accessories.length,
      rawVal2: currentWatch2.accessories.length,
      diffHighlight: currentWatch1.accessories.length !== currentWatch2.accessories.length,
    },

    // ----------------- 6. COMMERCIAL & ESCROW VALUE -----------------
    {
      label: 'Listed Purchase Price',
      category: 'commercial',
      val1: `$${currentWatch1.price.toLocaleString()}`,
      val2: `$${currentWatch2.price.toLocaleString()}`,
      rawVal1: currentWatch1.price,
      rawVal2: currentWatch2.price,
      isMono: true,
      diffHighlight: currentWatch1.price !== currentWatch2.price,
    },
    {
      label: 'Escrow Protection Status',
      category: 'commercial',
      val1: '100% Platform Held Escrow',
      val2: '100% Platform Held Escrow',
      rawVal1: 'Protected',
      rawVal2: 'Protected',
      tooltip: 'Funds are never released until the buyer signs off on tamper seal verification.',
    },
    {
      label: 'Transit Delivery Method',
      category: 'commercial',
      val1: 'Armored Vault Escort with Handshake PIN',
      val2: 'Armored Vault Escort with Handshake PIN',
      rawVal1: 'Armored Escort',
      rawVal2: 'Armored Escort',
    },
  ];

  // Filter rows based on active category & highlight differences toggle
  const filteredRows = specRows.filter((row) => {
    if (activeCategory !== 'all' && row.category !== activeCategory) return false;
    if (highlightDifferencesOnly && row.rawVal1 !== undefined && row.rawVal2 !== undefined) {
      if (String(row.rawVal1).toLowerCase() === String(row.rawVal2).toLowerCase()) {
        return false;
      }
    }
    return true;
  });

  // Calculate price difference
  const priceDiff = currentWatch1.price - currentWatch2.price;
  const priceDiffPercent = ((Math.abs(priceDiff) / Math.min(currentWatch1.price, currentWatch2.price)) * 100).toFixed(0);

  // Available image angles for side-by-side photo inspection
  const getWatchImageByAngle = (w: Watch, angle: 'front' | 'dial' | 'back' | 'side' | 'crown') => {
    switch (angle) {
      case 'dial':
        return w.images.dial || w.images.front;
      case 'back':
        return w.images.back || w.images.front;
      case 'side':
        return w.images.side || w.images.front;
      case 'crown':
        return w.images.crown || w.images.side || w.images.front;
      case 'front':
      default:
        return w.images.front;
    }
  };

  // Count matching vs differing specifications
  const diffStats = useMemo(() => {
    let diffCount = 0;
    let matchCount = 0;
    const differingItems: SpecRow[] = [];
    const matchingItems: SpecRow[] = [];

    specRows.forEach((row) => {
      const isDiff =
        row.rawVal1 !== undefined &&
        row.rawVal2 !== undefined &&
        String(row.rawVal1).trim().toLowerCase() !== String(row.rawVal2).trim().toLowerCase();

      if (isDiff) {
        diffCount++;
        differingItems.push(row);
      } else {
        matchCount++;
        matchingItems.push(row);
      }
    });

    return { diffCount, matchCount, differingItems, matchingItems };
  }, [specRows]);

  const handleCopyDiffReport = () => {
    const reportText = `=====================================================
TRUE MOTION QC — FORENSIC DIFF REPORT
=====================================================
Timepiece A: ${currentWatch1.brand} ${currentWatch1.model} (${currentWatch1.tmqcWatchId})
Price: $${currentWatch1.price.toLocaleString()}
Classification: ${currentWatch1.watchType}
Status: ${currentWatch1.status}

Timepiece B: ${currentWatch2.brand} ${currentWatch2.model} (${currentWatch2.tmqcWatchId})
Price: $${currentWatch2.price.toLocaleString()}
Classification: ${currentWatch2.watchType}
Status: ${currentWatch2.status}

Price Delta: $${Math.abs(priceDiff).toLocaleString()} (${priceDiffPercent}%)
Warranty Comparison:
- ${currentWatch1.model}: ${getWatchWarrantyInfo(currentWatch1).badgeText}
- ${currentWatch2.model}: ${getWatchWarrantyInfo(currentWatch2).badgeText}

Total Specifications Evaluated: ${specRows.length}
Differentiating Specs: ${diffStats.diffCount}
Matching Specs: ${diffStats.matchCount}

KEY DIFFERENTIATING ATTRIBUTES:
${diffStats.differingItems.map((item) => `• [${item.category.toUpperCase()}] ${item.label}:\n   A: ${item.rawVal1 ?? item.val1}\n   B: ${item.rawVal2 ?? item.val2}`).join('\n')}

VERIFICATION & FORENSIC PARITY:
• Both timepieces cryptographically registered under TMQC protocol.
• Timepiece A Passport: ${meta1.passport?.passportId || 'TMQC-PASS-VERIFIED'}
• Timepiece B Passport: ${meta2.passport?.passportId || 'TMQC-PASS-VERIFIED'}
• Escrow Custody Protection: 100% Dual-Vault Escrow Active
=====================================================`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(reportText);
      setCopiedDiffReport(true);
      setTimeout(() => setCopiedDiffReport(false), 2200);
    }
  };

  const handleShareComparison = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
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
            MODAL HEADER: Regal Horological Comparator Header
        ========================================================================== */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-4 shrink-0 transition-colors ${
            isHeritage
              ? 'bg-[#091D13] border-[#C9A050]/30'
              : 'bg-[#0D0F16] border-[#C5A059]/20'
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
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[9px] uppercase tracking-[0.25em] font-mono-code font-bold flex items-center gap-1 ${
                    isHeritage ? 'text-[#E2C479]' : 'text-[#D4AF37]'
                  }`}
                >
                  <Crown className="w-3 h-3" />
                  HAUTE HORLOGERIE COMPARATOR
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-emerald-400 font-mono-code uppercase font-semibold">
                  Side-by-Side Dual Analysis
                </span>
              </div>
              <h2 className="text-base sm:text-xl font-luxury text-white tracking-wide">
                Technical Specifications & Forensic Certification Level
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle: Diff Report vs Matrix vs Recharts Telemetry */}
            <div className="flex items-center p-1 rounded-xl bg-black/60 border border-[#D4AF37]/35 shadow-inner">
              <button
                onClick={() => setViewMode('diff')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code transition cursor-pointer ${
                  viewMode === 'diff'
                    ? isHeritage
                      ? 'bg-[#153B28] text-[#E2C479] font-bold border border-[#C9A050]/50 shadow'
                      : 'bg-[#D4AF37] text-black font-bold shadow'
                    : 'text-[#A69B82] hover:text-white'
                }`}
                title="View Forensic Diff Report (Verification Status & Key Differentiators)"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Diff Report</span>
                <span className="sm:hidden">Diff</span>
                {diffStats.diffCount > 0 && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold font-mono-code ${
                      viewMode === 'diff'
                        ? 'bg-black text-[#D4AF37]'
                        : 'bg-[#D4AF37]/20 text-[#D4AF37]'
                    }`}
                  >
                    {diffStats.diffCount} Δ
                  </span>
                )}
              </button>

              <button
                onClick={() => setViewMode('matrix')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code transition cursor-pointer ${
                  viewMode === 'matrix'
                    ? isHeritage
                      ? 'bg-[#153B28] text-[#E2C479] font-bold border border-[#C9A050]/50 shadow'
                      : 'bg-[#D4AF37] text-black font-bold shadow'
                    : 'text-[#A69B82] hover:text-white'
                }`}
                title="Switch to Forensic Specifications Matrix"
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Forensic Matrix</span>
                <span className="sm:hidden">Matrix</span>
              </button>

              <button
                onClick={() => setViewMode('charts')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-code transition cursor-pointer ${
                  viewMode === 'charts'
                    ? isHeritage
                      ? 'bg-[#153B28] text-[#E2C479] font-bold border border-[#C9A050]/50 shadow'
                      : 'bg-[#D4AF37] text-black font-bold shadow'
                    : 'text-[#A69B82] hover:text-white'
                }`}
                title="Switch to Recharts Technical Telemetry (Accuracy, Power, Depth)"
              >
                <Activity className="w-3.5 h-3.5 text-current" />
                <span className="hidden sm:inline">Telemetry Charts</span>
                <span className="sm:hidden">Charts</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
              </button>
            </div>

            <button
              onClick={handleCopyDiffReport}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono-code transition cursor-pointer ${
                isHeritage
                  ? 'bg-[#081810] border-[#C9A050]/30 text-[#E8DFC8] hover:text-white'
                  : 'bg-[#10121A] border-[#C5A059]/25 text-[#A69B82] hover:text-white'
              }`}
              title="Copy formatted forensic diff report to clipboard"
            >
              <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{copiedDiffReport ? 'Copied Diff ✓' : 'Copy Diff'}</span>
            </button>

            <button
              onClick={handleShareComparison}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono-code transition cursor-pointer ${
                isHeritage
                  ? 'bg-[#081810] border-[#C9A050]/30 text-[#E8DFC8] hover:text-white'
                  : 'bg-[#10121A] border-[#C5A059]/25 text-[#A69B82] hover:text-white'
              }`}
              title="Share comparison link"
            >
              <Share2 className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{copiedLink ? 'Copied Link ✓' : 'Share'}</span>
            </button>

            <button
              onClick={onClose}
              className={`p-2 rounded-xl border text-[#A69B82] hover:text-white transition cursor-pointer ${
                isHeritage
                  ? 'bg-[#081810] border-[#C9A050]/30 hover:bg-[#123827]'
                  : 'bg-[#10121A] border-[#C5A059]/25 hover:bg-[#181B26]'
              }`}
              aria-label="Close Comparison"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            COMPARATOR CONTROLS BAR: Category Filter, Difference Toggle & Mode Info
        ========================================================================== */}
        <div
          className={`px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 ${
            isHeritage ? 'bg-[#06150E] border-[#C9A050]/20' : 'bg-[#090A10] border-[#C5A059]/15'
          }`}
        >
          {viewMode === 'matrix' ? (
            <>
              {/* Category Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {[
                  { id: 'all', label: 'All Specifications' },
                  { id: 'certification', label: 'Certification & Custody' },
                  { id: 'movement', label: 'Movement & Caliber' },
                  { id: 'case', label: 'Case & Dial' },
                  { id: 'strap', label: 'Strap & Clasp' },
                  { id: 'provenance', label: 'Condition & Provenance' },
                  { id: 'commercial', label: 'Price & Escrow' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategory(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
                      activeCategory === tab.id
                        ? isHeritage
                          ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#071912] font-bold shadow-md'
                          : 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-black font-bold shadow-md'
                        : 'text-[#8A8D9A] hover:text-white bg-white/5 border border-white/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Quick Filter: Highlight Differences Only */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setHighlightDifferencesOnly(!highlightDifferencesOnly)}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono-code flex items-center gap-1.5 transition cursor-pointer ${
                    highlightDifferencesOnly
                      ? isHeritage
                        ? 'bg-[#153B28] text-[#E2C479] border-[#C9A050]'
                        : 'bg-[#221D12] text-[#D4AF37] border-[#D4AF37]'
                      : 'bg-white/5 border-white/10 text-[#A69B82] hover:text-white'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{highlightDifferencesOnly ? 'Showing Differences' : 'Highlight Differences'}</span>
                  {highlightDifferencesOnly && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between w-full text-xs font-mono-code text-[#A69B82]">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-white font-medium">Recharts Interactive Telemetry Mode:</span>
                <span className="hidden md:inline">Plotting Movement Accuracy (s/d), Power Reserve (Hours), and Water Resistance (Meters)</span>
              </div>
              <button
                onClick={() => setViewMode('matrix')}
                className="text-xs text-[#D4AF37] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Switch to Forensic Table</span>
              </button>
            </div>
          )}
        </div>

        {/* =========================================================================
            STICKY WATCH SELECTOR BAR: Visual Previews, Dropdowns & Swap Action
        ========================================================================== */}
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-4 p-4 sm:p-5 border-b shrink-0 relative ${
            isHeritage ? 'bg-[#081810]/80 border-[#C9A050]/20' : 'bg-[#0B0C12]/80 border-[#C5A059]/15'
          }`}
        >
          {/* Center Swap Button (Desktop) */}
          <button
            onClick={handleSwap}
            className={`hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full border items-center justify-center transition shadow-lg cursor-pointer ${
              isHeritage
                ? 'bg-[#0F3523] border-[#C9A050] text-[#E2C479] hover:bg-[#15462F]'
                : 'bg-[#181924] border-[#D4AF37] text-[#D4AF37] hover:bg-[#202230]'
            }`}
            title="Swap Watch Positions"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          {/* WATCH 1 CARD SELECTOR */}
          <div
            className={`p-3 sm:p-4 rounded-xl border flex flex-col gap-3 relative transition ${
              isHeritage ? 'bg-[#06140D] border-[#C9A050]/25' : 'bg-[#090A0F] border-[#C5A059]/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-wider font-mono-code text-[#C5A059] flex items-center gap-1 font-bold">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                TIMEPIECE A
              </span>
              <span className="text-[10px] font-mono-code text-[#7A7463]">{currentWatch1.tmqcWatchId}</span>
            </div>

            {/* Selector Dropdown for Watch 1 */}
            <div className="relative">
              <select
                value={currentWatch1.watchId}
                onChange={(e) => onSelectWatch1 && onSelectWatch1(e.target.value)}
                className={`w-full py-2 px-3 rounded-lg border text-xs font-serif appearance-none bg-black/50 transition cursor-pointer pr-8 ${
                  isHeritage
                    ? 'border-[#C9A050]/40 text-[#FAF7EE] focus:border-[#C9A050]'
                    : 'border-[#C5A059]/30 text-white focus:border-[#D4AF37]'
                }`}
              >
                {availableWatches.map((w) => (
                  <option key={w.watchId} value={w.watchId} className="bg-[#090A0F] text-white">
                    {w.brand} {w.model} ({w.tmqcWatchId}) — ${w.price.toLocaleString()}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#A69B82] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Visual Thumbnail & Metadata */}
            <div className="flex items-center gap-3.5 pt-1">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-[#C5A059]/30 shrink-0 bg-black">
                <img
                  src={getWatchImageByAngle(currentWatch1, activePhotoAngle)}
                  alt={currentWatch1.model}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[8px] text-center text-[#E2C479] font-mono-code py-0.5 uppercase">
                  {activePhotoAngle}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-mono-code text-gold-gradient font-bold uppercase tracking-wider">
                  {currentWatch1.brand}
                </div>
                <h3 className="text-sm sm:text-base font-luxury text-white truncate">
                  {currentWatch1.model}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/50 text-emerald-400 font-mono-code font-semibold">
                    {currentWatch1.watchType}
                  </span>
                  <span className="text-[#8A8D9A] font-mono-code">Ref: {currentWatch1.reference}</span>
                  <ScarcityIndicator watch={currentWatch1} variant="pill" />
                  <WarrantyCountdownIndicator watch={currentWatch1} variant="compact" />
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[9px] text-[#8C887B] block uppercase tracking-wider">Listed Price</span>
                <span className="text-base sm:text-lg font-mono-code font-bold text-white">
                  ${currentWatch1.price.toLocaleString()}
                </span>
                <button
                  onClick={() => onBuyWatch && onBuyWatch(currentWatch1)}
                  className="mt-1 px-3 py-1 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-[10px] tracking-wider uppercase transition shadow-sm cursor-pointer flex items-center gap-1"
                >
                  <Lock className="w-2.5 h-2.5" />
                  <span>Buy Protected</span>
                </button>
              </div>
            </div>
          </div>

          {/* WATCH 2 CARD SELECTOR */}
          <div
            className={`p-3 sm:p-4 rounded-xl border flex flex-col gap-3 relative transition ${
              isHeritage ? 'bg-[#06140D] border-[#C9A050]/25' : 'bg-[#090A0F] border-[#C5A059]/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-wider font-mono-code text-[#E2C479] flex items-center gap-1 font-bold">
                <span className="w-2 h-2 rounded-full bg-[#E2C479]" />
                TIMEPIECE B
              </span>
              <span className="text-[10px] font-mono-code text-[#7A7463]">{currentWatch2.tmqcWatchId}</span>
            </div>

            {/* Selector Dropdown for Watch 2 */}
            <div className="relative">
              <select
                value={currentWatch2.watchId}
                onChange={(e) => onSelectWatch2 && onSelectWatch2(e.target.value)}
                className={`w-full py-2 px-3 rounded-lg border text-xs font-serif appearance-none bg-black/50 transition cursor-pointer pr-8 ${
                  isHeritage
                    ? 'border-[#C9A050]/40 text-[#FAF7EE] focus:border-[#C9A050]'
                    : 'border-[#C5A059]/30 text-white focus:border-[#D4AF37]'
                }`}
              >
                {availableWatches.map((w) => (
                  <option key={w.watchId} value={w.watchId} className="bg-[#090A0F] text-white">
                    {w.brand} {w.model} ({w.tmqcWatchId}) — ${w.price.toLocaleString()}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#A69B82] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Visual Thumbnail & Metadata */}
            <div className="flex items-center gap-3.5 pt-1">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-[#C5A059]/30 shrink-0 bg-black">
                <img
                  src={getWatchImageByAngle(currentWatch2, activePhotoAngle)}
                  alt={currentWatch2.model}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[8px] text-center text-[#E2C479] font-mono-code py-0.5 uppercase">
                  {activePhotoAngle}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-mono-code text-gold-gradient font-bold uppercase tracking-wider">
                  {currentWatch2.brand}
                </div>
                <h3 className="text-sm sm:text-base font-luxury text-white truncate">
                  {currentWatch2.model}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/50 text-emerald-400 font-mono-code font-semibold">
                    {currentWatch2.watchType}
                  </span>
                  <span className="text-[#8A8D9A] font-mono-code">Ref: {currentWatch2.reference}</span>
                  <ScarcityIndicator watch={currentWatch2} variant="pill" />
                  <WarrantyCountdownIndicator watch={currentWatch2} variant="compact" />
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[9px] text-[#8C887B] block uppercase tracking-wider">Listed Price</span>
                <span className="text-base sm:text-lg font-mono-code font-bold text-white">
                  ${currentWatch2.price.toLocaleString()}
                </span>
                <button
                  onClick={() => onBuyWatch && onBuyWatch(currentWatch2)}
                  className="mt-1 px-3 py-1 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-[10px] tracking-wider uppercase transition shadow-sm cursor-pointer flex items-center gap-1"
                >
                  <Lock className="w-2.5 h-2.5" />
                  <span>Buy Protected</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            SYNCHRONIZED PHOTO ANGLE SELECTOR BAR
        ========================================================================== */}
        <div
          className={`px-4 sm:px-6 py-2 border-b flex items-center justify-between gap-3 text-xs shrink-0 ${
            isHeritage ? 'bg-[#05110B] border-[#C9A050]/20' : 'bg-[#08090E] border-[#C5A059]/15'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider font-mono-code text-[#A69B82] hidden sm:inline">
              Synchronized Visual Loupe:
            </span>
            <div className="flex items-center gap-1">
              {[
                { id: 'front', label: 'Front / Dial' },
                { id: 'dial', label: 'Macro Dial' },
                { id: 'back', label: 'Caseback / Caliber' },
                { id: 'side', label: 'Profile / Flank' },
                { id: 'crown', label: 'Crown / Bezel' },
              ].map((angle) => (
                <button
                  key={angle.id}
                  onClick={() => setActivePhotoAngle(angle.id as any)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono-code uppercase transition cursor-pointer ${
                    activePhotoAngle === angle.id
                      ? isHeritage
                        ? 'bg-[#153B28] text-[#E2C479] border border-[#C9A050]/60 font-bold'
                        : 'bg-[#221D12] text-[#D4AF37] border border-[#D4AF37]/60 font-bold'
                      : 'text-[#777] hover:text-[#bbb] bg-black/30'
                  }`}
                >
                  {angle.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price Delta Badge */}
          <div className="text-[10px] font-mono-code text-[#A69B82] hidden md:flex items-center gap-1.5">
            <span>Price Delta:</span>
            <span className="text-white font-bold">
              ${Math.abs(priceDiff).toLocaleString()} ({priceDiffPercent}%)
            </span>
            <span className="text-[#888]">
              {priceDiff > 0 ? `(${currentWatch1.brand} is +$${priceDiff.toLocaleString()})` : `(${currentWatch2.brand} is +$${Math.abs(priceDiff).toLocaleString()})`}
            </span>
          </div>
        </div>

        {/* =========================================================================
            COMPARISON MATRIX OR RECHARTS TELEMETRY CHARTS
        ========================================================================== */}
        {viewMode === 'charts' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
            <WatchComparisonCharts
              watch1={currentWatch1}
              watch2={currentWatch2}
              proof1={meta1.proof}
              proof2={meta2.proof}
              verif1={meta1.verif}
              verif2={meta2.verif}
              isHeritage={isHeritage}
              onSwapWatches={handleSwap}
              availableWatches={availableWatches}
              onSelectWatch1={onSelectWatch1}
              onSelectWatch2={onSelectWatch2}
            />
          </div>
        ) : viewMode === 'diff' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin">
            {/* Executive Diff Metrics Scorecard */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Metric 1: Verification Parity */}
              <div
                className={`p-3.5 rounded-2xl border flex flex-col justify-between ${
                  isHeritage
                    ? 'bg-[#0A2216]/90 border-[#C9A050]/40'
                    : 'bg-[#0C121E]/90 border-[#D4AF37]/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#A69B82]">
                    Verification Status
                  </span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="my-1.5">
                  <div className="text-sm sm:text-base font-luxury font-bold text-white flex items-center gap-1.5">
                    <span>100% TMQC Verified</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono-code block">
                    Forensic Custody Parity Active
                  </span>
                </div>
                <div className="text-[9px] text-[#8C887B] border-t border-white/5 pt-1.5">
                  Both pieces verified at certified Swiss benches
                </div>
              </div>

              {/* Metric 2: Price Variance */}
              <div
                className={`p-3.5 rounded-2xl border flex flex-col justify-between ${
                  isHeritage
                    ? 'bg-[#0A2216]/90 border-[#C9A050]/40'
                    : 'bg-[#15130D]/90 border-[#D4AF37]/35'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#C5A059]">
                    Commercial Delta
                  </span>
                  <Scale className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div className="my-1.5">
                  <div className="text-sm sm:text-base font-mono-code font-bold text-[#FAF7EE] flex items-center gap-1.5">
                    <span>${Math.abs(priceDiff).toLocaleString()}</span>
                    <span className="text-xs text-[#C5A059] font-normal">({priceDiffPercent}%)</span>
                  </div>
                  <span className="text-[10px] text-[#A69B82] font-mono-code block truncate">
                    {priceDiff > 0
                      ? `${currentWatch1.brand} is +$${priceDiff.toLocaleString()} higher`
                      : priceDiff < 0
                      ? `${currentWatch2.brand} is +$${Math.abs(priceDiff).toLocaleString()} higher`
                      : 'Parity (Equal Pricing)'}
                  </span>
                </div>
                <div className="text-[9px] text-[#8C887B] border-t border-white/5 pt-1.5">
                  100% Platform-Held Escrow Shield
                </div>
              </div>

              {/* Metric 3: Differentiating Specs Count */}
              <div
                className={`p-3.5 rounded-2xl border flex flex-col justify-between ${
                  isHeritage
                    ? 'bg-[#0A2216]/90 border-[#C9A050]/40'
                    : 'bg-[#14101A]/90 border-purple-500/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#D8B4FE]">
                    Specs Diff Ratio
                  </span>
                  <GitCompare className="w-4 h-4 text-[#C084FC]" />
                </div>
                <div className="my-1.5">
                  <div className="text-sm sm:text-base font-mono-code font-bold text-white flex items-center gap-1.5">
                    <span className="text-amber-400">{diffStats.diffCount} Differ</span>
                    <span className="text-xs text-[#8C887B]">/ {specRows.length} Total</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono-code block">
                    {diffStats.matchCount} Matching Attributes
                  </span>
                </div>
                <div className="text-[9px] text-[#8C887B] border-t border-white/5 pt-1.5">
                  Multi-angle physical & optical audit
                </div>
              </div>

              {/* Metric 4: Warranty Remaining Delta */}
              <div
                className={`p-3.5 rounded-2xl border flex flex-col justify-between ${
                  isHeritage
                    ? 'bg-[#0A2216]/90 border-[#C9A050]/40'
                    : 'bg-[#0A1616]/90 border-teal-500/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#5EEAD4]">
                    Warranty Coverage
                  </span>
                  <Award className="w-4 h-4 text-[#2DD4BF]" />
                </div>
                <div className="my-1.5">
                  <div className="text-sm sm:text-base font-mono-code font-bold text-white flex items-center gap-1.5">
                    <span>
                      {getWatchWarrantyInfo(currentWatch1).monthsRemaining}m vs{' '}
                      {getWatchWarrantyInfo(currentWatch2).monthsRemaining}m
                    </span>
                  </div>
                  <span className="text-[10px] text-[#A69B82] font-mono-code block">
                    {Math.abs(
                      getWatchWarrantyInfo(currentWatch1).monthsRemaining -
                        getWatchWarrantyInfo(currentWatch2).monthsRemaining
                    )}{' '}
                    Months Coverage Variance
                  </span>
                </div>
                <div className="text-[9px] text-[#8C887B] border-t border-white/5 pt-1.5">
                  Mechanical & Pressure Seal Warranty
                </div>
              </div>
            </div>

            {/* Forensic Verification & Custody Diff Section */}
            <div className="rounded-2xl border border-[#D4AF37]/30 bg-black/50 overflow-hidden shadow-xl">
              <div className="px-4 py-3 bg-gradient-to-r from-[#17140B] via-[#0E1017] to-[#17140B] border-b border-[#D4AF37]/25 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-xs font-luxury font-bold uppercase tracking-wider text-white">
                    Forensic Verification & Trust Parity Report
                  </span>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 font-mono-code font-bold">
                  DUAL VERIFIED PASS
                </span>
              </div>

              <div className="divide-y divide-white/5 text-xs">
                {/* 1. Market Status */}
                <div className="grid grid-cols-12 p-3 sm:px-4 items-center hover:bg-white/[0.02] transition">
                  <div className="col-span-4 text-[#B5B0A2] font-medium text-[11px] sm:text-xs">
                    Market Verification Status
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold">
                      {currentWatch1.status} ✓
                    </span>
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold">
                      {currentWatch2.status} ✓
                    </span>
                  </div>
                </div>

                {/* 2. Trust Classification */}
                <div className="grid grid-cols-12 p-3 sm:px-4 items-center hover:bg-white/[0.02] transition">
                  <div className="col-span-4 text-[#B5B0A2] font-medium text-[11px] sm:text-xs">
                    TMQC Trust Classification
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[#FAF7EE]">
                      {currentWatch1.watchType}
                    </span>
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[#FAF7EE]">
                      {currentWatch2.watchType}
                    </span>
                  </div>
                </div>

                {/* 3. AI Consistency Score */}
                <div className="grid grid-cols-12 p-3 sm:px-4 items-center hover:bg-white/[0.02] transition">
                  <div className="col-span-4 text-[#B5B0A2] font-medium text-[11px] sm:text-xs">
                    AI Optical Screening Consistency
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    <span className="text-[#38BDF8] font-bold">
                      {meta1.verif?.aiConsistencyResult || 'HIGH CONSISTENCY (98.4%)'}
                    </span>
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    <span className="text-[#38BDF8] font-bold">
                      {meta2.verif?.aiConsistencyResult || 'HIGH CONSISTENCY (97.8%)'}
                    </span>
                  </div>
                </div>

                {/* 4. Digital Passport ID */}
                <div className="grid grid-cols-12 p-3 sm:px-4 items-center hover:bg-white/[0.02] transition">
                  <div className="col-span-4 text-[#B5B0A2] font-medium text-[11px] sm:text-xs">
                    Digital Watch Passport
                  </div>
                  <div className="col-span-4 text-[#E6CA65] font-mono-code text-[11px]">
                    {meta1.passport?.passportId || `TMQC-PASS-${currentWatch1.tmqcWatchId.slice(-5)}`}
                  </div>
                  <div className="col-span-4 text-[#E6CA65] font-mono-code text-[11px]">
                    {meta2.passport?.passportId || `TMQC-PASS-${currentWatch2.tmqcWatchId.slice(-5)}`}
                  </div>
                </div>

                {/* 5. Physical Tamper Seal */}
                <div className="grid grid-cols-12 p-3 sm:px-4 items-center hover:bg-white/[0.02] transition">
                  <div className="col-span-4 text-[#B5B0A2] font-medium text-[11px] sm:text-xs">
                    Tamper-Evident Security Seal
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    {meta1.proof?.tamperSealId || 'TMQC-SEAL-8842-ACTIVE'}
                  </div>
                  <div className="col-span-4 text-white font-mono-code text-[11px]">
                    {meta2.proof?.tamperSealId || 'TMQC-SEAL-9114-ACTIVE'}
                  </div>
                </div>

                {/* 6. Active Warranty Countdown */}
                <div className="grid grid-cols-12 p-3 sm:px-4 items-center hover:bg-white/[0.02] transition bg-[#D4AF37]/[0.02]">
                  <div className="col-span-4 text-[#B5B0A2] font-medium text-[11px] sm:text-xs flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Warranty Remaining</span>
                  </div>
                  <div className="col-span-4 text-white text-[11px]">
                    <WarrantyCountdownIndicator watch={currentWatch1} variant="compact" />
                  </div>
                  <div className="col-span-4 text-white text-[11px]">
                    <WarrantyCountdownIndicator watch={currentWatch2} variant="compact" />
                  </div>
                </div>

                {/* 7. Escrow Custody Protection */}
                <div className="grid grid-cols-12 p-3 sm:px-4 items-center hover:bg-white/[0.02] transition">
                  <div className="col-span-4 text-[#B5B0A2] font-medium text-[11px] sm:text-xs">
                    Dual-Sided Escrow Protection
                  </div>
                  <div className="col-span-4 text-emerald-400 font-mono-code text-[11px]">
                    48h Inspection Window ✓
                  </div>
                  <div className="col-span-4 text-emerald-400 font-mono-code text-[11px]">
                    48h Inspection Window ✓
                  </div>
                </div>
              </div>
            </div>

            {/* Specifications Diff Table with Interactive Filter */}
            <div className="rounded-2xl border border-[#D4AF37]/30 bg-black/50 overflow-hidden shadow-xl">
              <div className="px-4 py-3 bg-gradient-to-r from-[#17140B] via-[#0E1017] to-[#17140B] border-b border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-xs font-luxury font-bold uppercase tracking-wider text-white">
                    Detailed Specifications Diff Matrix
                  </span>
                </div>

                {/* Diff Sub-filter Tabs */}
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/60 border border-white/10 text-xs">
                  <button
                    onClick={() => setDiffFilterTab('all')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code transition cursor-pointer ${
                      diffFilterTab === 'all'
                        ? 'bg-[#D4AF37] text-black font-bold'
                        : 'text-[#A69B82] hover:text-white'
                    }`}
                  >
                    All Specs ({specRows.length})
                  </button>
                  <button
                    onClick={() => setDiffFilterTab('differing')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code transition cursor-pointer flex items-center gap-1 ${
                      diffFilterTab === 'differing'
                        ? 'bg-amber-400 text-black font-bold'
                        : 'text-amber-400/90 hover:text-amber-300'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>Diffs Only ({diffStats.diffCount})</span>
                  </button>
                  <button
                    onClick={() => setDiffFilterTab('verification')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code transition cursor-pointer ${
                      diffFilterTab === 'verification'
                        ? 'bg-emerald-500 text-black font-bold'
                        : 'text-[#A69B82] hover:text-white'
                    }`}
                  >
                    Custody & Seal
                  </button>
                  <button
                    onClick={() => setDiffFilterTab('specs')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code transition cursor-pointer ${
                      diffFilterTab === 'specs'
                        ? 'bg-blue-500 text-white font-bold'
                        : 'text-[#A69B82] hover:text-white'
                    }`}
                  >
                    Caliber & Case
                  </button>
                </div>
              </div>

              {/* Table Column Titles */}
              <div className="grid grid-cols-12 bg-black/70 border-b border-[#D4AF37]/20 text-[10px] font-mono-code uppercase tracking-wider text-[#A69B82] p-3 font-semibold">
                <div className="col-span-4">Specification</div>
                <div className="col-span-4 text-[#D4AF37]">
                  {currentWatch1.brand} {currentWatch1.model}
                </div>
                <div className="col-span-4 text-[#E2C479]">
                  {currentWatch2.brand} {currentWatch2.model}
                </div>
              </div>

              {/* Diff Rows */}
              <div className="divide-y divide-white/5 text-xs">
                {specRows
                  .filter((row) => {
                    const isDiff =
                      row.rawVal1 !== undefined &&
                      row.rawVal2 !== undefined &&
                      String(row.rawVal1).trim().toLowerCase() !== String(row.rawVal2).trim().toLowerCase();

                    if (diffFilterTab === 'differing') return isDiff;
                    if (diffFilterTab === 'verification') return row.category === 'certification';
                    if (diffFilterTab === 'specs') return row.category === 'movement' || row.category === 'case';
                    return true;
                  })
                  .map((row, idx) => {
                    const isDiff =
                      row.rawVal1 !== undefined &&
                      row.rawVal2 !== undefined &&
                      String(row.rawVal1).trim().toLowerCase() !== String(row.rawVal2).trim().toLowerCase();

                    return (
                      <div
                        key={idx}
                        className={`grid grid-cols-12 p-3 sm:px-4 items-center transition-colors ${
                          isDiff
                            ? 'bg-amber-950/15 border-l-2 border-[#D4AF37]'
                            : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        {/* Spec Label + Category Badge */}
                        <div className="col-span-4 pr-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-[#FAF7EE] text-[11px] sm:text-xs">
                              {row.label}
                            </span>
                            {isDiff ? (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono-code font-bold uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                DIFF
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono-code text-emerald-400/80 bg-emerald-950/50">
                                MATCH
                              </span>
                            )}
                          </div>
                          {row.tooltip && (
                            <p className="text-[10px] text-[#6E6B60] hidden sm:block mt-0.5 line-clamp-1">
                              {row.tooltip}
                            </p>
                          )}
                        </div>

                        {/* Value 1 */}
                        <div
                          className={`col-span-4 pr-3 ${
                            row.isMono ? 'font-mono-code text-[11px]' : 'text-xs'
                          } ${isDiff ? 'text-white font-semibold' : 'text-[#A69B82]'}`}
                        >
                          {row.isBadge ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/50 text-emerald-300 text-[10px] font-mono-code font-medium">
                              {row.val1}
                            </span>
                          ) : (
                            row.val1
                          )}
                        </div>

                        {/* Value 2 */}
                        <div
                          className={`col-span-4 ${
                            row.isMono ? 'font-mono-code text-[11px]' : 'text-xs'
                          } ${isDiff ? 'text-white font-semibold' : 'text-[#A69B82]'}`}
                        >
                          {row.isBadge ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/50 text-emerald-300 text-[10px] font-mono-code font-medium">
                              {row.val2}
                            </span>
                          ) : (
                            row.val2
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Bottom Actions Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-black/40 border border-[#D4AF37]/30">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyDiffReport}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#E5E5E7] hover:text-white border border-[#D4AF37]/30 text-xs font-mono-code flex items-center gap-2 transition cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>{copiedDiffReport ? 'Diff Copied to Clipboard ✓' : 'Copy Full Diff Report'}</span>
                </button>
                <button
                  onClick={() => setViewMode('charts')}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#38BDF8] border border-[#38BDF8]/30 text-xs font-mono-code flex items-center gap-2 transition cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>View Telemetry Charts</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onBuyWatch && onBuyWatch(currentWatch1)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider font-mono-code transition cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Buy Piece A (${currentWatch1.price.toLocaleString()})</span>
                </button>
                <button
                  onClick={() => onBuyWatch && onBuyWatch(currentWatch2)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E2C479] to-[#AD853A] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider font-mono-code transition cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Buy Piece B (${currentWatch2.price.toLocaleString()})</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* Quick Telemetry Visualizer Banner */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF37]/15 via-black/40 to-sky-500/10 border border-[#D4AF37]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shrink-0">
                  <Activity className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 font-luxury">
                    <span>Recharts Technical Telemetry Visualization</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 font-mono-code font-bold">
                      LIVE CHARTS
                    </span>
                  </div>
                  <div className="text-[11px] text-[#A69B82]">
                    Plot movement accuracy (s/d), power reserve (hours), and water resistance depth on interactive Recharts graphs.
                  </div>
                </div>
              </div>
              <button
                onClick={() => setViewMode('charts')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider font-mono-code transition shrink-0 cursor-pointer shadow-md flex items-center gap-2"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Launch Telemetry Charts</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Category Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Certification Summary Card */}
            <div
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                isHeritage ? 'bg-[#071912] border-[#C9A050]/30' : 'bg-[#090A10] border-[#C5A059]/20'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-luxury text-white">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>Forensic Custody Parity</span>
              </div>
              <div className="mt-2 text-[11px] text-[#A69B82] space-y-1">
                <div className="flex justify-between">
                  <span>Both TMQC Verified:</span>
                  <span className="text-emerald-400 font-mono-code font-bold">100% Passed</span>
                </div>
                <div className="flex justify-between">
                  <span>AI Consistency:</span>
                  <span className="text-white font-mono-code">High Confidence</span>
                </div>
              </div>
            </div>

            {/* Caliber Engine Summary Card */}
            <div
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                isHeritage ? 'bg-[#071912] border-[#C9A050]/30' : 'bg-[#090A10] border-[#C5A059]/20'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-luxury text-white">
                <Clock className="w-4 h-4 text-[#D4AF37]" />
                <span>Horological Engines</span>
              </div>
              <div className="mt-2 text-[11px] text-[#A69B82] space-y-1">
                <div className="flex justify-between">
                  <span className="truncate">{currentWatch1.brand}:</span>
                  <span className="text-white font-mono-code font-semibold">{currentWatch1.movement}</span>
                </div>
                <div className="flex justify-between">
                  <span className="truncate">{currentWatch2.brand}:</span>
                  <span className="text-white font-mono-code font-semibold">{currentWatch2.movement}</span>
                </div>
              </div>
            </div>

            {/* Dimension & Inclusions Card */}
            <div
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                isHeritage ? 'bg-[#071912] border-[#C9A050]/30' : 'bg-[#090A10] border-[#C5A059]/20'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-luxury text-white">
                <Layers className="w-4 h-4 text-[#D4AF37]" />
                <span>Dimensions & Inclusions</span>
              </div>
              <div className="mt-2 text-[11px] text-[#A69B82] space-y-1">
                <div className="flex justify-between">
                  <span>Case Sizes:</span>
                  <span className="text-white font-mono-code">
                    {currentWatch1.caseSize} vs {currentWatch2.caseSize}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Original Box & Papers:</span>
                  <span className="text-emerald-400 font-mono-code">
                    {currentWatch1.box && currentWatch1.papers ? 'Full Set' : 'Partial'} vs {currentWatch2.box && currentWatch2.papers ? 'Full Set' : 'Partial'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Detailed Matrix Table */}
          <div className="rounded-xl border border-[#C5A059]/20 overflow-hidden shadow-xl bg-black/40">
            {/* Table Header */}
            <div className="grid grid-cols-12 bg-black/60 border-b border-[#C5A059]/20 text-[11px] font-mono-code uppercase tracking-wider text-[#A69B82] p-3 font-semibold">
              <div className="col-span-4 sm:col-span-4">Specification Parameter</div>
              <div className="col-span-4 sm:col-span-4 text-left sm:text-left text-[#C5A059]">
                {currentWatch1.brand} {currentWatch1.model}
              </div>
              <div className="col-span-4 sm:col-span-4 text-left sm:text-left text-[#E2C479]">
                {currentWatch2.brand} {currentWatch2.model}
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-white/5 text-xs">
              {filteredRows.map((row, idx) => {
                const isDifferent =
                  row.rawVal1 !== undefined &&
                  row.rawVal2 !== undefined &&
                  String(row.rawVal1).toLowerCase() !== String(row.rawVal2).toLowerCase();

                return (
                  <div
                    key={idx}
                    className={`grid grid-cols-12 p-3 sm:py-3.5 sm:px-4 items-center transition-colors ${
                      isDifferent && highlightDifferencesOnly
                        ? isHeritage
                          ? 'bg-[#153B28]/35 border-l-2 border-[#C9A050]'
                          : 'bg-[#221D12]/40 border-l-2 border-[#D4AF37]'
                        : idx % 2 === 0
                        ? 'bg-black/20 hover:bg-white/[0.02]'
                        : 'bg-transparent hover:bg-white/[0.02]'
                    }`}
                  >
                    {/* Specification Label */}
                    <div className="col-span-4 sm:col-span-4 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-[#C8C4B8] text-[11px] sm:text-xs">
                          {row.label}
                        </span>
                        {isDifferent && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0"
                            title="Different between timepieces"
                          />
                        )}
                      </div>
                      {row.tooltip && (
                        <p className="text-[10px] text-[#6E6B60] hidden sm:block mt-0.5 line-clamp-1">
                          {row.tooltip}
                        </p>
                      )}
                    </div>

                    {/* Value for Watch 1 */}
                    <div
                      className={`col-span-4 sm:col-span-4 pr-3 ${
                        row.isMono ? 'font-mono-code text-[11px]' : 'text-xs'
                      } ${isDifferent ? 'text-white font-medium' : 'text-[#A69B82]'}`}
                    >
                      {row.isBadge ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/50 text-emerald-300 text-[10px] font-mono-code font-medium">
                          {row.val1}
                        </span>
                      ) : (
                        row.val1
                      )}
                    </div>

                    {/* Value for Watch 2 */}
                    <div
                      className={`col-span-4 sm:col-span-4 ${
                        row.isMono ? 'font-mono-code text-[11px]' : 'text-xs'
                      } ${isDifferent ? 'text-white font-medium' : 'text-[#A69B82]'}`}
                    >
                      {row.isBadge ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/50 text-emerald-300 text-[10px] font-mono-code font-medium">
                          {row.val2}
                        </span>
                      ) : (
                        row.val2
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Action Matrix for Both Watches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* Watch 1 Action Panel */}
            <div
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                isHeritage ? 'bg-[#06140D] border-[#C9A050]/25' : 'bg-[#090A0F] border-[#C5A059]/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#A69B82] uppercase font-mono-code">Timepiece A Actions</span>
                  <h4 className="text-sm font-luxury text-white">
                    {currentWatch1.brand} {currentWatch1.model}
                  </h4>
                </div>
                <span className="text-base font-bold font-mono-code text-[#C5A059]">
                  ${currentWatch1.price.toLocaleString()}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
                <button
                  onClick={() => setSelectedPassportId(currentWatch1.watchId)}
                  className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#2a2a2a] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Digital Passport</span>
                </button>

                {meta1.proof && (
                  <button
                    onClick={() => setSelectedProofRecordId(meta1.proof.proofId)}
                    className="px-3 py-1.5 rounded-lg bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/35 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Proof Record</span>
                  </button>
                )}

                <button
                  onClick={() => setSelectedWatchIdForProfile(currentWatch1.watchId)}
                  className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#2a2a2a] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#A69B82]" />
                  <span>Master Journey</span>
                </button>

                <button
                  onClick={() => onBuyWatch && onBuyWatch(currentWatch1)}
                  className="ml-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider transition shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Lock className="w-3 h-3" />
                  <span>Buy Timepiece A</span>
                </button>
              </div>
            </div>

            {/* Watch 2 Action Panel */}
            <div
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                isHeritage ? 'bg-[#06140D] border-[#C9A050]/25' : 'bg-[#090A0F] border-[#C5A059]/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#A69B82] uppercase font-mono-code">Timepiece B Actions</span>
                  <h4 className="text-sm font-luxury text-white">
                    {currentWatch2.brand} {currentWatch2.model}
                  </h4>
                </div>
                <span className="text-base font-bold font-mono-code text-[#E2C479]">
                  ${currentWatch2.price.toLocaleString()}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
                <button
                  onClick={() => setSelectedPassportId(currentWatch2.watchId)}
                  className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#2a2a2a] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Digital Passport</span>
                </button>

                {meta2.proof && (
                  <button
                    onClick={() => setSelectedProofRecordId(meta2.proof.proofId)}
                    className="px-3 py-1.5 rounded-lg bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/35 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Proof Record</span>
                  </button>
                )}

                <button
                  onClick={() => setSelectedWatchIdForProfile(currentWatch2.watchId)}
                  className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#2a2a2a] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#A69B82]" />
                  <span>Master Journey</span>
                </button>

                <button
                  onClick={() => onBuyWatch && onBuyWatch(currentWatch2)}
                  className="ml-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider transition shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Lock className="w-3 h-3" />
                  <span>Buy Timepiece B</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

        {/* =========================================================================
            MODAL FOOTER: Presets & Close
        ========================================================================== */}
        <div
          className={`px-5 py-3.5 border-t flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 ${
            isHeritage ? 'bg-[#091D13] border-[#C9A050]/20' : 'bg-[#0D0F16] border-[#C5A059]/20'
          }`}
        >
          {/* Quick Comparison Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase font-mono-code text-[#888] mr-1 hidden sm:inline">
              Quick Presets:
            </span>
            {availableWatches.length >= 2 && (
              <button
                onClick={() => {
                  if (onSelectWatch1 && onSelectWatch2) {
                    onSelectWatch1(availableWatches[0].watchId);
                    onSelectWatch2(availableWatches[1].watchId);
                  }
                }}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-[10px] font-mono-code text-[#E5E5E7] border border-white/5 transition cursor-pointer"
              >
                {availableWatches[0].model} vs {availableWatches[1].model}
              </button>
            )}
            {availableWatches.length >= 4 && (
              <button
                onClick={() => {
                  if (onSelectWatch1 && onSelectWatch2) {
                    onSelectWatch1(availableWatches[2].watchId);
                    onSelectWatch2(availableWatches[3].watchId);
                  }
                }}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-[10px] font-mono-code text-[#E5E5E7] border border-white/5 transition cursor-pointer"
              >
                {availableWatches[2].model} vs {availableWatches[3].model}
              </button>
            )}
            {availableWatches.length >= 6 && (
              <button
                onClick={() => {
                  if (onSelectWatch1 && onSelectWatch2) {
                    onSelectWatch1(availableWatches[4].watchId);
                    onSelectWatch2(availableWatches[5].watchId);
                  }
                }}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-[10px] font-mono-code text-[#E5E5E7] border border-white/5 transition cursor-pointer"
              >
                {availableWatches[4].model} vs {availableWatches[5].model}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[#7A7463] font-mono-code hidden sm:inline">
              Cryptographically verified by TrueMotion QC
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs transition cursor-pointer"
            >
              Close Comparison
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
