import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  X,
  Award,
  CheckCircle2,
  Lock,
  Sparkles,
  FileCheck,
  Clock,
  ArrowRight,
  ExternalLink,
  Crown,
  Copy,
  Download,
  AlertCircle,
  HelpCircle,
  Check,
  Compass,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch, InsuranceCoverageTier } from '../../types';
import {
  INSURANCE_TIERS,
  DEDUCTIBLE_OPTIONS,
  calculateInsuranceQuote,
  CoverageTierDetail,
} from '../../utils/watchInsurance';

interface WatchInsuranceQuoteModalProps {
  watch?: Watch | null;
  orderId?: string | null;
  onClose?: () => void;
  onPolicyActivated?: (policyNumber: string) => void;
  initialTier?: InsuranceCoverageTier;
  isPostCheckout?: boolean;
}

export const WatchInsuranceQuoteModal: React.FC<WatchInsuranceQuoteModalProps> = ({
  watch: propWatch,
  orderId: propOrderId,
  onClose,
  onPolicyActivated,
  initialTier = 'comprehensive_all_risk',
  isPostCheckout = false,
}) => {
  const {
    selectedInsuranceWatch,
    insuranceOrderId,
    insuranceModalOpen,
    closeInsuranceQuote,
    bindPolicy,
    getPolicyForWatch,
    salonTheme,
    currentUser,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';

  // Active watch resolution
  const targetWatch = propWatch || selectedInsuranceWatch;
  const activeOrderId = propOrderId || insuranceOrderId;

  const [selectedTier, setSelectedTier] = useState<InsuranceCoverageTier>(initialTier);
  const [deductible, setDeductible] = useState<number>(0);
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');
  const [isActivating, setIsActivating] = useState<boolean>(false);
  const [activatedPolicyNumber, setActivatedPolicyNumber] = useState<string | null>(null);
  const [copiedPolicy, setCopiedPolicy] = useState<boolean>(false);

  // Check if watch is already insured
  const existingPolicy = targetWatch ? getPolicyForWatch(targetWatch.watchId) : undefined;

  // Calculate quote dynamically
  const quote = useMemo(() => {
    if (!targetWatch) return null;
    return calculateInsuranceQuote(targetWatch, selectedTier, deductible);
  }, [targetWatch, selectedTier, deductible]);

  if (!targetWatch && !insuranceModalOpen) return null;
  if (!targetWatch) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      closeInsuranceQuote();
    }
  };

  const handleBindInsurance = () => {
    if (!targetWatch) return;
    setIsActivating(true);

    setTimeout(() => {
      const policy = bindPolicy(
        targetWatch,
        selectedTier,
        deductible,
        activeOrderId || undefined
      );

      setIsActivating(false);
      setActivatedPolicyNumber(policy.policyNumber);
      if (onPolicyActivated) {
        onPolicyActivated(policy.policyNumber);
      }
    }, 900);
  };

  const handleCopyPolicy = (polNum: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(polNum);
      setCopiedPolicy(true);
      setTimeout(() => setCopiedPolicy(false), 2000);
    }
  };

  const activeTierConfig = INSURANCE_TIERS[selectedTier];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div
        className={`w-full max-w-3xl rounded-2xl md:rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors duration-500 ${
          isHeritage
            ? 'bg-[#05110B] border-[#C9A050]/40 text-[#FAF7EE]'
            : 'bg-[#07080B] border-[#D4AF37]/35 text-[#E5E5E7]'
        }`}
      >
        {/* Header */}
        <div
          className={`px-5 sm:px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0 ${
            isHeritage
              ? 'bg-[#091D13] border-[#C9A050]/30'
              : 'bg-[#0D0F16] border-[#C5A059]/20'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-md ${
                isHeritage
                  ? 'bg-gradient-to-br from-[#123827] to-[#0A2216] border-[#C9A050]/60 text-[#E2C479]'
                  : 'bg-gradient-to-br from-[#1A1813] to-[#0B0C10] border-[#D4AF37]/50 text-[#D4AF37]'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[9px] uppercase tracking-[0.25em] font-mono-code font-bold flex items-center gap-1 ${
                    isHeritage ? 'text-[#E2C479]' : 'text-[#D4AF37]'
                  }`}
                >
                  <Crown className="w-3 h-3" />
                  HAUTE HORLOGERIE ASSET PROTECTION
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-emerald-400 font-mono-code uppercase font-semibold">
                  Instant Binder Available
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-luxury text-white tracking-wide">
                Underwritten Watch Insurance & Appraisal Quote
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-[#8E8B80] hover:text-white hover:bg-white/5 transition cursor-pointer"
            aria-label="Close Insurance Quote Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin">
          {/* Post-Checkout Success Banner (If arriving from completed checkout) */}
          {isPostCheckout && !activatedPolicyNumber && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-emerald-900/20 to-black/40 border border-emerald-500/40 flex items-start gap-3 shadow-md animate-in slide-in-from-top-2 duration-300">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs font-bold text-white uppercase tracking-wider font-luxury flex items-center gap-2">
                  <span>Order Placed & Escrow Impounded Successfully!</span>
                  {activeOrderId && (
                    <span className="text-[10px] font-mono-code text-emerald-400 font-normal">
                      (Order #{activeOrderId})
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#A69B82] leading-relaxed">
                  Your acquisition is currently secured in the TrueMotion Escrow Vault. To provide complete peace of mind during armored transit and collector wear, select an instant insurance policy binder below.
                </p>
              </div>
            </div>
          )}

          {/* ACTIVE POLICY CONFIRMATION SCREEN (When policy is active or newly bound) */}
          {(activatedPolicyNumber || existingPolicy) ? (
            <div className="space-y-5 animate-in zoom-in-95 duration-300">
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#121E16] via-[#09120E] to-[#121E16] border border-emerald-500/50 shadow-2xl text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center mx-auto shadow-lg">
                  <ShieldCheck className="w-6 h-6 stroke-[2.4]" />
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] font-mono-code text-emerald-400 font-bold block mb-1">
                    ACTIVE TIMEPIECE POLICY BINDER
                  </span>
                  <h3 className="text-lg sm:text-xl font-luxury text-white">
                    {targetWatch.brand} {targetWatch.model} is Fully Insured
                  </h3>
                  <p className="text-xs text-[#A69B82] mt-1 max-w-md mx-auto">
                    Protected under {existingPolicy?.underwriter || activeTierConfig.underwriter} with agreed replacement value coverage and zero depreciation.
                  </p>
                </div>

                {/* Policy Dossier Card */}
                <div className="p-4 rounded-xl bg-black/60 border border-white/10 text-left max-w-lg mx-auto space-y-2.5 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-[#8C887B] font-mono-code">Policy Number:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-300 font-mono-code font-bold">
                        {activatedPolicyNumber || existingPolicy?.policyNumber}
                      </span>
                      <button
                        onClick={() =>
                          handleCopyPolicy(activatedPolicyNumber || existingPolicy?.policyNumber || '')
                        }
                        className="text-[#8C887B] hover:text-white p-1 cursor-pointer"
                        title="Copy Policy Number"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[#B5B0A2]">
                    <span>Policy Holder:</span>
                    <span className="text-white font-medium">{currentUser.name}</span>
                  </div>

                  <div className="flex items-center justify-between text-[#B5B0A2]">
                    <span>TMQC Watch ID:</span>
                    <span className="text-[#D4AF37] font-mono-code">{targetWatch.tmqcWatchId}</span>
                  </div>

                  <div className="flex items-center justify-between text-[#B5B0A2]">
                    <span>Coverage Tier:</span>
                    <span className="text-white font-semibold">
                      {existingPolicy?.tierName || activeTierConfig.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#B5B0A2]">
                    <span>Agreed Insured Value:</span>
                    <span className="text-white font-mono-code font-bold">
                      ${(existingPolicy?.appraisedValue || targetWatch.price).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#B5B0A2]">
                    <span>Effective Term:</span>
                    <span className="text-emerald-400 font-mono-code">
                      {existingPolicy?.startDate || new Date().toISOString().split('T')[0]} to{' '}
                      {existingPolicy?.expiryDate ||
                        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#B5B0A2]">
                    <span>Deductible:</span>
                    <span className="text-white font-mono-code">
                      ${existingPolicy?.deductible ?? deductible} Zero Out-of-Pocket
                    </span>
                  </div>
                </div>

                {copiedPolicy && (
                  <span className="inline-block text-[11px] text-emerald-400 font-mono-code animate-in fade-in">
                    Policy Number Copied to Clipboard ✓
                  </span>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider font-mono-code transition cursor-pointer shadow-md"
                  >
                    Done & Return to Salon
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* NEW QUOTE CONFIGURATION FLOW */
            <>
              {/* Watch Summary Banner */}
              <div className="p-4 rounded-2xl bg-black/40 border border-[#D4AF37]/30 flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={targetWatch.images.front}
                  alt={targetWatch.model}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border border-[#D4AF37]/40 shrink-0 bg-black"
                  referrerPolicy="no-referrer"
                />

                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#D4AF37] font-bold">
                      {targetWatch.brand}
                    </span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#C5A059] font-mono-code">
                      {targetWatch.tmqcWatchId}
                    </span>
                  </div>
                  <h3 className="text-base font-luxury text-white truncate mt-0.5">
                    {targetWatch.model}
                  </h3>
                  <div className="text-[11px] text-[#8C887B] font-mono-code mt-0.5">
                    Ref: {targetWatch.reference} • Serial: {targetWatch.serialMasked} • Condition: {targetWatch.condition}
                  </div>
                </div>

                <div className="text-center sm:text-right shrink-0">
                  <span className="text-[9px] uppercase tracking-wider text-[#8C887B] block font-mono-code">
                    Agreed Insured Value
                  </span>
                  <span className="text-xl font-bold font-mono-code text-gold-gradient">
                    ${targetWatch.price.toLocaleString()}
                  </span>
                  <span className="text-[9px] text-emerald-400 block font-mono-code">
                    100% Replacement Guaranteed
                  </span>
                </div>
              </div>

              {/* Billing Cycle Switcher: Annual vs Monthly */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-xs font-semibold text-white">Select Premium Billing Term</span>
                </div>

                <div className="flex items-center p-1 rounded-xl bg-black/60 border border-white/10 text-xs font-mono-code">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('annual')}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                      billingCycle === 'annual'
                        ? 'bg-[#D4AF37] text-black font-bold shadow-md'
                        : 'text-[#A69B82] hover:text-white'
                    }`}
                  >
                    <span>Annual Term</span>
                    <span className="text-[9px] px-1 py-0.2 rounded bg-black/20 font-bold">Save 10%</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      billingCycle === 'monthly'
                        ? 'bg-[#D4AF37] text-black font-bold shadow-md'
                        : 'text-[#A69B82] hover:text-white'
                    }`}
                  >
                    Monthly Term
                  </button>
                </div>
              </div>

              {/* 3 Protection Tier Options */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-luxury font-bold uppercase tracking-wider text-white">
                    Select Underwritten Coverage Tier
                  </span>
                  <span className="text-[10px] text-[#A69B82] font-mono-code">
                    Underwritten by Lloyd&apos;s &amp; Chubb Syndicates
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {(Object.keys(INSURANCE_TIERS) as InsuranceCoverageTier[]).map((tierKey) => {
                    const tier = INSURANCE_TIERS[tierKey];
                    const tierQuote = calculateInsuranceQuote(targetWatch, tierKey, deductible);
                    const isSelected = selectedTier === tierKey;

                    const displayPrice =
                      billingCycle === 'annual'
                        ? `$${tierQuote.annualPremium} / yr`
                        : `$${tierQuote.monthlyPremium} / mo`;

                    return (
                      <div
                        key={tierKey}
                        onClick={() => setSelectedTier(tierKey)}
                        className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer relative shadow-lg ${
                          isSelected
                            ? isHeritage
                              ? 'bg-[#0E281C] border-[#C9A050] ring-1 ring-[#C9A050]/50 shadow-[0_8px_30px_rgba(201,160,80,0.2)]'
                              : 'bg-[#14120C] border-[#D4AF37] ring-1 ring-[#D4AF37]/50 shadow-[0_8px_30px_rgba(212,175,55,0.2)]'
                            : 'bg-black/40 border-white/10 hover:border-[#D4AF37]/40 hover:bg-white/[0.02]'
                        }`}
                      >
                        {/* Selected Radio Pill */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`text-[9px] uppercase font-mono-code px-2 py-0.5 rounded-full font-bold ${
                              isSelected
                                ? 'bg-[#D4AF37] text-black'
                                : 'bg-white/10 text-[#A69B82]'
                            }`}
                          >
                            {tier.badge}
                          </span>

                          <div
                            className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${
                              isSelected
                                ? 'border-[#D4AF37] bg-[#D4AF37] text-black'
                                : 'border-white/30 bg-transparent'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                        </div>

                        {/* Title & Underwriter */}
                        <div className="space-y-1">
                          <h4 className="text-sm font-luxury font-bold text-white leading-snug">
                            {tier.name}
                          </h4>
                          <p className="text-[10px] text-[#A69B82] leading-tight">
                            {tier.underwriter}
                          </p>
                        </div>

                        {/* Premium Display */}
                        <div className="my-3 py-2 border-y border-white/10">
                          <div className="text-lg font-bold font-mono-code text-gold-gradient">
                            {displayPrice}
                          </div>
                          <span className="text-[9px] text-[#8C887B] font-mono-code block">
                            {billingCycle === 'annual'
                              ? `Approx. $${tierQuote.monthlyPremium}/mo`
                              : `Billed annually at $${tierQuote.annualPremium}`}
                          </span>
                        </div>

                        {/* Key Inclusions List */}
                        <div className="space-y-1.5 text-[10px] text-[#B5B0A2]">
                          {tier.inclusions.slice(0, 3).map((inc, i) => (
                            <div key={i} className="flex items-start gap-1.5 leading-tight">
                              <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{inc}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Deductible Selector */}
              <div className="space-y-2 p-4 rounded-2xl bg-black/40 border border-white/10">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-[#D4AF37]" />
                    <span>Deductible Amount</span>
                  </span>
                  <span className="text-[10px] text-[#A69B82] font-mono-code">
                    Selected: ${deductible} Out-of-Pocket per incident
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {DEDUCTIBLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDeductible(opt.value)}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        deductible === opt.value
                          ? 'bg-[#18150D] border-[#D4AF37] text-[#D4AF37] font-bold shadow-sm'
                          : 'bg-white/[0.02] border-white/10 text-[#8C887B] hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-mono-code font-bold">${opt.value}</div>
                      <div className="text-[9px] text-[#8C887B]">
                        {opt.value === 0 ? 'Zero Deductible' : `Save ${opt.discountPercent}% Premium`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Comprehensive Policy Inclusions Checklist */}
              <div className="p-4 rounded-2xl bg-[#0C0F17]/80 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-luxury">
                  <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-[#D4AF37]" />
                    <span>{activeTierConfig.name} Full Coverage Specification</span>
                  </span>
                  <span className="text-[10px] text-[#38BDF8] font-mono-code">
                    {activeTierConfig.underwriterSyndicate}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {activeTierConfig.inclusions.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-xl bg-black/40 border border-white/5 flex items-start gap-2 text-[11px] text-[#D8D4CA]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[10px] text-[#8C887B] font-mono-code">
                  <div className="flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Agreed Value: 100% Replacement Basis</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Worldwide Travel Included</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Cryptographically Bound to TMQC Passport</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Action Footer */}
        {!activatedPolicyNumber && !existingPolicy && (
          <div
            className={`px-5 sm:px-6 py-4 border-t flex flex-wrap items-center justify-between gap-3 shrink-0 ${
              isHeritage
                ? 'bg-[#091D13] border-[#C9A050]/20'
                : 'bg-[#0D0F16] border-[#C5A059]/20'
            }`}
          >
            <div>
              <span className="text-[10px] text-[#8C887B] uppercase font-mono-code block">
                Calculated Premium Quote ({billingCycle})
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold font-mono-code text-gold-gradient">
                  {billingCycle === 'annual'
                    ? `$${quote?.annualPremium} / Year`
                    : `$${quote?.monthlyPremium} / Month`}
                </span>
                <span className="text-[10px] text-[#A69B82] font-mono-code">
                  ($0 Deductible • ${targetWatch.price.toLocaleString()} Cap)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#C5BBA4] hover:text-white border border-white/10 text-xs font-mono-code transition cursor-pointer min-h-[44px]"
              >
                Decide Later
              </button>

              <button
                type="button"
                disabled={isActivating}
                onClick={handleBindInsurance}
                className={`px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-300 shadow-xl cursor-pointer min-h-[44px] ${
                  isHeritage
                    ? 'bg-gradient-to-r from-[#C9A050] via-[#E2C479] to-[#AD853A] text-[#071912] hover:brightness-110 shadow-[0_4px_25px_rgba(201,160,80,0.45)]'
                    : 'bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#B89246] text-black hover:brightness-110 shadow-[0_4px_25px_rgba(212,175,55,0.45)]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 stroke-[2.4]" />
                <span>
                  {isActivating ? 'Issuing Policy Binder...' : 'Bind Instant Policy'}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
