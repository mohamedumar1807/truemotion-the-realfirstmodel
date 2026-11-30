import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Watch as WatchIcon,
  ShieldCheck,
  Search,
  Filter,
  SlidersHorizontal,
  Award,
  Sparkles,
  QrCode,
  Lock,
  ShoppingBag,
  Truck,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  Eye,
  Camera,
  CheckCircle2,
  Phone,
  Key,
  MapPin,
  Clock,
  Crown,
  ChevronLeft,
  Scale,
  Check,
  Flame,
  Activity,
  Cloud,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch, WatchType } from '../../types';
import { CheckoutModal } from './CheckoutModal';
import { ReportProblemModal } from './ReportProblemModal';
import { LuxuryHeroSection } from './LuxuryHeroSection';
import { HeritageAntiqueSection } from './HeritageAntiqueSection';
import { WatchComparisonModal } from './WatchComparisonModal';
import { WatchComparisonDock } from './WatchComparisonDock';
import { ScarcityIndicator } from '../common/ScarcityIndicator';
import { getWatchScarcity } from '../../utils/watchScarcity';
import { WarrantyCountdownIndicator } from '../common/WarrantyCountdownIndicator';

export const MarketplaceView: React.FC = () => {
  const salonSectionRef = useRef<HTMLDivElement>(null);

  const {
    watches,
    orders,
    shipments,
    proofRecords = [],
    setSelectedProofRecordId,
    setSelectedWatchIdForProfile,
    setSelectedPassportId,
    setSelectedCertificateId,
    setPublicVerifyWatchId,
    setSelectedTrackingOrderId,
    setSelectedPackingInspectionOrderId,
    approveCustomerPacking,
    confirmOrderDelivery,
    salonTheme,
    setSalonTheme,
    mobileNavTab,
    setMobileNavTab,
    setActiveMobileWatchId,
    openAuthPage,
    openGoogleDriveVault,
    comparisonWatchIds,
    setComparisonWatchIds,
    isComparisonOpen,
    setIsComparisonOpen,
    toggleCompareWatch,
    removeCompareWatch,
    clearComparison,
    openComparisonWith,
    openInsuranceQuote,
    getPolicyForWatch,
  } = useApp();

  const isHeritage = salonTheme === 'heritage-green';

  // Navigation tab for Customer: Browse vs My Orders & Vault
  const [activeTab, setActiveTab] = useState<'browse' | 'myVault'>('browse');

  // Synchronize with mobile bottom navigation tabs
  useEffect(() => {
    if (mobileNavTab === 'marketplace' || mobileNavTab === 'home' || mobileNavTab === 'explore') {
      setActiveTab('browse');
    } else if (mobileNavTab === 'vault' || mobileNavTab === 'orders') {
      setActiveTab('myVault');
    } else if (mobileNavTab === 'profile') {
      openAuthPage('buyer');
    }
  }, [mobileNavTab, openAuthPage]);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedMovement, setSelectedMovement] = useState<string>('all');
  const [priceMax, setPriceMax] = useState<number>(100000);
  const [selectedScarcity, setSelectedScarcity] = useState<string>('all');

  // Checkout & Dispute Modals
  const [checkoutWatch, setCheckoutWatch] = useState<Watch | null>(null);
  const [disputeWatchId, setDisputeWatchId] = useState<string | null>(null);
  const [comparisonModalViewMode, setComparisonModalViewMode] = useState<'matrix' | 'charts' | 'diff'>('diff');

  // Brands list
  const brands = useMemo(() => {
    const list = Array.from(new Set(watches.map((w) => w.brand)));
    return ['all', ...list];
  }, [watches]);

  // Types list
  const watchTypes: (string | WatchType)[] = [
    'all',
    'TMQC Verified Authentic',
    'TMQC Verified Independent',
    'TMQC Homage / Alternative',
    'Refurbished',
  ];

  // Filtered watches
  const filteredWatches = useMemo(() => {
    return watches.filter((w) => {
      if (w.status !== 'Listed' && w.status !== 'Verified' && w.status !== 'Sold') return false;

      const matchSearch =
        w.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.tmqcWatchId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchBrand = selectedBrand === 'all' || w.brand === selectedBrand;
      const matchType = selectedType === 'all' || w.watchType === selectedType;
      const matchMovement = selectedMovement === 'all' || w.movement === selectedMovement;
      const matchPrice = w.price <= priceMax;
      const matchScarcity =
        selectedScarcity === 'all' || getWatchScarcity(w).type === selectedScarcity;

      return matchSearch && matchBrand && matchType && matchMovement && matchPrice && matchScarcity;
    });
  }, [watches, searchQuery, selectedBrand, selectedType, selectedMovement, priceMax, selectedScarcity]);

  return (
    <div className="space-y-12">
      {/* Royal Hero Showcase - British Racing Green Heritage vs Geneva Obsidian Vault */}
      {activeTab === 'browse' && (
        isHeritage ? (
          <HeritageAntiqueSection
            onExploreCollection={() => {
              salonSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenVault={() => setActiveTab('myVault')}
          />
        ) : (
          <LuxuryHeroSection
            onExploreCollection={() => {
              salonSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenVault={() => setActiveTab('myVault')}
          />
        )
      )}

      {/* Marketplace Header & Switcher */}
      <div
        ref={salonSectionRef}
        className={`flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 pt-4 border-b transition-colors duration-700 ${
          isHeritage ? 'border-[#C9A050]/25 text-[#FAF7EE]' : 'border-[#C5A059]/20 text-white'
        }`}
      >
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className={`text-[10px] uppercase tracking-[0.25em] font-mono-code font-bold flex items-center gap-1.5 ${
                isHeritage ? 'text-[#E2C479]' : 'text-[#D4AF37]'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-[#E2C479]" />
              {isHeritage ? 'ANTIQUE HOROLOGICAL SALON' : 'HAUTE HORLOGERIE EXCHANGE'}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-widest font-mono-code font-semibold border ${
                isHeritage
                  ? 'bg-[#0E2A1D] text-[#E2C479] border-[#C9A050]/40'
                  : 'bg-[#18150D] text-[#D4AF37] border-[#D4AF37]/40'
              }`}
            >
              <ShieldCheck className="w-3 h-3" /> TMQC Certified Custody
            </span>
          </div>
          <h1
            className={`text-2xl sm:text-3xl font-luxury tracking-wide mt-1.5 ${
              isHeritage ? 'text-[#FAF7EE]' : 'text-white'
            }`}
          >
            {isHeritage ? 'Mayfair Antique & Archival Collection' : 'Verified Timepiece Salon'}
          </h1>
          <p
            className={`text-xs mt-1 font-light tracking-wide ${
              isHeritage ? 'text-[#E8DFC8]' : 'text-[#A69B82]'
            }`}
          >
            {isHeritage
              ? 'Hand-curated museum-grade timepieces with original patina, manufacture registry extract, and biometric vault custody.'
              : 'Every sovereign timepiece carries a permanent TMQC Watch ID, 7-Stage AI consistency scan, and Digital Passport.'}
          </p>
        </div>

        {/* Customer Nav Switcher & Atelier Theme Toggle */}
        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          {/* Aesthetic Toggle */}
          <div
            className={`flex items-center p-1 rounded-xl border text-xs shadow-md ${
              isHeritage ? 'bg-[#061912] border-[#C9A050]/35' : 'bg-[#0D0F16] border-[#C5A059]/25'
            }`}
          >
            <button
              onClick={() => setSalonTheme('heritage-green')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono-code transition cursor-pointer flex items-center gap-1.5 ${
                salonTheme === 'heritage-green'
                  ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#071912] font-bold shadow-md'
                  : 'text-[#E8DFC8] hover:text-[#FAF7EE]'
              }`}
              title="British Racing Green & Antique Brass Atelier"
            >
              <span className="w-2 h-2 rounded-full bg-[#12422C] border border-[#C9A050]" />
              <span>British Racing Green</span>
            </button>
            <button
              onClick={() => setSalonTheme('geneva-obsidian')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-mono-code transition cursor-pointer flex items-center gap-1.5 ${
                salonTheme === 'geneva-obsidian'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-md'
                  : 'text-[#9A9BA8] hover:text-[#E6CA65]'
              }`}
              title="Geneva Obsidian Noir Vault"
            >
              <span className="w-2 h-2 rounded-full bg-[#050609] border border-[#D4AF37]" />
              <span>Obsidian Noir</span>
            </button>
          </div>

          {/* Customer Tabs */}
          <div
            className={`flex items-center p-1 rounded-xl border text-xs shadow-md ${
              isHeritage ? 'bg-[#061912] border-[#C9A050]/35' : 'bg-[#0D0F16] border-[#C5A059]/25'
            }`}
          >
            <button
              onClick={() => setActiveTab('browse')}
              className={`px-4 py-2 rounded-lg font-medium transition cursor-pointer ${
                activeTab === 'browse'
                  ? isHeritage
                    ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#071912] font-bold shadow-[0_2px_10px_rgba(201,160,80,0.3)]'
                    : 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
                  : 'text-[#9A9BA8] hover:text-[#E6CA65]'
              }`}
            >
              Salon ({filteredWatches.length})
            </button>
            <button
              onClick={() => setActiveTab('myVault')}
              className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'myVault'
                  ? isHeritage
                    ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#071912] font-bold shadow-[0_2px_10px_rgba(201,160,80,0.3)]'
                    : 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_10px_rgba(212,175,55,0.3)]'
                  : 'text-[#9A9BA8] hover:text-[#E6CA65]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Orders & Vault ({orders.length})</span>
            </button>
          </div>

          {/* Side-by-Side Comparator Launcher */}
          <button
            onClick={() => {
              if (comparisonWatchIds.length < 2) {
                const defaultIds = [
                  filteredWatches[0]?.watchId,
                  filteredWatches[1]?.watchId || filteredWatches[0]?.watchId,
                ].filter(Boolean);
                if (comparisonWatchIds.length === 1) {
                  const other = filteredWatches.find((w) => w.watchId !== comparisonWatchIds[0]);
                  if (other) setComparisonWatchIds([comparisonWatchIds[0], other.watchId]);
                } else {
                  setComparisonWatchIds(defaultIds as string[]);
                }
              }
              setIsComparisonOpen(true);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono-code transition cursor-pointer flex items-center gap-2 border shadow-md ${
              comparisonWatchIds.length >= 2
                ? isHeritage
                  ? 'bg-gradient-to-r from-[#C9A050] to-[#E2C479] text-[#071912] font-bold border-[#C9A050] shadow-[0_2px_12px_rgba(201,160,80,0.3)]'
                  : 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-black font-bold border-[#D4AF37] shadow-[0_2px_12px_rgba(212,175,55,0.3)]'
                : comparisonWatchIds.length === 1
                ? 'bg-[#18150D] text-[#D4AF37] border-[#D4AF37]/50 font-semibold'
                : isHeritage
                ? 'bg-[#061912] text-[#E8DFC8] border-[#C9A050]/35 hover:text-white hover:border-[#C9A050]'
                : 'bg-[#0D0F16] text-[#A69B82] border-[#C5A059]/25 hover:text-white hover:border-[#D4AF37]'
            }`}
            title="Open Side-by-Side Watch Specifications Comparator"
          >
            <Scale className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>
              {comparisonWatchIds.length > 0 ? `Compare (${comparisonWatchIds.length}/2)` : 'Compare Watches'}
            </span>
            {comparisonWatchIds.length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'browse' ? (
        <div className="space-y-6">
          {/* Filter Toolbar - Royal Obsidian Glass */}
          <div className="p-5 rounded-2xl bg-royal-card space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              {/* Search bar */}
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-[#C5A059] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search brand, model, reference, Watch ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#090A0F] border border-[#C5A059]/25 rounded-xl pl-10 pr-4 py-2.5 text-[#E5E5E7] placeholder-[#6E6E7A] focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 transition"
                />
              </div>

              {/* Brand select */}
              <div>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full bg-[#090A0F] border border-[#C5A059]/25 rounded-xl px-3.5 py-2.5 text-[#D8D4CA] focus:outline-none focus:border-[#D4AF37] transition"
                >
                  <option value="all">All Brands</option>
                  {brands.filter((b) => b !== 'all').map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Classification Type select */}
              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-[#090A0F] border border-[#C5A059]/25 rounded-xl px-3.5 py-2.5 text-[#D8D4CA] focus:outline-none focus:border-[#D4AF37] transition"
                >
                  <option value="all">All Classifications</option>
                  {watchTypes.filter((t) => t !== 'all').map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price max slider */}
              <div className="flex flex-col justify-center px-2">
                <div className="flex justify-between text-[11px] text-[#888888] mb-1">
                  <span>Max Price:</span>
                  <span className="text-[#C5A059] font-mono-code font-bold">${priceMax.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="100000"
                  step="1000"
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="accent-[#C5A059] cursor-pointer"
                />
              </div>
            </div>

            {/* Quick Classification Explanations (Strict Non-Counterfeit Compliance) */}
            <div className="flex items-center gap-2 overflow-x-auto text-[11px] text-[#777777] pt-2 border-t border-[#1e1e1e]">
              <span className="text-[#555555] shrink-0 uppercase tracking-wider text-[10px]">Trust Classifications:</span>
              <span className="px-2 py-0.5 rounded bg-[#111111] text-[#aaaaaa] border border-[#1e1e1e] shrink-0">
                • Verified Authentic: Luxury tier
              </span>
              <span className="px-2 py-0.5 rounded bg-[#111111] text-[#aaaaaa] border border-[#1e1e1e] shrink-0">
                • Independent: Microbrands & independent horology
              </span>
              <span className="px-2 py-0.5 rounded bg-[#111111] text-[#aaaaaa] border border-[#1e1e1e] shrink-0">
                • Homage / Alternative: Original homage designs
              </span>
              <span className="px-2 py-0.5 rounded bg-[#111111] text-[#aaaaaa] border border-[#1e1e1e] shrink-0">
                • Refurbished: Disclosed serviced parts
              </span>
            </div>

            {/* Scarcity & Urgency Quick Filter Row */}
            <div className="flex items-center gap-2 overflow-x-auto text-xs pt-2.5 border-t border-white/5 scrollbar-none">
              <span className="text-[#8C877B] shrink-0 uppercase tracking-wider text-[10px] font-mono-code flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#D4AF37]" />
                Vault Scarcity:
              </span>
              {[
                { id: 'all', label: 'All Vault Pieces' },
                { id: 'Low Stock', label: '🔥 Low Stock' },
                { id: 'Rare Find', label: '✨ Rare Finds' },
                { id: 'Limited Edition', label: '👑 Limited Edition' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setSelectedScarcity(pill.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono-code transition cursor-pointer shrink-0 ${
                    selectedScarcity === pill.id
                      ? isHeritage
                        ? 'bg-[#153B28] text-[#E2C479] border border-[#C9A050]/60 font-bold shadow'
                        : 'bg-[#221D12] text-[#D4AF37] border border-[#D4AF37]/60 font-bold shadow-[0_0_10px_rgba(212,175,55,0.25)]'
                      : 'bg-white/5 text-[#888] hover:text-white border border-white/5'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Watches Grid */}
          {filteredWatches.length === 0 ? (
            <div className="p-12 text-center bg-[#0a0a0a] rounded-xl border border-[#222222] text-[#666666]">
              No verified watches match your current filters. Try resetting search criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWatches.map((w) => {
                const isSelectedForCompare = comparisonWatchIds.includes(w.watchId);
                return (
                <div
                  key={w.watchId}
                  className={`bg-royal-card rounded-2xl overflow-hidden transition-all duration-500 flex flex-col group shadow-lg ${
                    isSelectedForCompare
                      ? 'border-2 border-[#D4AF37] ring-1 ring-[#D4AF37]/50 shadow-[0_8px_32px_rgba(212,175,55,0.25)]'
                      : 'border border-[#C5A059]/20 hover:border-[#D4AF37]/50 hover:shadow-[0_8px_30px_rgba(212,175,55,0.18)]'
                  }`}
                >
                  {/* Photo with Overlay Badges */}
                  <div
                    onClick={() => setActiveMobileWatchId(w.watchId)}
                    className="relative aspect-[4/3] overflow-hidden bg-[#090A10] cursor-pointer"
                  >
                    <img
                      src={w.images.front}
                      alt={w.model}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />

                    {/* Royal Gradient Vignette */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B10]/80 via-transparent to-transparent pointer-events-none" />

                    {/* Top Badges & Compare Toggle */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <div className="px-2.5 py-1 rounded-md bg-[#0A0B10]/90 backdrop-blur-md border border-[#C5A059]/40 text-[#E6CA65] text-[9px] font-mono-code tracking-[0.2em] shadow-md pointer-events-none">
                        {w.tmqcWatchId}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompareWatch(w.watchId);
                          }}
                          className={`px-2.5 py-1 rounded-md text-[9px] font-mono-code tracking-wider uppercase transition cursor-pointer flex items-center gap-1.5 shadow-md border ${
                            isSelectedForCompare
                              ? 'bg-gradient-to-r from-[#D4AF37] to-[#E2C479] text-[#071912] border-[#D4AF37] font-bold shadow-[0_0_12px_rgba(212,175,55,0.45)]'
                              : 'bg-[#0A0B10]/90 text-[#C8C4B8] hover:text-white border-[#C5A059]/40 hover:border-[#D4AF37]'
                          }`}
                          title={
                            isSelectedForCompare
                              ? 'Selected for comparison (Click to remove)'
                              : 'Select for comparison'
                          }
                          aria-label={`Select ${w.brand} ${w.model} for comparison`}
                        >
                          <div
                            className={`w-3 h-3 rounded-[2px] border flex items-center justify-center transition-all ${
                              isSelectedForCompare
                                ? 'bg-black text-[#D4AF37] border-black'
                                : 'border-[#C5A059]/60 bg-black/40'
                            }`}
                          >
                            {isSelectedForCompare && (
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            )}
                          </div>
                          <span>{isSelectedForCompare ? 'Selected ✓' : 'Compare'}</span>
                        </button>

                        <div className="px-2.5 py-1 rounded-md bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-black text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md pointer-events-none">
                          <ShieldCheck className="w-3 h-3 text-black" />
                          <span>TMQC VERIFIED</span>
                        </div>
                      </div>
                    </div>

                    {/* Floating Scarcity Badge on Photo */}
                    <div className="absolute bottom-3.5 left-3.5 z-10 pointer-events-none group-hover:opacity-20 md:group-hover:opacity-0 transition-opacity duration-300">
                      <ScarcityIndicator watch={w} variant="overlay" />
                    </div>

                    {/* Quick Trigger View Details Bar (Desktop hover) */}
                    <div className="hidden md:flex absolute bottom-3.5 left-3.5 right-3.5 items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedWatchIdForProfile(w.watchId);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0A0B10]/95 hover:bg-[#151722] text-[#E5E5E7] text-[11px] font-medium border border-[#C5A059]/40 flex items-center gap-1 backdrop-blur-md transition shadow-md cursor-pointer"
                        title="View Master Custody Journey"
                      >
                        <Eye className="w-3 h-3 text-[#D4AF37]" />
                        <span>Journey</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!comparisonWatchIds.includes(w.watchId)) {
                            const other = filteredWatches.find((ow) => ow.watchId !== w.watchId) || watches.find((ow) => ow.watchId !== w.watchId);
                            setComparisonWatchIds([w.watchId, ...(other ? [other.watchId] : [])]);
                          }
                          setComparisonModalViewMode('diff');
                          setIsComparisonOpen(true);
                        }}
                        className="px-2 py-1.5 rounded-lg bg-[#0A0B10]/95 hover:bg-[#151722] text-[#D4AF37] text-[11px] font-medium border border-[#C5A059]/40 flex items-center gap-1 backdrop-blur-md transition shadow-md cursor-pointer"
                        title="Side-by-Side Diff Report"
                      >
                        <Scale className="w-3 h-3 text-[#D4AF37]" />
                        <span>Diff Report</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!comparisonWatchIds.includes(w.watchId)) {
                            setComparisonWatchIds([w.watchId, ...comparisonWatchIds.filter((id) => id !== w.watchId)].slice(0, 2));
                          }
                          setComparisonModalViewMode('charts');
                          setIsComparisonOpen(true);
                        }}
                        className="px-2 py-1.5 rounded-lg bg-[#0A0B10]/95 hover:bg-[#151722] text-[#38BDF8] hover:text-white text-[11px] font-medium border border-[#38BDF8]/40 flex items-center gap-1 backdrop-blur-md transition shadow-md cursor-pointer"
                        title="Recharts Telemetry Specs (Movement Accuracy, Power Reserve, Water Resistance)"
                      >
                        <Activity className="w-3 h-3 text-[#38BDF8]" />
                        <span>Charts</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setPublicVerifyWatchId(w.tmqcWatchId);
                        }}
                        className="p-1.5 rounded-lg bg-[#0A0B10]/95 hover:bg-[#151722] text-[#E5E5E7] border border-[#C5A059]/40 backdrop-blur-md transition shadow-md cursor-pointer"
                        title="Simulate Public QR Scan"
                      >
                        <QrCode className="w-3 h-3 text-[#D4AF37]" />
                      </button>
                    </div>
                  </div>

                  {/* Watch Card Details */}
                  <div className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                    <div
                      onClick={() => setActiveMobileWatchId(w.watchId)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#A69B82] mb-1">
                        <span className="uppercase font-semibold tracking-[0.2em] text-gold-gradient font-mono-code text-[10px]">
                          {w.brand}
                        </span>
                        <span className="text-[#7A7463] font-mono-code text-[11px]">Ref: {w.reference}</span>
                      </div>

                      <h3 className="text-base font-luxury text-white line-clamp-1 group-hover:text-[#E6CA65] transition-colors tracking-wide">
                        {w.model}
                      </h3>

                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px]">
                        <span className="px-2.5 py-1 rounded-md bg-[#10121A] border border-[#C5A059]/20 text-[#B5B0A2]">
                          {w.condition}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#10121A] border border-[#C5A059]/20 text-[#B5B0A2]">
                          {w.movement}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#10121A] border border-[#C5A059]/20 text-[#B5B0A2]">
                          {w.caseSize}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#18150D] text-[#D4AF37] border border-[#C5A059]/35 font-medium">
                          {w.watchType}
                        </span>
                      </div>

                      {/* Scarcity & Active Collector Urgency Bar */}
                      <div className="mt-2.5">
                        <ScarcityIndicator watch={w} variant="body-bar" showViewers={true} />
                      </div>

                      {/* Active Warranty Countdown Indicator */}
                      <div className="mt-2">
                        <WarrantyCountdownIndicator watch={w} variant="badge" />
                      </div>

                      {/* Select for Comparison Checkbox Row */}
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompareWatch(w.watchId);
                        }}
                        className={`mt-3 py-2 px-3 rounded-xl border transition-all duration-300 flex items-center justify-between cursor-pointer select-none group/compare ${
                          isSelectedForCompare
                            ? 'bg-[#121A15] border-[#D4AF37]/80 shadow-[0_0_15px_rgba(212,175,55,0.22)]'
                            : 'bg-[#0E1018]/90 border-[#C5A059]/25 hover:border-[#D4AF37]/50 hover:bg-[#141724]'
                        }`}
                      >
                        <label
                          className="flex items-center gap-2.5 cursor-pointer pointer-events-none"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all ${
                              isSelectedForCompare
                                ? 'bg-gradient-to-br from-[#D4AF37] to-[#C5A059] border-[#D4AF37] text-black shadow-sm'
                                : 'border-[#C5A059]/50 bg-black/60 group-hover/compare:border-[#D4AF37]'
                            }`}
                          >
                            {isSelectedForCompare && (
                              <Check className="w-3 h-3 stroke-[3] text-black" />
                            )}
                          </div>
                          <input
                            type="checkbox"
                            checked={isSelectedForCompare}
                            onChange={() => {}}
                            className="sr-only"
                            aria-label={`Select ${w.brand} ${w.model} for comparison`}
                          />
                          <span
                            className={`text-xs font-medium tracking-wide transition-colors ${
                              isSelectedForCompare
                                ? 'text-[#FAF7EE] font-semibold'
                                : 'text-[#B8B2A4] group-hover/compare:text-[#FAF7EE]'
                            }`}
                          >
                            Select for Comparison
                          </span>
                        </label>

                        {isSelectedForCompare ? (
                          <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-[#D4AF37] bg-[#D4AF37]/15 px-2 py-0.5 rounded border border-[#D4AF37]/35 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" />
                            Selected
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono-code text-[#7A7463] uppercase tracking-wider flex items-center gap-1 group-hover/compare:text-[#C5A059]">
                            <Scale className="w-3 h-3" />
                            <span>Compare</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price & Action Row */}
                    <div className="pt-3.5 border-t border-[#C5A059]/15 flex items-center justify-between">
                      <div>
                        <span className="text-[9px] text-[#8C887B] uppercase tracking-[0.16em] block font-light">Listed Price</span>
                        <span className="text-xl font-bold font-mono-code text-white tracking-tight">
                          ${w.price.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {proofRecords.some((p) => p.watchId === w.watchId || p.tmqcWatchId === w.tmqcWatchId) && (
                          <button
                            onClick={() => {
                              const pr = proofRecords.find((p) => p.watchId === w.watchId || p.tmqcWatchId === w.tmqcWatchId);
                              if (pr) setSelectedProofRecordId(pr.proofId);
                            }}
                            className="p-2.5 rounded-xl bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/35 transition shadow-sm min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                            title="View Tamper-Evident Proof Record"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedPassportId(w.watchId)}
                          className="p-2.5 rounded-xl bg-[#10121A] hover:bg-[#181A26] text-[#A69B82] hover:text-[#E6CA65] border border-[#C5A059]/25 transition shadow-sm min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                          title="View Digital Passport"
                        >
                          <Award className="w-4 h-4 text-[#D4AF37]" />
                        </button>
                        <button
                          onClick={() => openGoogleDriveVault(w.watchId)}
                          className="p-2.5 rounded-xl bg-[#10121A] hover:bg-[#181A26] text-[#A69B82] hover:text-[#E6CA65] border border-[#C5A059]/25 transition shadow-sm min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                          title="Sync Watch Dossier to Google Drive"
                        >
                          <Cloud className="w-4 h-4 text-[#D4AF37]" />
                        </button>
                        <button
                          onClick={() => toggleCompareWatch(w.watchId)}
                          className={`p-2.5 rounded-xl border transition shadow-sm min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer ${
                            comparisonWatchIds.includes(w.watchId)
                              ? 'bg-[#221D12] text-[#D4AF37] border-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.35)]'
                              : 'bg-[#10121A] hover:bg-[#181A26] text-[#A69B82] hover:text-[#E6CA65] border-[#C5A059]/25'
                          }`}
                          title={
                            comparisonWatchIds.includes(w.watchId)
                              ? 'Selected for Side-by-Side Comparison (Click to deselect)'
                              : 'Add to Side-by-Side Comparison'
                          }
                        >
                          <Scale className="w-4 h-4 text-[#D4AF37]" />
                        </button>

                        {w.status === 'Sold' ? (
                          <span className="px-4 py-2.5 rounded-xl bg-[#10121A] text-[#7A7463] font-semibold text-xs border border-[#C5A059]/15 min-h-[44px] flex items-center">
                            Acquired
                          </span>
                        ) : (
                          <button
                            onClick={() => setCheckoutWatch(w)}
                            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5CA73] to-[#B89246] hover:brightness-110 text-black font-bold text-xs transition shadow-md shadow-[#C5A059]/20 flex items-center gap-1.5 uppercase tracking-wider min-h-[44px] cursor-pointer"
                          >
                            <Lock className="w-3.5 h-3.5 text-black" />
                            <span>Buy Protected</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      ) : (
        /* TAB: MY VAULT & ORDERS */
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-[#0f0f0f] border border-[#222222] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">
                Marcus Vance’s Timepiece Vault & Orders
              </h3>
              <p className="text-xs text-[#888888]">
                All purchased timepieces, escrow protection statuses, tracking codes, and digital passports.
              </p>
            </div>
            <span className="text-xs font-mono-code text-[#C5A059] bg-[#141414] px-3 py-1 rounded-full border border-[#C5A059]/30">
              {orders.length} Active Orders
            </span>
          </div>

          <div className="space-y-4">
            {orders.map((o) => {
              const matchedWatch = watches.find((w) => w.watchId === o.watchId);
              const matchedShipment = shipments.find((s) => s.orderId === o.orderId);
              const insurancePolicy = matchedWatch ? getPolicyForWatch(matchedWatch.watchId) : undefined;

              return (
                <div
                  key={o.orderId}
                  className="p-5 rounded-xl bg-[#0f0f0f] border border-[#222222] space-y-4 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#222222]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#141414] text-[#C5A059] border border-[#2a2a2a] flex items-center justify-center font-bold">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-code font-bold text-white text-xs">
                            Order #{o.orderId}
                          </span>
                          <span className="text-[9px] px-2 py-0.5 rounded bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/30 font-semibold uppercase font-mono-code">
                            Escrow: {o.paymentStatus}
                          </span>
                          {insurancePolicy && (
                            <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/40 font-semibold uppercase font-mono-code flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              Insured: {insurancePolicy.tierName}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#777777]">
                          Placed: {o.createdAt.split('T')[0]} • Status: <strong className="text-[#C5A059]">{o.shipmentStatus}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] text-[#666666] uppercase tracking-widest block">Escrow Amount Locked</span>
                      <span className="text-base font-bold font-mono-code text-white">
                        ${o.amount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Watch snapshot in order */}
                  {matchedWatch && (
                    <div className="flex items-center justify-between gap-4 bg-[#080808] p-3.5 rounded-lg border border-[#222222]">
                      <div className="flex items-center gap-3">
                        <img
                          src={matchedWatch.images.front}
                          alt={matchedWatch.model}
                          className="w-14 h-14 object-cover rounded-md border border-[#222222]"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono-code text-[#C5A059] font-bold text-xs">
                              {matchedWatch.tmqcWatchId}
                            </span>
                          </div>
                          <h4 className="text-sm font-serif italic text-white">
                            {matchedWatch.brand} {matchedWatch.model}
                          </h4>
                          <p className="text-xs text-[#777777]">
                            Serial: {matchedWatch.serialMasked} • Packing Verified:{' '}
                            {o.packingVerified ? (
                              <span className="text-[#C5A059] font-semibold">Yes ✓</span>
                            ) : (
                              <span className="text-[#888888]">Pending Seller Packing</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => matchedWatch && openInsuranceQuote(matchedWatch, o.orderId)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                            insurancePolicy
                              ? 'bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-500/40'
                              : 'bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/35'
                          }`}
                          title={
                            insurancePolicy
                              ? `Active Policy: ${insurancePolicy.policyNumber} (${insurancePolicy.underwriter})`
                              : 'Get Watch Insurance Quote'
                          }
                        >
                          <ShieldCheck className={`w-3.5 h-3.5 ${insurancePolicy ? 'text-emerald-400' : 'text-[#D4AF37]'}`} />
                          <span>{insurancePolicy ? 'Insured Policy ✓' : 'Insurance Quote'}</span>
                        </button>
                        {proofRecords.some((p) => p.watchId === matchedWatch.watchId || p.tmqcWatchId === matchedWatch.tmqcWatchId) && (
                          <button
                            onClick={() => {
                              const pr = proofRecords.find((p) => p.watchId === matchedWatch.watchId || p.tmqcWatchId === matchedWatch.tmqcWatchId);
                              if (pr) setSelectedProofRecordId(pr.proofId);
                            }}
                            className="px-3 py-1.5 rounded-md bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/35 text-xs font-semibold flex items-center gap-1.5 transition"
                            title="View Tamper-Evident Proof Record"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>Proof Record</span>
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedPassportId(matchedWatch.watchId)}
                          className="px-3 py-1.5 rounded-md bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#222222] text-xs font-medium flex items-center gap-1.5 transition"
                        >
                          <Award className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Digital Passport</span>
                        </button>
                        <button
                          onClick={() => setSelectedWatchIdForProfile(matchedWatch.watchId)}
                          className="px-3 py-1.5 rounded-md bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#222222] text-xs font-medium transition"
                        >
                          Full Journey
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Packing Video & Tamper Seal Review Option */}
                  {o.packingVerified ? (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-[#141414] to-[#0d0d0d] border border-[#2a2a2a] space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/30 flex items-center justify-center">
                            <Camera className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h5 className="text-xs font-bold text-white">
                                6-Stage Pre-Shipment Packing Video & Tamper Seal Evidence
                              </h5>
                              <span className="px-2 py-0.2 rounded bg-emerald-950 text-emerald-400 text-[10px] font-mono-code font-bold">
                                Tamper Seal #TMQC-SEC-948210
                              </span>
                            </div>
                            <p className="text-[11px] text-[#888888]">
                              Seller recorded multi-angle video inspection before armored vault packaging.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <button
                            onClick={() => setSelectedPackingInspectionOrderId(o.orderId)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#1f1f1f] hover:bg-[#282828] text-white border border-[#333333] text-xs font-medium flex items-center gap-1.5 transition shadow"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#C5A059]" />
                            <span>Watch Packing Video</span>
                          </button>

                          {!o.packingApprovedByCustomer ? (
                            <button
                              onClick={() => approveCustomerPacking(o.orderId)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#C5A059] hover:bg-[#b8934b] text-black text-xs font-bold flex items-center gap-1.5 transition shadow"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve Packaging & Authorize Dispatch</span>
                            </button>
                          ) : (
                            <span className="px-3 py-1.5 rounded-lg bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Packaging Approved by You ✓</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-[#111111] rounded-lg border border-[#222222] text-xs text-[#888888] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4 text-[#C5A059]" />
                        <span>Seller is preparing 6-stage video packaging & tamper seals.</span>
                      </div>
                      <span className="text-[11px] text-[#555555]">Dispatch locked until video verification</span>
                    </div>
                  )}

                  {/* Armored Delivery Specialist & Live Tracking Space */}
                  {matchedShipment ? (
                    <div className="p-4 rounded-xl bg-[#0a0a0a] border border-[#222222] space-y-3">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Courier Details */}
                        <div className="flex items-start gap-3.5">
                          <div className="relative">
                            <img
                              src={
                                matchedShipment.courierAgent?.avatarUrl ||
                                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
                              }
                              alt="Armored Courier Specialist"
                              className="w-12 h-12 rounded-lg object-cover border border-[#C5A059]/50"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border border-black flex items-center justify-center">
                              <ShieldCheck className="w-2.5 h-2.5 text-black" />
                            </div>
                          </div>

                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-white text-xs">
                                {matchedShipment.courierAgent?.agentName || 'Officer Victor Sterling'}
                              </span>
                              <span className="px-1.5 py-0.2 rounded bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/30 text-[9px] font-mono-code font-bold">
                                {matchedShipment.courierAgent?.badgeId || 'TMQC-SEC-8821'}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#888888]">
                              {matchedShipment.courierAgent?.securityClearance || 'Level 4 High-Value Armored Escort'} • {matchedShipment.courierAgent?.armoredVehicleId || 'Unit #NY-409'}
                            </p>
                            <p className="text-[11px] text-[#C5A059] flex items-center gap-1 font-mono-code">
                              <Clock className="w-3 h-3" />
                              <span>{matchedShipment.courierAgent?.distanceRemaining || 'Estimated Delivery: ' + matchedShipment.estimatedDelivery}</span>
                            </p>
                          </div>
                        </div>

                        {/* Handshake Security PIN & Tracker Button */}
                        <div className="flex items-center gap-3">
                          <div className="px-3 py-1.5 rounded-lg bg-black border border-[#333333] text-right">
                            <span className="text-[9px] uppercase font-mono-code text-[#C5A059] block flex items-center justify-end gap-1">
                              <Key className="w-2.5 h-2.5" /> Handshake PIN
                            </span>
                            <span className="text-sm font-bold font-mono-code text-white">
                              {o.tamperSealPin || matchedShipment.courierAgent?.tamperSealPin || 'TMQC-8849'}
                            </span>
                          </div>

                          <button
                            onClick={() => setSelectedTrackingOrderId(o.orderId)}
                            className="px-4 py-2 rounded-lg bg-[#C5A059] hover:bg-[#b8934b] text-black font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-[#C5A059]/10 uppercase tracking-wider"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Track Order Space</span>
                          </button>
                        </div>
                      </div>

                      {/* Live GPS Route Bar */}
                      <div className="pt-2.5 border-t border-[#1a1a1a] flex items-center justify-between text-[11px] text-[#777777]">
                        <span className="flex items-center gap-1.5 text-[#aaaaaa]">
                          <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>{matchedShipment.courierAgent?.currentGpsLocation || 'In transit via secure armored convoy'}</span>
                        </span>
                        <span className="font-mono-code text-[#666666]">
                          Tracking: {matchedShipment.trackingNumber}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-[#080808] rounded-lg border border-[#222222] text-xs flex items-center justify-between">
                      <span className="text-[#888888]">
                        Armored courier allocation pending packing approval.
                      </span>
                      <button
                        onClick={() => setSelectedTrackingOrderId(o.orderId)}
                        className="text-[#C5A059] hover:underline font-mono-code flex items-center gap-1"
                      >
                        <span>View Tracking Space →</span>
                      </button>
                    </div>
                  )}

                  {/* Action Bar (Report Problem / Delivery Confirmation) */}
                  <div className="flex flex-wrap items-center justify-between pt-2 border-t border-[#1e1e1e] text-xs gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[#555555] text-[11px]">
                        48-Hour Escrow Inspection Shield active upon delivery.
                      </span>

                      {o.deliveryStatus !== 'Delivered' && (
                        <button
                          onClick={() => confirmOrderDelivery(o.orderId, o.tamperSealPin)}
                          className="px-3 py-1 rounded-md bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700 text-emerald-300 text-xs font-semibold flex items-center gap-1 transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm Delivery Received</span>
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => setDisputeWatchId(o.watchId)}
                      className="px-3 py-1.5 rounded-md bg-[#1c0c0c] hover:bg-[#2b1212] text-[#f87171] border border-[#441a1a] text-xs font-medium flex items-center gap-1.5 transition"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-[#f87171]" />
                      <span>Report a Problem / Dispute</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutWatch && (
        <CheckoutModal
          watch={checkoutWatch}
          onClose={() => setCheckoutWatch(null)}
          onSuccess={(newOrderId) => {
            setCheckoutWatch(null);
            setActiveTab('myVault');
          }}
        />
      )}

      {/* Report Problem / Dispute Modal */}
      {disputeWatchId && (
        <ReportProblemModal
          watchId={disputeWatchId}
          onClose={() => setDisputeWatchId(null)}
        />
      )}

      {/* Floating Comparison Dock (Active when at least one watch is selected) */}
      <WatchComparisonDock
        selectedWatchIds={comparisonWatchIds}
        onRemoveWatch={removeCompareWatch}
        onClearAll={clearComparison}
        onOpenComparison={() => {
          setComparisonModalViewMode('matrix');
          setIsComparisonOpen(true);
        }}
        onOpenDiffReport={() => {
          setComparisonModalViewMode('diff');
          setIsComparisonOpen(true);
        }}
        onOpenCharts={() => {
          setComparisonModalViewMode('charts');
          setIsComparisonOpen(true);
        }}
        onAutoPair={() => {
          if (comparisonWatchIds.length === 1) {
            const firstId = comparisonWatchIds[0];
            const other =
              filteredWatches.find((w) => w.watchId !== firstId) ||
              watches.find((w) => w.watchId !== firstId);
            if (other) {
              setComparisonWatchIds([firstId, other.watchId]);
              setComparisonModalViewMode('diff');
              setIsComparisonOpen(true);
            }
          }
        }}
      />

      {/* Side-by-Side Comparison & Recharts Telemetry Modal */}
      {isComparisonOpen && (
        <WatchComparisonModal
          isOpen={isComparisonOpen}
          initialViewMode={comparisonModalViewMode}
          onClose={() => setIsComparisonOpen(false)}
          watchId1={comparisonWatchIds[0] || (filteredWatches[0]?.watchId ?? null)}
          watchId2={
            comparisonWatchIds[1] ||
            (filteredWatches.find((w) => w.watchId !== (comparisonWatchIds[0] || filteredWatches[0]?.watchId))?.watchId ?? null)
          }
          onSelectWatch1={(id) => {
            const w2 =
              comparisonWatchIds[1] ||
              filteredWatches.find((w) => w.watchId !== id)?.watchId ||
              id;
            setComparisonWatchIds([id, w2]);
          }}
          onSelectWatch2={(id) => {
            const w1 =
              comparisonWatchIds[0] ||
              filteredWatches.find((w) => w.watchId !== id)?.watchId ||
              id;
            setComparisonWatchIds([w1, id]);
          }}
          onBuyWatch={(watch) => {
            setIsComparisonOpen(false);
            setCheckoutWatch(watch);
          }}
        />
      )}
    </div>
  );
};
