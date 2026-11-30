import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Award,
  CheckCircle2,
  Calendar,
  Layers,
  FileCheck,
  ShoppingBag,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Lock,
  ChevronRight,
  Eye,
  Check,
  Share2,
  Scale,
  Activity,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch } from '../../types';
import { ScarcityIndicator } from '../common/ScarcityIndicator';
import { WarrantyCountdownIndicator } from '../common/WarrantyCountdownIndicator';
import { WatchPriceTrendChart } from './WatchPriceTrendChart';
import { CheckoutModal } from './CheckoutModal';

interface MobileWatchDetailViewProps {
  watchId: string;
  onBack?: () => void;
  onClose?: () => void;
  onBuyNow?: (watch: Watch) => void;
}

export const MobileWatchDetailView: React.FC<MobileWatchDetailViewProps> = ({
  watchId,
  onBack,
  onClose,
  onBuyNow,
}) => {
  const {
    watches,
    sellers,
    passports,
    verifications,
    certificates,
    evidenceItems,
    setSelectedPassportId,
    salonTheme,
    openComparisonWith,
    setComparisonWatchIds,
    setIsComparisonOpen,
    setActiveMobileWatchId,
    openInsuranceQuote,
    getPolicyForWatch,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';
  const handleClose = onBack || onClose || (() => setActiveMobileWatchId(null));

  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [contactModalOpen, setContactModalOpen] = useState<boolean>(false);
  const [contactMessage, setContactMessage] = useState<string>('');
  const [messageSent, setMessageSent] = useState<boolean>(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState<boolean>(false);

  const watch =
    watches.find((w) => w.watchId === watchId || w.tmqcWatchId === watchId) || watches[0];

  const seller = sellers.find((s) => s.sellerId === watch.sellerId) || sellers[0];
  const passport = passports.find((p) => p.watchId === watch.watchId);
  const verification = verifications.find((v) => v.watchId === watch.watchId);
  const certificate = certificates.find((c) => c.watchId === watch.watchId);
  const watchEvidence = evidenceItems.filter((e) => e.watchId === watch.watchId);
  const existingPolicy = getPolicyForWatch(watch.watchId);

  const imagesList = [
    watch.images.front,
    watch.images.back,
    watch.images.side,
    watch.images.movement || watch.images.front,
  ].filter(Boolean);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setMessageSent(true);
    setTimeout(() => {
      setMessageSent(false);
      setContactModalOpen(false);
      setContactMessage('');
    }, 1800);
  };

  return (
    <div
      id="mobile-watch-detail-page"
      className={`min-h-screen pb-32 transition-colors duration-500 max-w-full overflow-x-hidden ${
        isHeritage ? 'bg-[#040D09] text-[#FAF7EE]' : 'bg-[#07080B] text-[#E5E5E7]'
      }`}
    >
      {/* 1. Mobile Top Navigation Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-black/80 backdrop-blur-md border-b border-[#C9A050]/20">
        <button
          onClick={handleClose}
          className="flex items-center gap-1.5 text-xs text-[#E2C479] py-1.5 px-3 rounded-lg bg-white/5 border border-white/10 active:scale-95 transition min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <span className="text-[10px] uppercase tracking-[0.2em] font-mono-code text-[#C9A050] font-bold">
          {watch.tmqcWatchId}
        </span>

        <button
          onClick={() => {
            navigator.clipboard?.writeText?.(window.location.href);
          }}
          className="p-2 rounded-lg bg-white/5 border border-white/10 text-[#E8DFC8] active:scale-95 transition min-w-[44px] min-h-[44px] flex items-center justify-center"
          title="Share Timepiece"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Large Watch Image Gallery */}
      <div className="relative w-full aspect-square bg-[#0B0D13] border-b border-[#C9A050]/25 overflow-hidden">
        <img
          src={imagesList[activeImageIndex] || watch.images.front}
          alt={`${watch.brand} ${watch.model}`}
          className="w-full h-full object-contain p-4 transition-transform duration-300"
        />

        {/* Floating Verification Badge */}
        <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-[#071912]/90 backdrop-blur-md border border-[#00FF88]/40 flex items-center gap-1.5 text-[11px] font-semibold text-[#00FF88] shadow-lg">
          <ShieldCheck className="w-4 h-4" />
          <span>TRUE MOTION QC VERIFIED ✓</span>
        </div>

        {/* Floating Scarcity Badge */}
        <div className="absolute top-4 right-4 z-10">
          <ScarcityIndicator watch={watch} variant="overlay" />
        </div>

        {/* Thumbnail Selector Dots / Strip */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/10">
          {imagesList.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                activeImageIndex === idx ? 'w-5 bg-[#C9A050]' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 3. Core Watch Specification Details */}
      <div className="p-5 space-y-6 max-w-lg mx-auto">
        {/* Brand, Model, Reference, Price */}
        <div className="space-y-2 border-b border-[#C9A050]/20 pb-5">
          <div className="text-xs uppercase tracking-[0.2em] font-mono-code text-[#C9A050]">
            {watch.brand}
          </div>
          <h1 className="text-2xl font-luxury font-bold text-white tracking-wide leading-tight">
            {watch.model}
          </h1>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#9E9B90] font-mono-code">
            <span>REF: {watch.reference}</span>
            <span>•</span>
            <span>YEAR: {watch.year}</span>
            <span>•</span>
            <span>COND: {watch.condition}</span>
          </div>

          <div className="pt-2 flex items-baseline justify-between">
            <span className="text-xs text-[#8C887B] uppercase tracking-wider">Escrow Price</span>
            <div className="text-2xl font-bold font-mono-code text-gold-gradient">
              ${watch.price.toLocaleString()}
            </div>
          </div>

          {/* Scarcity & Collector Urgency Dossier */}
          <div className="pt-2">
            <ScarcityIndicator watch={watch} variant="body-bar" showViewers={true} />
          </div>

          {/* Active Warranty Countdown Indicator */}
          <div className="pt-2">
            <WarrantyCountdownIndicator watch={watch} variant="dossier" />
          </div>
        </div>

        {/* 4. 12-Month Historical Pricing Trend Chart (Recharts) */}
        <div className="w-full">
          <WatchPriceTrendChart watch={watch} isHeritage={isHeritage} />
        </div>

        {/* 5. VERIFICATION STATUS Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0B1E15] to-[#06140E] border border-[#00FF88]/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] font-mono-code text-[#00FF88] font-bold">
              VERIFICATION STATUS
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/40 text-[10px] font-mono-code text-[#00FF88] font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              QC Verified
            </span>
          </div>
          <p className="text-xs text-[#E8DFC8] leading-relaxed">
            Forensically verified against 7 optical macro benchmarks. Dial serifs, bezel click tolerance, and laser rehaut serial confirmed authentic by certified horologists.
          </p>
        </div>

        {/* 5. WATCH PASSPORT Mobile Card */}
        <div className="p-4 rounded-2xl bg-[#090B12] border border-[#C9A050]/30 space-y-3 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D4AF37]" />
              <span className="text-xs uppercase tracking-[0.2em] font-luxury font-bold text-white">
                DIGITAL WATCH PASSPORT
              </span>
            </div>
            <span className="text-[10px] font-mono-code text-[#C9A050]">
              {passport?.passportId || 'PASSPORT-82910'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-0.5">
              <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8C887B]">Verification ID</span>
              <div className="font-mono-code text-[11px] text-white font-bold truncate">
                {watch.tmqcWatchId}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-0.5">
              <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8C887B]">Inspection Date</span>
              <div className="font-mono-code text-[11px] text-white font-bold">
                {passport?.issuedAt ? new Date(passport.issuedAt).toLocaleDateString() : 'Sept 2026'}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-0.5">
              <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8C887B]">Status</span>
              <div className="font-mono-code text-[11px] text-[#00FF88] font-bold flex items-center gap-1">
                <Check className="w-3 h-3" />
                Valid & Sealed
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-0.5">
              <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8C887B]">Evidence Available</span>
              <div className="font-mono-code text-[11px] text-[#D4AF37] font-bold">
                {watchEvidence.length > 0 ? `${watchEvidence.length} Files` : '7 Macro Scans'}
              </div>
            </div>
          </div>

          {/* Inspection Summary */}
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#C9A050]">Inspection Summary</span>
            <p className="text-[11px] text-[#A69B82] leading-relaxed">
              {passport?.summary ||
                '100% factory original components. Laser serial and coronet alignment match manufacturer registry. Movement amplitude within certified chronometer tolerance.'}
            </p>
          </div>

          {/* View Full Passport Link */}
          {passport && (
            <button
              onClick={() => setSelectedPassportId(passport.passportId)}
              className="w-full py-2 px-3 rounded-lg bg-white/5 border border-white/10 text-xs text-[#E2C479] flex items-center justify-between hover:bg-white/10 transition"
            >
              <span>View Cryptographic Certificate</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 6. Seller Details Card */}
        <div className="p-4 rounded-2xl bg-[#0F1017] border border-[#C9A050]/20 flex items-center justify-between text-xs">
          <div className="space-y-0.5">
            <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8C887B]">Verified Atelier</span>
            <div className="font-semibold text-white">{seller.businessName}</div>
            <div className="text-[10px] text-[#A69B82] font-mono-code">GST: {seller.gstNumber} • Rating: {seller.rating}★</div>
          </div>
          <span className="text-[10px] px-2 py-1 rounded-full bg-[#00FF88]/10 text-[#00FF88] border border-[#00FF88]/30 font-mono-code">
            KYB Cleared
          </span>
        </div>

        {/* Side-by-Side Comparison & Telemetry Charts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => openComparisonWith(watch.watchId)}
            className="py-3 px-4 rounded-2xl bg-[#090B12] hover:bg-[#121420] border border-[#C5A059]/30 text-xs font-mono-code text-[#E2C479] flex items-center justify-between transition shadow-md active:scale-98 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#C5A059]/15 border border-[#C5A059]/30 flex items-center justify-center text-[#D4AF37]">
                <Scale className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-white block text-xs">Compare Matrix</span>
                <span className="text-[10px] text-[#8C887B] block">Side-by-side specs</span>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#C5A059]" />
          </button>

          <button
            onClick={() => {
              setComparisonWatchIds([watch.watchId]);
              setIsComparisonOpen(true);
            }}
            className="py-3 px-4 rounded-2xl bg-[#0B0F19] hover:bg-[#131B2E] border border-[#38BDF8]/40 text-xs font-mono-code text-[#38BDF8] flex items-center justify-between transition shadow-md active:scale-98 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                <Activity className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-white block text-xs">Telemetry Charts</span>
                <span className="text-[10px] text-[#8C887B] block">Recharts accuracy & depth</span>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#38BDF8]" />
          </button>
        </div>

        {/* Watch Insurance Quote & Protection Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#17140B] via-[#0D101A] to-[#17140B] border border-[#D4AF37]/35 shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5 font-luxury">
                <span>Asset Insurance Quote</span>
                {existingPolicy ? (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-500/40">
                    INSURED ✓
                  </span>
                ) : (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#D4AF37]/20 text-[#E6CA65] font-bold border border-[#D4AF37]/40">
                    EST. QUOTE
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#A69B82]">
                {existingPolicy
                  ? `Active under ${existingPolicy.underwriter} (${existingPolicy.policyNumber})`
                  : `Lloyd's & Chubb All-Risk coverage from $${Math.max(Math.round(watch.price * 0.0165 / 12), 10)}/mo`}
              </div>
            </div>
          </div>
          <button
            onClick={() => openInsuranceQuote(watch)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold text-xs uppercase font-mono-code tracking-wider transition shrink-0 cursor-pointer shadow-md hover:brightness-110"
          >
            {existingPolicy ? 'View Policy' : 'Get Quote'}
          </button>
        </div>
      </div>

      {/* 7. Fixed Action Footer Bar */}
      <div className="fixed bottom-14 left-0 right-0 z-40 p-4 bg-black/90 backdrop-blur-xl border-t border-[#C9A050]/30 shadow-2xl">
        <div className="max-w-md mx-auto grid grid-cols-2 gap-3">
          <button
            onClick={() => setContactModalOpen(true)}
            className="py-3.5 px-4 rounded-xl bg-white/5 border border-[#C9A050]/40 text-xs font-bold text-[#E2C479] flex items-center justify-center gap-2 active:scale-95 transition min-h-[48px]"
          >
            <MessageSquare className="w-4 h-4 text-[#C9A050]" />
            <span>Contact Seller</span>
          </button>

          <button
            onClick={() => {
              if (onBuyNow) {
                onBuyNow(watch);
              } else {
                setCheckoutModalOpen(true);
              }
            }}
            className="py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#C9A050] via-[#E2C479] to-[#B38734] text-[#071912] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(201,160,80,0.35)] active:scale-95 transition min-h-[48px] cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#071912]" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>

      {/* Checkout Modal Fallback */}
      {checkoutModalOpen && (
        <CheckoutModal
          watch={watch}
          onClose={() => setCheckoutModalOpen(false)}
          onSuccess={() => {
            setCheckoutModalOpen(false);
            handleClose();
          }}
        />
      )}

      {/* Contact Seller Modal / Bottom Sheet */}
      {contactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#090C12] border-t sm:border border-[#C9A050]/30 rounded-t-3xl sm:rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-sm font-luxury font-bold text-white">Direct Atelier Inquiry</h3>
                <p className="text-[11px] text-[#8C887B]">Recipient: {seller.businessName}</p>
              </div>
              <button
                onClick={() => setContactModalOpen(false)}
                className="text-xs text-[#8C887B] hover:text-white p-2"
              >
                ✕
              </button>
            </div>

            {messageSent ? (
              <div className="p-4 rounded-xl bg-[#0A1A12] border border-[#00FF88]/40 text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 text-[#00FF88] mx-auto" />
                <div className="text-xs font-bold text-[#FAF7EE]">Inquiry Dispatched!</div>
                <p className="text-[11px] text-[#A69B82]">The merchant will respond to your registered profile inbox.</p>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="space-y-3">
                <div>
                  <label className="text-[10px] font-mono-code uppercase text-[#C9A050] block mb-1">
                    Subject Timepiece
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`${watch.brand} ${watch.model} (${watch.tmqcWatchId})`}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono-code uppercase text-[#C9A050] block mb-1">
                    Your Question / Armored Viewing Request
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Inquire about provenance, wrist fitment, or private viewing..."
                    className="w-full px-3 py-2 rounded-xl bg-black border border-[#C9A050]/30 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#C9A050]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#E8D28A] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Transmit Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
