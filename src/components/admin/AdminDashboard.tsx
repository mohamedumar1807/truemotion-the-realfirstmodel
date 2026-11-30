import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Watch as WatchIcon,
  Layers,
  FileCheck,
  Award,
  ShoppingBag,
  Package,
  Truck,
  AlertTriangle,
  Users,
  Store,
  FileText,
  Search,
  Sparkles,
  QrCode,
  DollarSign,
  Activity,
  CheckCircle2,
  Lock,
  ArrowUpRight,
  RefreshCw,
  ExternalLink,
  MapPin,
  Video,
  Eye,
  Shield,
  Clock,
  Crown,
  ChevronLeft,
  Scale,
  RotateCw,
  Sliders,
  Check,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VerificationStatusCard } from '../common/VerificationStatusCard';
import { DisputeForensicInspectionModal } from './DisputeForensicInspectionModal';

export const AdminDashboard: React.FC = () => {
  const {
    watches = [],
    sellers = [],
    customers = [],
    orders = [],
    verifications = [],
    certificates = [],
    passports = [],
    proofRecords = [],
    setInspectionBayWatchId,
    setSelectedProofRecordId,
    evidenceItems = [],
    shipments = [],
    disputes = [],
    customerRisks = [],
    auditLogs = [],
    setSelectedWatchIdForProfile,
    setSelectedPassportId,
    setSelectedCertificateId,
    setPublicVerifyWatchId,
    setSelectedTrackingOrderId,
    setSelectedPackingInspectionOrderId,
    resolveDispute,
    updateShipmentStatus,
    mobileNavTab,
    setMobileNavTab,
  } = useApp();

  // Section 12: Master Navigation Views
  const [currentView, setCurrentView] = useState<string>('Overview');

  // Search filter for lists
  const [filterText, setFilterText] = useState('');

  // Forensic Dispute Inspection Modal Target
  const [forensicDisputeId, setForensicDisputeId] = useState<string | null>(null);

  // Selected watch for inline evidence review (if on EvidenceReview view)
  const [selectedWatchForReview, setSelectedWatchForReview] = useState<string>(
    watches.find((w) => w.status === 'Verification Requested' || w.status === 'Under Verification')?.watchId ||
      watches[0]?.watchId ||
      ''
  );

  // Sync with mobile bottom navigation tabs
  useEffect(() => {
    if (mobileNavTab === 'queue' || mobileNavTab === 'verification') {
      setCurrentView('VerificationQueue');
    } else if (mobileNavTab === 'disputes') {
      setCurrentView('Disputes');
    } else if (mobileNavTab === 'home' || mobileNavTab === 'dashboard') {
      setCurrentView('Overview');
    } else if (mobileNavTab === 'users') {
      setCurrentView('Customers');
    } else if (mobileNavTab === 'profile') {
      setCurrentView('AuditLog');
    }
  }, [mobileNavTab]);

  // Section 13: The exact 5 KPIs
  const pendingVerifications = (watches || []).filter(
    (w) => w.status === 'Verification Requested' || w.status === 'Under Verification'
  );
  const verifiedWatches = (watches || []).filter(
    (w) => w.status === 'Listed' || w.status === 'Sold' || w.status === 'Verified'
  );
  const activeOrders = (orders || []).filter(
    (o) => o.status !== 'Cancelled'
  );
  const openDisputes = (disputes || []).filter(
    (d) => d.status === 'Open' || d.status === 'Under Review' || d.status === 'Evidence Comparison'
  );
  const returnsAwaitingInspection = (disputes || []).filter(
    (d) =>
      d.returnInspectionRequired ||
      d.returnInspectionStatus === 'Received at QC Bay' ||
      d.returnInspectionStatus === 'Pending Shipment to QC'
  );

  const totalEscrowVolume = (orders || []).reduce((sum, o) => sum + (o.amount || 0), 0);

  // Section 12: Main Navigation sections
  const views = [
    { id: 'Overview', label: 'Dashboard', icon: ShieldCheck, count: undefined },
    { id: 'VerificationQueue', label: 'Verification Queue', icon: FileCheck, count: pendingVerifications.length },
    { id: 'EvidenceReview', label: 'Evidence Review', icon: Search, count: undefined },
    { id: 'Orders', label: 'Orders', icon: Package, count: activeOrders.length },
    { id: 'Returns', label: 'Returns', icon: RotateCw, count: returnsAwaitingInspection.length },
    { id: 'Disputes', label: 'Disputes', icon: AlertTriangle, count: openDisputes.length },
    { id: 'Sellers', label: 'Sellers', icon: Store, count: (sellers || []).length },
    { id: 'Customers', label: 'Customers', icon: Users, count: (customers || []).length || (customerRisks || []).length },
    { id: 'Passports', label: 'Watch Passports', icon: Award, count: (passports || []).length },
    { id: 'ProofRecords', label: 'Proof Records', icon: Shield, count: (proofRecords || []).length },
    { id: 'Reports', label: 'Reports', icon: FileText, count: (auditLogs || []).length },
    { id: 'Settings', label: 'Settings', icon: Sliders, count: undefined },
  ];

  return (
    <div className="space-y-6">
      {/* =========================================================================
          MOBILE ADMIN HEADER (Visible on mobile screens)
      ========================================================================== */}
      <div className="md:hidden space-y-3 pb-1">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[#D4AF37] text-[10px] font-mono-code font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5 text-[#E6CA65]" />
              <span>QC Verification Center</span>
            </div>
            <h1 className="text-xl font-luxury text-white font-bold tracking-wide mt-0.5">
              Admin Authority
            </h1>
            <p className="text-xs text-[#A69B82]">
              Welcome back, <span className="text-[#E6CA65] font-medium">Julian Sterling</span>
            </p>
          </div>

          <div className="text-right bg-white/[0.03] border border-[#C5A059]/25 rounded-xl px-3 py-2">
            <span className="text-[9px] uppercase tracking-wider text-[#8A816B] block">Escrow Custody</span>
            <span className="text-gold-gradient font-mono-code font-bold text-xs">
              ${totalEscrowVolume.toLocaleString()}
            </span>
          </div>
        </div>

        {/* If user navigated into a sub-view on mobile, render back button */}
        {currentView !== 'Overview' && (
          <button
            onClick={() => {
              setCurrentView('Overview');
              setMobileNavTab('home');
            }}
            className="w-full flex items-center gap-2 px-4 py-3 rounded-xl bg-white/[0.04] border border-[#C5A059]/30 text-[#E6CA65] text-xs font-semibold active:bg-white/[0.08] transition cursor-pointer min-h-[44px]"
          >
            <ChevronLeft className="w-4 h-4 text-[#D4AF37]" />
            <span>← Back to Dashboard Overview</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          DESKTOP ADMIN COMMAND HEADER (Preserved for md+ screens)
      ========================================================================== */}
      <div className="hidden md:flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-[#C5A059]/20">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-mono-code font-bold flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-[#E6CA65]" />
              QC VERIFICATION CENTER
            </span>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#17140B] text-[#D4AF37] border border-[#C5A059]/40 font-mono-code">
              LEAD HOROLOGIST: JULIAN STERLING
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-luxury text-white mt-1.5 tracking-wide">
            TrueMotion QC Authority Console
          </h1>
          <p className="text-xs text-[#A69B82] mt-1 font-light tracking-wide">
            Seller evidence verification, AI supporting analysis, proof records & return forensic arbitration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-[#0F1017] border border-[#C5A059]/25 text-xs shadow-md">
            <span className="text-[#8C8F9E] text-[11px] tracking-wide">Escrow in Custody: </span>
            <strong className="text-gold-gradient font-mono-code font-bold text-sm tracking-wider">
              ${totalEscrowVolume.toLocaleString()}
            </strong>
          </div>

          {pendingVerifications.length > 0 && (
            <button
              onClick={() => {
                setInspectionBayWatchId(pendingVerifications[0].watchId);
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs flex items-center gap-2 shadow-[0_4px_20px_rgba(212,175,55,0.25)] transition uppercase tracking-wider cursor-pointer min-h-[44px]"
            >
              <FileCheck className="w-4 h-4 text-black" />
              <span>Review Next in Queue ({pendingVerifications.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Business Model Rule Banner (Section 1 & 12) */}
      <div className="p-3 sm:p-4 rounded-xl bg-[#061811] border border-[#10B981]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono-code">
        <div className="flex items-center gap-2 text-[#34D399]">
          <Crown className="w-4 h-4 shrink-0" />
          <span className="font-semibold text-xs">
            OWNERSHIP RULE: THE SELLER OWNS THE WATCH.
          </span>
        </div>
        <span className="text-[#A69B82] text-[11px]">
          Admin reviews seller-submitted photographic & video evidence. Physical intake occurs only for returns & disputes.
        </span>
      </div>

      {/* Navigation Pills Bar (Desktop only, Section 12) */}
      <div className="hidden md:flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
        {views.map((v) => {
          const Icon = v.icon;
          const isActive = currentView === v.id;
          return (
            <button
              key={v.id}
              onClick={() => setCurrentView(v.id)}
              className={`px-3 py-2 rounded-lg font-medium transition flex items-center gap-2 whitespace-nowrap text-xs cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#DFBF77] text-[#0A0B0E] font-bold shadow-[0_2px_12px_rgba(212,175,55,0.3)] tracking-wide'
                  : 'bg-[#0D0F15] text-[#9194A5] hover:text-[#E6CA65] border border-[#C5A059]/15 hover:border-[#C5A059]/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{v.label}</span>
              {v.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-mono-code font-bold ${
                    isActive ? 'bg-[#0A0B0E] text-[#D4AF37]' : 'bg-[#151722] text-[#A69B82] border border-[#C5A059]/20'
                  }`}
                >
                  {v.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          VIEW: OVERVIEW (DASHBOARD) - SECTION 13 EXACT 5 KPIs
      ========================================================================== */}
      {currentView === 'Overview' && (
        <div className="space-y-6">
          {/* Section 13: The exact 5 KPI cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {/* 1. Pending Verification */}
            <div
              onClick={() => setCurrentView('VerificationQueue')}
              className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/30 hover:border-[#D4AF37] cursor-pointer transition duration-200 space-y-1.5 shadow-md group"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-[0.14em] font-mono-code text-[10px] text-[#E6CA65] font-bold">
                  Pending Verification
                </span>
                <FileCheck className="w-4 h-4 text-[#D4AF37] group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-gold-gradient">
                {pendingVerifications.length}
              </div>
              <p className="text-[11px] text-[#8C887B]">Submissions awaiting Admin review</p>
            </div>

            {/* 2. Verified Watches */}
            <div
              onClick={() => setCurrentView('Passports')}
              className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/30 hover:border-[#D4AF37] cursor-pointer transition duration-200 space-y-1.5 shadow-md group"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-[0.14em] font-mono-code text-[10px] text-[#34D399] font-bold">
                  Verified Watches
                </span>
                <Award className="w-4 h-4 text-[#10B981] group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-emerald-400">
                {verifiedWatches.length}
              </div>
              <p className="text-[11px] text-[#8C887B]">Active QC Verified listings & passports</p>
            </div>

            {/* 3. Active Orders */}
            <div
              onClick={() => setCurrentView('Orders')}
              className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/30 hover:border-[#D4AF37] cursor-pointer transition duration-200 space-y-1.5 shadow-md group"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-[0.14em] font-mono-code text-[10px] text-[#38BDF8] font-bold">
                  Active Orders
                </span>
                <Package className="w-4 h-4 text-[#38BDF8] group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-white">
                {activeOrders.length}
              </div>
              <p className="text-[11px] text-[#8C887B]">Orders in packing & courier transit</p>
            </div>

            {/* 4. Open Disputes */}
            <div
              onClick={() => setCurrentView('Disputes')}
              className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/30 hover:border-red-500 cursor-pointer transition duration-200 space-y-1.5 shadow-md group"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-[0.14em] font-mono-code text-[10px] text-red-400 font-bold">
                  Open Disputes
                </span>
                <AlertTriangle className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-red-400">
                {openDisputes.length}
              </div>
              <p className="text-[11px] text-[#8C887B]">Active arbitration cases</p>
            </div>

            {/* 5. Returns Awaiting Inspection */}
            <div
              onClick={() => setCurrentView('Returns')}
              className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/30 hover:border-amber-400 cursor-pointer transition duration-200 space-y-1.5 shadow-md group"
            >
              <div className="flex items-center justify-between text-xs text-[#A0A2B0]">
                <span className="uppercase tracking-[0.14em] font-mono-code text-[10px] text-amber-300 font-bold">
                  Returns Awaiting Inspection
                </span>
                <RotateCw className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold font-mono-code text-amber-400">
                {returnsAwaitingInspection.length}
              </div>
              <p className="text-[11px] text-[#8C887B]">Physical returns for bench testing</p>
            </div>
          </div>

          {/* Quick Action: Pending Queue Summary Table */}
          <div className="p-5 sm:p-6 rounded-2xl bg-royal-card border border-[#C5A059]/25 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div>
                <h3 className="text-sm font-luxury text-white font-bold uppercase tracking-wider">
                  Verification Queue Immediate Actions ({pendingVerifications.length})
                </h3>
                <p className="text-xs text-[#A69B82]">
                  Seller submissions awaiting Admin evidence review and verification sign-off.
                </p>
              </div>

              <button
                onClick={() => setCurrentView('VerificationQueue')}
                className="text-xs font-mono-code text-[#E6CA65] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View Full Queue →</span>
              </button>
            </div>

            <div className="space-y-3">
              {pendingVerifications.slice(0, 3).map((w) => {
                const seller = sellers.find((s) => s.sellerId === w.sellerId) || { name: 'Seller Consignor' };
                return (
                  <div
                    key={w.watchId}
                    className="p-4 rounded-xl bg-[#070C14] border border-white/10 hover:border-[#C5A059]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={w.images.front}
                        alt={w.model}
                        className="w-12 h-12 object-cover rounded-lg border border-[#C5A059]/30 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-[#E6CA65] font-bold text-[11px]">{w.tmqcWatchId}</span>
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/30 font-mono-code">
                            {w.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-serif text-white font-semibold">
                          {w.brand} {w.model}
                        </h4>
                        <span className="text-[11px] text-[#8C887B]">
                          Seller: {seller.name} • Ref: {w.reference}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedWatchForReview(w.watchId);
                          setInspectionBayWatchId(w.watchId);
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider transition cursor-pointer min-h-[40px] flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-black" />
                        <span>Review Evidence</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: VERIFICATION QUEUE (SECTION 14)
      ========================================================================== */}
      {currentView === 'VerificationQueue' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-luxury text-white tracking-wide">
                Admin QC Verification Queue ({pendingVerifications.length})
              </h3>
              <p className="text-xs text-[#A69B82] mt-0.5">
                Seller submissions awaiting Admin review. Admin reviews evidence; does not capture normal photos.
              </p>
            </div>
            <input
              type="text"
              placeholder="Search submissions by brand, model, ID..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="bg-[#0B0D14] border border-[#C5A059]/30 rounded-xl px-4 py-2 text-xs text-white placeholder-[#7A7468] focus:outline-none focus:border-[#D4AF37] w-full sm:w-72"
            />
          </div>

          <div className="space-y-3">
            {pendingVerifications.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#8C887B] border border-dashed border-[#C5A059]/30 rounded-2xl bg-royal-card">
                All submitted timepieces have completed QC verification. No pending submissions in queue.
              </div>
            ) : (
              pendingVerifications
                .filter(
                  (w) =>
                    w.brand.toLowerCase().includes(filterText.toLowerCase()) ||
                    w.model.toLowerCase().includes(filterText.toLowerCase()) ||
                    w.tmqcWatchId.toLowerCase().includes(filterText.toLowerCase())
                )
                .map((w) => {
                  const seller = sellers.find((s) => s.sellerId === w.sellerId) || {
                    name: 'Consigned Dealer',
                    rating: 4.9,
                  };
                  const inspectionId = `TMQC-QC-${w.tmqcWatchId.split('-').pop()}`;

                  return (
                    <div
                      key={w.watchId}
                      className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25 hover:border-[#D4AF37]/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs transition shadow-md"
                    >
                      {/* Watch Image & Name */}
                      <div className="flex items-center gap-4">
                        <img
                          src={w.images.front}
                          alt={w.model}
                          className="w-16 h-16 object-cover rounded-xl border border-[#C5A059]/30 shadow-md shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-code font-bold text-[#E6CA65] text-xs">
                              {w.tmqcWatchId}
                            </span>
                            <span className="text-[10px] text-[#A69B82] font-mono-code">
                              ID: {inspectionId}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/40 text-[9px] font-mono-code font-bold">
                              {w.status}
                            </span>
                          </div>
                          <h4 className="text-sm font-serif text-white font-bold">
                            {w.brand} {w.model}
                          </h4>
                          <p className="text-[#8C887B] text-[11px]">
                            Ref: {w.reference} • Serial: {w.serialMasked || w.serial} • ${w.price.toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Details Grid: Seller, Submission Time, Evidence Status, AI Status */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] font-mono-code bg-[#060A10] p-3 rounded-xl border border-white/5">
                        <div>
                          <span className="text-[9px] text-[#7A7463] uppercase block">Seller</span>
                          <span className="text-white font-semibold block truncate">{seller.name}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-[#7A7463] uppercase block">Submitted</span>
                          <span className="text-[#D8D4CA] block">
                            {new Date(w.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-[#7A7463] uppercase block">Evidence</span>
                          <span className="text-emerald-400 font-semibold block">5/5 Angles + Video</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-[#7A7463] uppercase block">AI Screening</span>
                          <span className="text-[#38BDF8] font-semibold block">Clear (Supporting)</span>
                        </div>
                      </div>

                      {/* Review Action Button */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            setSelectedWatchForReview(w.watchId);
                            setInspectionBayWatchId(w.watchId);
                          }}
                          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-[0_2px_12px_rgba(212,175,55,0.25)] transition cursor-pointer min-h-[44px] flex items-center justify-center gap-2"
                        >
                          <Eye className="w-4 h-4 text-black" />
                          <span>Review</span>
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: EVIDENCE REVIEW (SECTION 15-18)
      ========================================================================== */}
      {currentView === 'EvidenceReview' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#C5A059]/20">
            <div>
              <h3 className="text-base font-luxury text-white tracking-wide">
                QC Verification Center • Evidence Review
              </h3>
              <p className="text-xs text-[#A69B82]">
                Inspect seller-submitted photos, compare with reference archives, review AI supporting screening, and record decision.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[#A69B82] text-xs font-mono-code">Select Submission:</span>
              <select
                value={selectedWatchForReview}
                onChange={(e) => setSelectedWatchForReview(e.target.value)}
                className="bg-[#0B0D14] border border-[#C5A059]/30 rounded-xl px-3 py-1.5 text-xs text-white font-mono-code focus:outline-none"
              >
                {watches.map((w) => (
                  <option key={w.watchId} value={w.watchId}>
                    {w.tmqcWatchId} — {w.brand} {w.model} ({w.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-royal-card border border-[#C5A059]/30 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#E6CA65] flex items-center justify-center mx-auto">
              <Search className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-base font-serif text-white font-bold">
                Evidence Review Console Ready
              </h4>
              <p className="text-xs text-[#A69B82] max-w-md mx-auto mt-1">
                Open the dedicated macro comparison workspace to examine seller angles, AI findings, and complete the verification checklist.
              </p>
            </div>
            <button
              onClick={() => setInspectionBayWatchId(selectedWatchForReview || watches[0]?.watchId)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-[0_2px_15px_rgba(212,175,55,0.3)] transition cursor-pointer"
            >
              Open Full Evidence Inspection Bay
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: ORDERS (SECTION 12)
      ========================================================================== */}
      {currentView === 'Orders' && (
        <div className="space-y-4 text-xs">
          <div className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-luxury text-white tracking-wide">
                Active Orders & Escrow Custody ({activeOrders.length})
              </h3>
              <p className="text-xs text-[#A69B82] mt-0.5">
                Escrow funds held in sovereign vault until delivery confirmation and inspection period completion.
              </p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-[#070A10] border border-[#C5A059]/30 text-xs">
              <span className="text-[#8C887B]">Escrow Custody Total: </span>
              <strong className="text-gold-gradient font-mono-code font-bold">${totalEscrowVolume.toLocaleString()}</strong>
            </div>
          </div>

          <div className="space-y-3">
            {activeOrders.map((o) => (
              <div
                key={o.orderId}
                className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25 hover:border-[#D4AF37]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs transition shadow-md"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code font-bold text-white text-sm">{o.orderId}</span>
                    <span className="text-gold-gradient font-mono-code">• {o.tmqcWatchId}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/35 font-mono-code font-bold uppercase">
                      {o.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8C887B] mt-1">
                    Buyer: {o.shippingAddress?.fullName || 'Registered Buyer'} • Escrow Amount: ${o.amount?.toLocaleString()} USD
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setSelectedPackingInspectionOrderId(o.orderId)}
                    className="px-3.5 py-2 rounded-xl bg-[#141724] hover:bg-[#1E2336] border border-[#C5A059]/30 text-[#D8D4CA] text-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Packing Video</span>
                  </button>
                  <button
                    onClick={() => setSelectedTrackingOrderId(o.orderId)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Track Courier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: RETURNS (SECTION 12, 24, 25)
      ========================================================================== */}
      {currentView === 'Returns' && (
        <div className="space-y-4 text-xs">
          <div className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25">
            <h3 className="text-base font-luxury text-white tracking-wide">
              Returns Awaiting Physical QC Inspection ({returnsAwaitingInspection.length})
            </h3>
            <p className="text-[#A69B82] text-xs mt-1">
              PHYSICAL INSPECTION BAY: The physical watch comes to the Admin ONLY when a return/dispute requires physical re-examination.
            </p>
          </div>

          <div className="space-y-4">
            {returnsAwaitingInspection.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#8C887B] border border-dashed border-[#C5A059]/20 rounded-2xl bg-royal-card">
                No timepieces currently in return transit or awaiting physical QC inspection.
              </div>
            ) : (
              returnsAwaitingInspection.map((d) => (
                <div
                  key={d.disputeId}
                  className="p-5 rounded-2xl bg-gradient-to-b from-[#181111] to-[#0A0D14] border border-amber-500/40 space-y-3 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-500/20">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code font-bold text-amber-400 text-sm">{d.disputeId}</span>
                      <span className="text-[#8C887B]">• Watch: {d.tmqcWatchId}</span>
                    </div>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-500/40 font-mono-code font-bold uppercase">
                      {d.returnInspectionStatus || 'Received at QC Bay'}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-white">Return Reason: {d.issue}</h4>
                    <p className="text-[#D8D4CA] text-xs mt-0.5">{d.description}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#040810] border border-white/5 font-mono-code text-[11px] text-[#A69B82] space-y-1">
                    <div>Return Armored Courier: <span className="text-white">Ferrari Express Secure Transit</span></div>
                    <div>Return Tracking: <span className="text-[#E6CA65]">{d.returnTrackingNumber || 'FE-SEC-892401-US'}</span></div>
                    <div>Custody Status: <span className="text-[#34D399]">Timepiece secured in Admin Bench Station #02</span></div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setForensicDisputeId(d.disputeId)}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition shadow-md cursor-pointer min-h-[44px]"
                    >
                      <Scale className="w-4 h-4 text-white" />
                      <span>Perform Physical Return Inspection</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: DISPUTES & FORENSICS (SECTION 12, 26)
      ========================================================================== */}
      {currentView === 'Disputes' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25 text-xs">
            <h4 className="font-luxury text-white text-sm tracking-wide">
              Dispute Forensics & Evidence Comparison ({disputes.length})
            </h4>
            <p className="text-[#A69B82] mt-1 leading-relaxed">
              Disputes are arbitrated objectively by comparing the buyer's photographic claim against the intake macro images and pre-shipment tamper packaging footage.
            </p>
          </div>

          <div className="space-y-4">
            {disputes.map((d) => (
              <div
                key={d.disputeId}
                className="p-6 rounded-2xl bg-gradient-to-b from-[#181111] to-[#0D0B0E] border border-red-500/35 text-xs space-y-4 shadow-lg"
              >
                <div className="flex items-center justify-between pb-3 border-b border-red-500/20">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code font-bold text-red-400 text-sm">{d.disputeId}</span>
                    <span className="text-[#8C887B]">• Watch: {d.tmqcWatchId}</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-red-950/60 text-red-300 border border-red-500/40 font-bold uppercase font-mono-code text-[10px]">
                    {d.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-white">{d.issue}</h4>
                  <p className="text-[#D8D4CA] text-xs mt-1 leading-relaxed">{d.description}</p>
                </div>

                {d.aiComparison && (
                  <div className="p-4 rounded-xl bg-[#0A0B10] border border-[#C5A059]/25 text-[#E6CA65] text-[11px] leading-relaxed">
                    <strong className="text-white block uppercase text-[10px] tracking-wider mb-0.5">
                      AI Optical Comparison Finding
                    </strong>
                    {d.aiComparison.statement}
                  </div>
                )}

                {d.status !== 'Resolved' && (
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-red-500/20">
                    <button
                      onClick={() => setForensicDisputeId(d.disputeId)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition shadow-[0_2px_12px_rgba(16,185,129,0.3)] cursor-pointer min-h-[44px]"
                    >
                      <Eye className="w-4 h-4 text-white" />
                      <span>Physical Return Inspection (Side-by-Side)</span>
                    </button>
                    <button
                      onClick={() => {
                        resolveDispute(d.disputeId, 'Rejected false mismatch claim: Returned serial does not match verified watch.');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#141724] hover:bg-red-950 text-red-300 border border-red-500/40 font-medium transition cursor-pointer min-h-[44px]"
                    >
                      Reject Claim
                    </button>
                    <button
                      onClick={() => {
                        resolveDispute(d.disputeId, 'Approved return: Timepiece verified against intake records and undamaged.');
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold uppercase tracking-wider transition cursor-pointer min-h-[44px]"
                    >
                      Quick Approve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: SELLERS (SECTION 12)
      ========================================================================== */}
      {currentView === 'Sellers' && (
        <div className="space-y-4 text-xs">
          <div className="p-6 rounded-2xl bg-royal-card border border-[#C5A059]/25">
            <h3 className="text-base font-luxury text-white tracking-wide">
              Verified Consigned Dealer Network ({sellers.length})
            </h3>
            <p className="text-[#A69B82] text-xs mt-1">
              Vetted horological dealers, independent boutiques, and vintage specialists operating under TMQC custody rules.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sellers.map((s) => (
              <div key={s.sellerId} className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25 space-y-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs text-gold-gradient font-bold">{s.sellerId}</span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#18150D] text-emerald-400 border border-emerald-500/30 font-mono-code">
                    {s.verificationStatus}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-serif font-bold text-white">{s.businessName}</h4>
                  <p className="text-[11px] text-[#8C887B] mt-0.5">{s.address}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#090A10] border border-[#C5A059]/15 text-[11px] space-y-1">
                  <div className="flex justify-between text-[#A69B82]">
                    <span>Dealer Rating:</span>
                    <strong className="text-gold-gradient">★ {s.rating} / 5.0</strong>
                  </div>
                  <div className="flex justify-between text-[#A69B82]">
                    <span>Verified Sales:</span>
                    <strong className="text-white font-mono-code">{s.totalSales} Watches</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: CUSTOMERS (SECTION 12)
      ========================================================================== */}
      {currentView === 'Customers' && (
        <div className="space-y-4 text-xs">
          <div className="p-6 rounded-2xl bg-royal-card border border-[#C5A059]/25">
            <h3 className="text-base font-luxury text-white tracking-wide">
              Customer Registry & Risk Intelligence
            </h3>
            <p className="text-[#A69B82] text-xs mt-1">
              Pattern surveillance detecting return abuse, serial substitution risk, and dispute frequencies across customer profiles.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(customerRisks.length > 0 ? customerRisks : [
              { customerId: 'cust-001', customerName: 'Marcus Vance', completedOrders: 4, disputeCount: 0, riskScore: 12, status: 'Active Verified', signals: [] },
              { customerId: 'cust-002', customerName: 'Elena Rostova', completedOrders: 2, disputeCount: 1, riskScore: 38, status: 'Active Verified', signals: ['Dispute opened on Dial kerning'] },
              { customerId: 'cust-003', customerName: 'Sarah Jenkins', completedOrders: 1, disputeCount: 0, riskScore: 10, status: 'Active Verified', signals: [] },
              { customerId: 'cust-004', customerName: 'David Kim', completedOrders: 5, disputeCount: 0, riskScore: 5, status: 'VIP Collector', signals: [] },
              { customerId: 'cust-005', customerName: 'Sophia Chen', completedOrders: 3, disputeCount: 0, riskScore: 8, status: 'Active Verified', signals: [] },
            ]).map((cr) => (
              <div key={cr.customerId} className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/20 space-y-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs text-gold-gradient font-bold">{cr.customerId}</span>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono-code font-bold ${
                      cr.riskScore < 25
                        ? 'bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/35'
                        : 'bg-[#2b1212] text-[#fca5a5] border border-[#552020]'
                    }`}
                  >
                    Risk Score: {cr.riskScore}/100
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{cr.customerName}</h4>
                  <p className="text-[11px] text-[#8C887B]">Status: {cr.status}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#090A10] border border-[#C5A059]/15 text-[11px] space-y-1.5">
                  <div className="flex justify-between text-[#A69B82]">
                    <span>Completed Orders:</span>
                    <strong className="text-white font-mono-code">{cr.completedOrders}</strong>
                  </div>
                  <div className="flex justify-between text-[#A69B82]">
                    <span>Dispute Filings:</span>
                    <strong className={`font-mono-code ${cr.disputeCount > 0 ? 'text-[#f87171]' : 'text-white'}`}>
                      {cr.disputeCount}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: WATCH PASSPORTS (SECTION 12, 19)
      ========================================================================== */}
      {currentView === 'Passports' && (
        <div className="space-y-4 text-xs">
          <div className="p-6 rounded-2xl bg-royal-card border border-[#C5A059]/25">
            <h3 className="text-base font-luxury text-white tracking-wide">
              Digital Watch Passports Master Index ({passports.length})
            </h3>
            <p className="text-[#A69B82] text-xs mt-1">
              Cryptographically anchored digital passports linking physical timepieces to intake evidence and immutable audit trails.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {passports.map((p) => (
              <div key={p.passportId} className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25 space-y-3 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-gold-gradient font-bold text-xs">{p.passportId}</span>
                  <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/35 font-mono-code font-bold">
                    IMMUTABLE
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#8C887B] uppercase block">Assigned Timepiece</span>
                  <strong className="text-white text-sm font-serif italic">{p.tmqcWatchId}</strong>
                </div>
                <div className="text-[11px] text-[#8C887B] space-y-1">
                  <div>Issued: <span className="text-[#D8D4CA]">{new Date(p.issuedAt).toLocaleDateString()}</span></div>
                  <div>Intake Inspector: <span className="text-[#D8D4CA]">{p.inspectorName}</span></div>
                </div>
                <button
                  onClick={() => setSelectedPassportId(p.passportId)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Inspect Digital Passport</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: PROOF RECORDS (SECTION 12, 20)
      ========================================================================== */}
      {currentView === 'ProofRecords' && (
        <div className="space-y-4 text-xs">
          <div className="p-6 rounded-2xl bg-royal-card border border-[#C5A059]/25">
            <h3 className="text-base font-luxury text-white tracking-wide">
              Proof Records & Cryptographic Attestations ({proofRecords.length})
            </h3>
            <p className="text-[#A69B82] text-xs mt-1">
              Tamper-evident evidence records locking SHA-256 signatures, tare weight logs, and inspection check results.
            </p>
          </div>
          <div className="space-y-3">
            {proofRecords.map((pr) => (
              <div
                key={pr.proofId}
                className="p-5 rounded-2xl bg-royal-card border border-[#C5A059]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs shadow-md"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code font-bold text-white text-sm">{pr.proofId}</span>
                    <span className="text-gold-gradient font-mono-code">• Watch: {pr.tmqcWatchId}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/30 font-mono-code font-bold">
                      SEALED
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A69B82]">
                    Tamper Seal: {pr.tamperSealId || 'TM-SEAL-89240'} • Certified Gross Weight: {pr.grossWeight || '142.85 g'}
                  </p>
                  <p className="text-[10px] font-mono-code text-[#7A7463]">
                    Signature: {pr.proofHash || 'sha256:4a8b29...c01f'}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedProofRecordId(pr.proofId)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  View Proof Dossier
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: REPORTS & AUDIT TRAIL (SECTION 12)
      ========================================================================== */}
      {currentView === 'Reports' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-luxury text-white tracking-wide">
              Tamper-Evident System Audit Trail ({auditLogs.length} Events)
            </h3>
          </div>
          <div className="space-y-2.5">
            {auditLogs.map((log) => (
              <div key={log.logId} className="p-4 rounded-xl bg-royal-card border border-[#C5A059]/20 flex items-center justify-between text-[11px]">
                <div>
                  <span className="font-mono-code text-gold-gradient font-bold">{log.action}</span>
                  <p className="text-[#D8D4CA] mt-0.5">{log.details}</p>
                  <span className="text-[10px] text-[#8C887B]">Actor: {log.userName} ({log.userRole})</span>
                </div>
                <span className="text-[10px] text-[#8C887B] font-mono-code">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW: SETTINGS (SECTION 12)
      ========================================================================== */}
      {currentView === 'Settings' && (
        <div className="space-y-4 text-xs">
          <div className="p-6 rounded-2xl bg-royal-card border border-[#C5A059]/25 space-y-2">
            <h3 className="text-base font-luxury text-white tracking-wide">
              TrueMotion QC System Parameters & Rules
            </h3>
            <p className="text-[#A69B82] text-xs">
              Configure QC verification tolerances, AI screening sensitivity, and escrow escrow release rules.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-royal-card border border-white/10 space-y-3">
              <span className="text-xs font-luxury text-white font-bold block">
                Optical Verification Standards
              </span>
              <div className="space-y-2 text-[11px] font-mono-code text-[#D8D4CA]">
                <div className="flex justify-between p-2 rounded-lg bg-[#05080E]">
                  <span>Minimum Evidence Angles:</span>
                  <span className="text-white font-bold">5 Angles (Dial, Crown, Back, Full, Video)</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-[#05080E]">
                  <span>AI OCR Concordance Threshold:</span>
                  <span className="text-[#34D399] font-bold">98.5% Exact Match</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-[#05080E]">
                  <span>COSC Daily Rate Variance:</span>
                  <span className="text-white font-bold">-4s / +6s per day</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-royal-card border border-white/10 space-y-3">
              <span className="text-xs font-luxury text-white font-bold block">
                Escrow & Return Custody Rules
              </span>
              <div className="space-y-2 text-[11px] font-mono-code text-[#D8D4CA]">
                <div className="flex justify-between p-2 rounded-lg bg-[#05080E]">
                  <span>Inspection Window:</span>
                  <span className="text-white font-bold">72 Hours Post-Delivery</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-[#05080E]">
                  <span>Physical Bench Intake:</span>
                  <span className="text-[#E6CA65] font-bold">Disputes & Returns Only</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-[#05080E]">
                  <span>Tamper Seal Serialization:</span>
                  <span className="text-[#34D399] font-bold">Active (VOID Pattern Barcode)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Forensic Dispute Inspection Modal */}
      {forensicDisputeId && (
        <DisputeForensicInspectionModal
          disputeId={forensicDisputeId}
          onClose={() => setForensicDisputeId(null)}
        />
      )}
    </div>
  );
};
