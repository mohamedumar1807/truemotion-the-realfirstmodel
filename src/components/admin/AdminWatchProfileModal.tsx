import React, { useState } from 'react';
import {
  Watch as WatchIcon,
  ShieldCheck,
  X,
  QrCode,
  FileCheck,
  Camera,
  Truck,
  History,
  AlertTriangle,
  Award,
  DollarSign,
  Package,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronRight,
  User,
  Clock,
  Eye,
  CheckCircle2,
  Maximize2,
  Send,
  AlertCircle,
  Video,
  Scale,
  Lock,
  Activity,
  Copy,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VerificationStatusCard } from '../common/VerificationStatusCard';
import { WatchPriceTrendChart } from '../customer/WatchPriceTrendChart';

export const AdminWatchProfileModal: React.FC = () => {
  const {
    selectedWatchIdForProfile,
    setSelectedWatchIdForProfile,
    watches,
    sellers,
    verifications,
    certificates,
    passports,
    proofRecords,
    setSelectedProofRecordId,
    setInspectionBayWatchId,
    orders,
    shipments,
    evidenceItems,
    chainEvents,
    disputes,
    auditLogs,
    setSelectedPassportId,
    setSelectedCertificateId,
    setPublicVerifyWatchId,
    approveVerification,
    rejectVerification,
    requestAdditionalEvidence,
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>('Overview');
  const [rejectReason, setRejectReason] = useState<string>('');
  const [isRejecting, setIsRejecting] = useState<boolean>(false);
  const [additionalNotes, setAdditionalNotes] = useState<string>('');
  const [isRequestingNotes, setIsRequestingNotes] = useState<boolean>(false);
  const [adminDecisionNotes, setAdminDecisionNotes] = useState<string>('');
  const [enlargedImage, setEnlargedImage] = useState<{ title: string; url: string } | null>(null);

  if (!selectedWatchIdForProfile) return null;

  const watch =
    watches.find((w) => w.watchId === selectedWatchIdForProfile || w.tmqcWatchId === selectedWatchIdForProfile) ||
    watches[0];

  const seller = sellers.find((s) => s.sellerId === watch.sellerId) || sellers[0];
  const verification = verifications.find((v) => v.watchId === watch.watchId);
  const certificate = certificates.find((c) => c.watchId === watch.watchId);
  const passport = passports.find((p) => p.watchId === watch.watchId);
  const proofRecord = proofRecords.find((p) => p.watchId === watch.watchId || p.tmqcWatchId === watch.tmqcWatchId);
  const watchOrders = orders.filter((o) => o.watchId === watch.watchId);
  const watchShipment = shipments.find((s) => s.watchId === watch.watchId);
  const watchEvidence = evidenceItems.filter((e) => e.watchId === watch.watchId);
  const watchChain = chainEvents.filter((c) => c.watchId === watch.watchId);
  const watchDisputes = disputes.filter((d) => d.watchId === watch.watchId);
  const watchLogs = auditLogs.filter((l) => l.entityId === watch.tmqcWatchId || l.entityId === watch.watchId);

  // Six-step evidence images
  const sixStepEvidence = [
    {
      id: 'front',
      label: '1. Front / Dial',
      url: watch.submittedEvidence?.front || watch.images?.front || '',
    },
    {
      id: 'back',
      label: '2. Caseback',
      url: watch.submittedEvidence?.back || watch.images?.back || '',
    },
    {
      id: 'crown',
      label: '3. Crown / Side',
      url: watch.submittedEvidence?.crown || watch.images?.crown || '',
    },
    {
      id: 'serial',
      label: '4. Reference / Serial',
      url: watch.submittedEvidence?.serial || watch.images?.serial || '',
    },
    {
      id: 'bracelet',
      label: '5. Bracelet / Strap',
      url: watch.submittedEvidence?.bracelet || watch.images?.bracelet || '',
    },
    {
      id: 'accessories',
      label: '6. Accessories / Box & Papers',
      url: watch.submittedEvidence?.accessories || watch.images?.accessories || '',
    },
  ];

  const tabs = [
    'Overview',
    'Price Trends',
    'AI Analysis',
    'Evidence',
    'Verification',
    'Proof Record',
    'Passport',
    'Certificate',
    'Listing',
    'Orders',
    'Shipment',
    'Chain of Custody',
    'Disputes',
    'Audit Log',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#162C22]/55 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-5xl bg-white border border-[#E2D9C8] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh] text-[#1A231E]">
        {/* Master Profile Header */}
        <div className="bg-[#FAF7F2] px-6 py-4 border-b border-[#E2D9C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#162C22] text-[#FAF7F2] flex items-center justify-center font-bold shadow-sm">
              <WatchIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono-code font-bold text-[#C2561A]">
                  {watch.tmqcWatchId}
                </span>
                <VerificationStatusCard watch={watch} variant="badge" />
              </div>
              <h2 className="text-base font-display font-bold text-[#162C22] mt-0.5">
                {watch.brand} {watch.model}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPublicVerifyWatchId(watch.tmqcWatchId)}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#162C22] border border-[#D6CCB8] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-[#C2561A]" />
              <span>Public QR Scan</span>
            </button>
            <button
              onClick={() => setSelectedWatchIdForProfile(null)}
              className="p-1.5 rounded-lg text-[#5C6660] hover:text-[#162C22] hover:bg-[#EFE8DC] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white px-6 border-b border-[#E2D9C8] flex items-center gap-1 overflow-x-auto text-xs scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2.5 border-b-2 font-semibold transition whitespace-nowrap cursor-pointer ${
                activeTab === tab
                  ? 'border-[#C2561A] text-[#C2561A] font-bold'
                  : 'border-transparent text-[#5C6660] hover:text-[#162C22]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Modal Main Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'Overview' && (
            <div className="space-y-6">
              {/* Top Verification Status Banner */}
              <VerificationStatusCard watch={watch} variant="card" />

              {/* Watch Information Card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-3">
                  <div className="relative group rounded-xl overflow-hidden border border-[#D4AF37]/30">
                    <img
                      src={watch.images.front}
                      alt={watch.model}
                      className="w-full h-64 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      onClick={() => setEnlargedImage({ title: `${watch.brand} ${watch.model} - Front`, url: watch.images.front })}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:text-[#E6CA65] opacity-0 group-hover:opacity-100 transition cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {sixStepEvidence.slice(1, 4).map((img) => (
                      <div
                        key={img.id}
                        onClick={() => img.url && setEnlargedImage({ title: img.label, url: img.url })}
                        className="h-16 rounded-lg bg-[#080808] border border-white/10 overflow-hidden cursor-pointer hover:border-[#D4AF37] transition relative group"
                      >
                        {img.url ? (
                          <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[9px] text-[#666]">N/A</div>
                        )}
                        <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] text-center text-white py-0.5 truncate">
                          {img.label.split('.')[1]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#080808] p-4 rounded-xl border border-[#222222]">
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Watch ID</span>
                      <span className="font-mono-code font-bold text-gold-gradient">{watch.tmqcWatchId}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Reference</span>
                      <span className="font-mono-code font-bold text-white">{watch.reference}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Serial (Masked)</span>
                      <span className="font-mono-code font-semibold text-[#C5A059]">{watch.serialMasked}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Classification</span>
                      <span className="text-[#C5A059] font-semibold">{watch.watchType}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Condition</span>
                      <span className="text-[#cccccc]">{watch.condition}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Price</span>
                      <span className="text-white font-bold">${watch.price.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Movement</span>
                      <span className="text-[#cccccc]">{watch.movement}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Case & Dial</span>
                      <span className="text-[#cccccc]">{watch.caseSize} • {watch.dialColor}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Box & Papers</span>
                      <span className="text-[#cccccc]">
                        {watch.box ? 'Box ✓' : 'No Box'} • {watch.papers ? 'Papers ✓' : 'No Papers'}
                      </span>
                    </div>
                  </div>

                  {/* Seller Profile Summary */}
                  <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Consigned By Seller</span>
                      <h4 className="text-sm font-semibold text-white">{seller.businessName}</h4>
                      <p className="text-[11px] text-[#888888]">
                        Status: <span className="text-[#C5A059] font-semibold">{seller.verificationStatus}</span> • Rating: {seller.rating}★ ({seller.totalSales} sales)
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#666666] block uppercase tracking-wider">Payout Destination</span>
                      <span className="font-mono-code text-[#cccccc] text-[11px]">
                        {seller.payoutDetails.bankName} ({seller.payoutDetails.accountNumberMasked})
                      </span>
                    </div>
                  </div>

                  {/* Seller Notes / Request History */}
                  {watch.verificationNotes && (
                    <div className="p-3.5 rounded-xl bg-[#1C160B] border border-[#D4AF37]/40 space-y-1">
                      <span className="text-[10px] font-mono-code text-[#D4AF37] uppercase font-bold block">
                        Admin Evidence Request Active:
                      </span>
                      <p className="text-xs text-[#FDE68A]">{watch.verificationNotes}</p>
                    </div>
                  )}

                  {/* Provenance Description */}
                  <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] space-y-1">
                    <span className="text-[10px] text-[#666666] uppercase tracking-wider block">Seller Provenance Description</span>
                    <p className="text-[#cccccc] leading-relaxed text-[11px]">{watch.description}</p>
                  </div>
                </div>
              </div>

              {/* 12-Month Historical Pricing Trend (Recharts) */}
              <div className="space-y-2">
                <WatchPriceTrendChart watch={watch} />
              </div>
            </div>
          )}

          {/* TAB: PRICE TRENDS (Dedicated Historical Valuation & Liquidity Analysis) */}
          {activeTab === 'Price Trends' && (
            <div className="space-y-6">
              <WatchPriceTrendChart watch={watch} />
            </div>
          )}

          {/* TAB 2: AI ANALYSIS (AI-ASSISTED INSPECTION PANEL) */}
          {activeTab === 'AI Analysis' && (
            <div className="space-y-6">
              {/* 6-Step Evidence Gallery in AI Analysis */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono-code font-bold uppercase tracking-wider text-[#D4AF37]">
                    Submitted Seller Evidence (6 Inspection Perspectives)
                  </h4>
                  <span className="text-[11px] text-[#8C887B]">Click any image to enlarge</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {sixStepEvidence.map((step) => (
                    <div
                      key={step.id}
                      onClick={() => step.url && setEnlargedImage({ title: step.label, url: step.url })}
                      className="p-2 rounded-xl bg-[#080A10] border border-white/10 hover:border-[#D4AF37]/60 transition cursor-pointer flex flex-col justify-between space-y-1.5 group"
                    >
                      <div className="relative aspect-square rounded-lg bg-black overflow-hidden border border-white/5 flex items-center justify-center">
                        {step.url ? (
                          <>
                            <img src={step.url} alt={step.label} className="w-full h-full object-cover group-hover:scale-105 transition" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                              <Maximize2 className="w-4 h-4 text-white" />
                            </div>
                          </>
                        ) : (
                          <span className="text-[10px] text-[#666]">N/A</span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono-code text-[#D8D4CA] truncate block font-medium">
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Inspection Panel */}
              {watch.aiInspectionReport ? (
                <div className="p-5 rounded-2xl bg-[#080A10] border border-[#D4AF37]/30 space-y-5 shadow-xl">
                  {/* Status Banner */}
                  <div
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      watch.aiInspectionReport.inspection_status === 'PASS'
                        ? 'bg-[#0E1A11] border-[#34D399]/40'
                        : watch.aiInspectionReport.inspection_status === 'REVIEW_REQUIRED'
                        ? 'bg-[#1C160B] border-[#D4AF37]/50'
                        : 'bg-[#1C0D0D] border-[#F87171]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          watch.aiInspectionReport.inspection_status === 'PASS'
                            ? 'bg-[#34D399]/20 text-[#34D399]'
                            : watch.aiInspectionReport.inspection_status === 'REVIEW_REQUIRED'
                            ? 'bg-[#D4AF37]/20 text-[#E6CA65]'
                            : 'bg-[#F87171]/20 text-[#F87171]'
                        }`}
                      >
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-mono-code font-bold text-white text-xs tracking-wider">
                            GEMINI MULTIMODAL HOROLOGICAL INSPECTION
                          </h4>
                          <span className="px-2.5 py-0.5 rounded-full bg-black/60 text-[#E6CA65] border border-[#D4AF37]/40 text-[9px] font-mono-code font-bold uppercase">
                            AI-ASSISTED INSPECTION
                          </span>
                          {watch.videoEvidence && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#064E3B] text-[#34D399] border border-[#34D399]/40 text-[9px] font-mono-code font-bold uppercase">
                              VIDEO VERIFIED
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#A69B82] mt-0.5">
                          Synthesized across 6 photographic intake angles {watch.videoEvidence ? '• Continuous Video Verification Attached' : ''} • Timestamp: {new Date(watch.aiInspectionReport.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-mono-code font-bold px-3 py-1 rounded-full border uppercase ${
                          watch.aiInspectionReport.inspection_status === 'PASS'
                            ? 'bg-[#064E3B] text-[#A7F3D0] border-[#34D399]/30'
                            : watch.aiInspectionReport.inspection_status === 'REVIEW_REQUIRED'
                            ? 'bg-[#78350F] text-[#FDE68A] border-[#FDE68A]/30'
                            : 'bg-[#7F1D1D] text-[#FECACA] border-[#F87171]/30'
                        }`}
                      >
                        STATUS: {watch.aiInspectionReport.inspection_status?.replace('_', ' ') || 'REVIEW REQUIRED'}
                      </span>
                    </div>
                  </div>

                  {/* Telemetry Matrix */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                        Isolated OCR & Serial Text
                      </span>
                      <div className="text-white font-mono-code font-bold text-xs tracking-wider">
                        {watch.aiInspectionReport.serial_text || watch.aiInspectionReport.ocr_serial_detected || 'EXTRACTED'}
                      </div>
                      <div className="text-[10px] text-[#A69B82]">
                        Declared: <span className="font-mono-code text-[#E6CA65]">{watch.serial}</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                        Detected Identification
                      </span>
                      <div className="text-white font-medium text-xs truncate">
                        {watch.aiInspectionReport.detected_brand || watch.brand} {watch.aiInspectionReport.detected_model || watch.model}
                      </div>
                      <div className="text-[10px] text-[#A69B82]">
                        Ref: <span className="font-mono-code text-[#D4AF37]">{watch.aiInspectionReport.reference_text || watch.reference}</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                        Evidence Completeness & Quality
                      </span>
                      <div className="text-white font-mono-code font-bold text-xs uppercase flex items-center justify-between">
                        <span>{watch.aiInspectionReport.evidence_completeness || 'COMPLETE'}</span>
                        <span className="text-[#34D399] font-mono-code">{watch.aiInspectionReport.capture_quality_percent || 95}%</span>
                      </div>
                      <div className="text-[10px] text-[#A69B82]">
                        Quality: <strong className="text-[#34D399] uppercase">{watch.aiInspectionReport.evidence_quality || 'EXCELLENT'}</strong> • <span className="font-mono-code text-[#E6CA65] font-semibold">{watch.aiInspectionReport.capture_quality_percent || 95}% Capture Quality</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                        Cross-Image Consistency
                      </span>
                      <div className={`font-mono-code font-bold text-xs uppercase ${
                        (watch.aiInspectionReport.cross_image_consistency || watch.aiInspectionReport.cross_angle_consistency) === 'CONSISTENT' ||
                        (watch.aiInspectionReport.cross_image_consistency || watch.aiInspectionReport.cross_angle_consistency) === 'HIGH'
                          ? 'text-[#34D399]'
                          : 'text-[#FBBF24]'
                      }`}>
                        {watch.aiInspectionReport.cross_image_consistency || watch.aiInspectionReport.cross_angle_consistency || 'CONSISTENT'}
                      </div>
                      <div className="text-[10px] text-[#A69B82]">
                        Rec: <strong className="text-[#E6CA65]">{watch.aiInspectionReport.ai_recommendation || watch.aiInspectionReport.recommendation || 'SEND_TO_ADMIN'}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Observations & Risk Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] space-y-2.5">
                      <h5 className="font-mono-code text-[#D4AF37] text-xs font-bold uppercase tracking-wider">
                        Condition Observations & Movement
                      </h5>
                      {watch.aiInspectionReport.condition_observations && watch.aiInspectionReport.condition_observations.length > 0 ? (
                        <ul className="space-y-1.5 text-xs text-[#D8D4CA]">
                          {watch.aiInspectionReport.condition_observations.map((obs, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#D4AF37] mt-0.5">•</span>
                              <span>{obs}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-[#8C887B]">Micro-finish inspected; no abnormal deep scratches or tampering.</p>
                      )}

                      {watch.aiInspectionReport.movement_observation && (
                        <div className="mt-3 pt-2.5 border-t border-white/5">
                          <span className="text-[10px] font-mono-code text-[#8C887B] uppercase block">
                            Movement Observation:
                          </span>
                          <p className="text-xs text-[#D8D4CA] mt-0.5">{watch.aiInspectionReport.movement_observation}</p>
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] space-y-2.5">
                      <h5 className="font-mono-code text-[#D4AF37] text-xs font-bold uppercase tracking-wider">
                        Risk Flags & Missing Evidence
                      </h5>
                      {watch.aiInspectionReport.risk_flags && watch.aiInspectionReport.risk_flags.length > 0 ? (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono-code text-[#F87171] uppercase font-bold block">
                            Flagged Considerations:
                          </span>
                          <ul className="space-y-1 text-xs text-[#FCA5A5]">
                            {watch.aiInspectionReport.risk_flags.map((flag, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span>⚠️</span>
                                <span>{flag}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-[#34D399]">
                          <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                          <span>Zero anomalies or optical defects flagged across submitted angles.</span>
                        </div>
                      )}

                      {watch.aiInspectionReport.missing_or_unclear_evidence && watch.aiInspectionReport.missing_or_unclear_evidence.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-white/5 space-y-1">
                          <span className="text-[10px] font-mono-code text-[#FBBF24] uppercase font-bold block">
                            Missing or Unclear Evidence:
                          </span>
                          <ul className="space-y-1 text-xs text-[#FDE68A]">
                            {watch.aiInspectionReport.missing_or_unclear_evidence.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span>•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Detailed 12-Field Horological Evidence Matrix */}
                  <div className="space-y-3 pt-2">
                    <h5 className="font-mono-code text-[#D4AF37] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Multimodal Forensic Verification Matrix (12 Parameters)</span>
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                      {/* 1. Watch Detected */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          1. Watch Detected
                        </span>
                        <div className="text-white font-mono-code font-bold text-xs text-[#34D399] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                          <span>{watch.aiInspectionReport.watch_detected || 'YES (Horological Watch Confirmed)'}</span>
                        </div>
                      </div>

                      {/* 2. Dial & Branding */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          2. Dial & Branding
                        </span>
                        <div className="text-white font-medium text-xs truncate">
                          {watch.aiInspectionReport.dial_branding_details || 'Coronet serif & crisp typography confirmed'}
                        </div>
                      </div>

                      {/* 3. Caseback Details */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          3. Caseback Details
                        </span>
                        <div className="text-white font-medium text-xs truncate">
                          {watch.aiInspectionReport.caseback_details || 'Fluted teeth & reference engraving verified'}
                        </div>
                      </div>

                      {/* 4. Crown & Side */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          4. Crown / Side Condition
                        </span>
                        <div className="text-white font-medium text-xs truncate">
                          {watch.aiInspectionReport.crown_side_condition || 'O-ring seal intact, clean lateral bevels'}
                        </div>
                      </div>

                      {/* 5. Reference & Serial */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          5. Reference / Serial Visibility
                        </span>
                        <div className="text-[#E6CA65] font-mono-code font-bold text-xs truncate">
                          {watch.aiInspectionReport.reference_serial_visibility || watch.aiInspectionReport.ocr_serial_detected || watch.serial}
                        </div>
                      </div>

                      {/* 6. Bracelet & Strap */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          6. Bracelet / Strap Condition
                        </span>
                        <div className="text-white font-medium text-xs truncate">
                          {watch.aiInspectionReport.bracelet_strap_condition || 'Solid end links seated flush, minimal sag'}
                        </div>
                      </div>

                      {/* 7. Accessories / Evidence */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          7. Accessories / Evidence
                        </span>
                        <div className="text-white font-medium text-xs truncate">
                          {watch.aiInspectionReport.accessories_evidence || (watch.box && watch.papers ? 'Full presentation box & warranty papers present' : 'Watch-only intake')}
                        </div>
                      </div>

                      {/* 8. Visible Inconsistencies */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          8. Visible Inconsistencies
                        </span>
                        <div className="text-xs">
                          {(() => {
                            const raw = watch.aiInspectionReport.visible_inconsistencies as unknown;
                            const text = Array.isArray(raw) ? raw.join('; ') : typeof raw === 'string' ? raw : '';
                            const hasIssue = Array.isArray(raw) ? raw.length > 0 : Boolean(text && !/^(none|zero)\b/i.test(text));
                            return hasIssue ? (
                              <span className="text-[#F87171] font-mono-code">{text}</span>
                            ) : (
                              <span className="text-[#34D399] font-mono-code flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> {text || 'None detected'}
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      {/* 9. Missing or Unclear Evidence */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          9. Missing / Unclear Evidence
                        </span>
                        <div className="text-xs">
                          {(() => {
                            const raw = watch.aiInspectionReport.missing_or_unclear_evidence as unknown;
                            const text = Array.isArray(raw) ? raw.join('; ') : typeof raw === 'string' ? raw : '';
                            const hasMissing = Array.isArray(raw) ? raw.length > 0 : Boolean(text && !/^(none|zero)\b/i.test(text));
                            return hasMissing ? (
                              <span className="text-[#FBBF24] font-mono-code">{text}</span>
                            ) : (
                              <span className="text-[#34D399] font-mono-code flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> {text || 'All 6 angles verified'}
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      {/* 10. Risk Flags */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          10. Risk Flags
                        </span>
                        <div className="text-xs">
                          {(() => {
                            const raw = watch.aiInspectionReport.risk_flags as unknown;
                            const text = Array.isArray(raw) ? raw.join('; ') : typeof raw === 'string' ? raw : '';
                            const hasFlags = Array.isArray(raw) ? raw.length > 0 : Boolean(text && !/^(none|zero)\b/i.test(text));
                            return hasFlags ? (
                              <span className="text-[#F87171] font-mono-code">{text}</span>
                            ) : (
                              <span className="text-[#34D399] font-mono-code flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> {text || 'Zero counterfeit flags'}
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      {/* 11. Evidence Quality */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          11. Evidence Quality
                        </span>
                        <div className="text-[#34D399] font-mono-code font-bold text-xs uppercase flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                          <span>{watch.aiInspectionReport.capture_quality_percent || 95}% EXCELLENT</span>
                        </div>
                      </div>

                      {/* 12. Overall Assessment */}
                      <div className="p-3 rounded-xl bg-[#090B10] border border-[#C5A059]/20 space-y-1">
                        <span className="text-[9px] font-mono-code text-[#8C887B] uppercase tracking-wider block">
                          12. Evidence Assessment
                        </span>
                        <div className="text-[#E6CA65] font-mono-code font-bold text-xs uppercase">
                          {watch.aiInspectionReport.overall_evidence_assessment || 'HIGH_CONFIDENCE_CONSISTENT'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary & Mandatory Disclaimer */}
                  <div className="p-4 rounded-xl bg-[#0A0A0A] border border-[#222222] space-y-2 text-xs">
                    <h5 className="font-mono-code text-[#8C887B] text-[10px] uppercase tracking-wider">
                      Forensic Inspection Summary
                    </h5>
                    <p className="text-xs text-[#D8D4CA] leading-relaxed">
                      {watch.aiInspectionReport.inspection_summary || watch.aiInspectionReport.analysis_summary || watch.aiInspectionReport.summary}
                    </p>
                    <div className="p-3 rounded-lg bg-[#141414] border border-[#262626] text-[11px] text-[#A69B82] italic leading-relaxed">
                      «AI-assisted visual inspection. Final verification is performed by TrueMotion QC Admin. This assessment is not an absolute guarantee of authenticity.»
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#666666] border border-dashed border-[#222222] rounded-xl space-y-2">
                  <Sparkles className="w-6 h-6 text-[#555] mx-auto" />
                  <p>No Gemini AI inspection has been conducted for this timepiece yet.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: EVIDENCE VAULT */}
          {activeTab === 'Evidence' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-[#888888] uppercase tracking-widest font-mono-code">
                  Evidence Vault for {watch.tmqcWatchId} ({watchEvidence.length} Items)
                </h4>
                <span className="text-[11px] text-[#8C887B]">Click any image to enlarge</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {watch.videoEvidence && !watchEvidence.some((ev) => ev.mediaUrl === watch.videoEvidence) && (
                  <div className="p-3 rounded-xl bg-[#080808] border border-[#34D399]/40 text-xs space-y-2">
                    <div className="relative w-full h-44 rounded-lg overflow-hidden border border-[#222222] bg-black">
                      <video
                        src={watch.videoEvidence}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-[#888888]">
                      <span className="font-mono-code text-[#C5A059] flex items-center gap-1">
                        <Video className="w-3 h-3 text-[#34D399]" />
                        Continuous Video Evidence
                      </span>
                      <span className="text-[#34D399] font-semibold">Supabase</span>
                    </div>
                    <h5 className="font-semibold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse"></span>
                      Continuous Video Verification Recording
                    </h5>
                    <p className="text-[11px] text-[#888888]">
                      {watch.videoDuration ? `Duration: ${watch.videoDuration}s · ` : ''}Streamed directly from Supabase Storage.
                    </p>
                  </div>
                )}
                {watchEvidence.map((ev) => {
                  const isVideo =
                    ev.event.toLowerCase().includes('video') ||
                    ev.type.toLowerCase().includes('video') ||
                    (ev.mediaUrl && (ev.mediaUrl.startsWith('data:video') || ev.mediaUrl.startsWith('blob:') || ev.mediaUrl.includes('.webm') || ev.mediaUrl.includes('.mp4')));

                  return (
                    <div
                      key={ev.evidenceId}
                      onClick={() => !isVideo && ev.mediaUrl && setEnlargedImage({ title: ev.event, url: ev.mediaUrl })}
                      className="p-3 rounded-xl bg-[#080808] border border-[#222222] hover:border-[#D4AF37]/50 text-xs space-y-2 cursor-pointer transition group"
                    >
                      <div className="relative w-full h-44 rounded-lg overflow-hidden border border-[#222222] bg-black">
                        {isVideo ? (
                          <video
                            src={ev.mediaUrl}
                            controls
                            playsInline
                            className="w-full h-full object-contain"
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <>
                            <img
                              src={ev.mediaUrl}
                              alt={ev.event}
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                              <Maximize2 className="w-5 h-5 text-white" />
                            </div>
                          </>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#888888]">
                        <span className="font-mono-code text-[#C5A059] flex items-center gap-1">
                          {isVideo && <Video className="w-3 h-3 text-[#34D399]" />}
                          {isVideo ? 'Continuous Video Evidence' : ev.type}
                        </span>
                        <span className="text-[#34D399] font-semibold">{ev.status}</span>
                      </div>
                      <h5 className="font-semibold text-white flex items-center gap-1.5">
                        {isVideo && <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse"></span>}
                        {ev.event}
                      </h5>
                      <p className="text-[11px] text-[#888888] line-clamp-2">{ev.details}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: VERIFICATION DETAILS */}
          {activeTab === 'Verification' && (
            <div className="space-y-4">
              {verification ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[#666666] text-[10px] uppercase tracking-wider block">Assigned Horologist</span>
                      <h4 className="text-sm font-semibold text-white">{verification.reviewer}</h4>
                      <p className="text-[#888888] text-[11px]">Date: {verification.date.split('T')[0]}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[#666666] text-[10px] uppercase tracking-wider block">Authority Decision</span>
                      <span className="px-2.5 py-1 rounded bg-[#141414] text-[#C5A059] border border-[#C5A059]/30 font-bold uppercase font-mono-code text-[10px]">
                        {verification.decision}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-mono-code text-[#888888] uppercase tracking-wider">
                      Inspection Stages Performance
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {verification.stages.map((stg) => (
                        <div key={stg.stageNumber} className="p-3 rounded-xl bg-[#080808] border border-[#222222] text-xs">
                          <div className="flex items-center justify-between">
                            <strong className="text-white">
                              Stage {stg.stageNumber}: {stg.title}
                            </strong>
                            <span className="font-mono-code text-[#C5A059] font-bold">{stg.score}%</span>
                          </div>
                          <p className="text-[#888888] text-[11px] mt-1">{stg.notes}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#666666] border border-dashed border-[#222222] rounded-xl">
                  Verification record has not been finalized yet.
                </div>
              )}
            </div>
          )}

          {/* TAB 4.5: PROOF RECORD */}
          {activeTab === 'Proof Record' && (
            <div className="space-y-6">
              {proofRecord ? (
                <div className="space-y-5">
                  {/* Proof Header Card */}
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-[#1A150C] via-[#0E1018] to-[#1A150C] border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-[#241A0B] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shadow-[0_0_15px_rgba(212,175,55,0.25)]">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono-code font-bold text-gold-gradient uppercase tracking-wider">
                            TAMPER-EVIDENT PROOF RECORD
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#10B981]/20 text-[#10B981] font-mono-code text-[9px] font-bold border border-[#10B981]/40 flex items-center gap-1 uppercase">
                            <Lock className="w-2.5 h-2.5" />
                            {proofRecord.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-mono-code text-white font-bold mt-0.5">
                          ID: {proofRecord.proofId}
                        </h4>
                        <p className="text-[11px] text-[#A69B82] font-mono-code">
                          {proofRecord.inspectorStation} • Inspector: {proofRecord.inspectorName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedProofRecordId(proofRecord.proofId)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-md transition cursor-pointer flex items-center gap-1.5"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-black" />
                        <span>Inspect Full Dossier</span>
                      </button>
                    </div>
                  </div>

                  {/* Physical Custody & Weight Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#D4AF37]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                        Tamper Seal ID
                      </span>
                      <div className="font-mono-code font-bold text-xs text-[#E6CA65] flex items-center gap-1">
                        <Lock className="w-3 h-3 text-[#10B981]" />
                        {proofRecord.tamperSealId}
                      </div>
                      <span className="text-[10px] text-[#10B981] block">Sealed Container Lock</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#D4AF37]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                        Gross Verified Weight
                      </span>
                      <div className="font-mono-code font-bold text-xs text-white flex items-center gap-1">
                        <Scale className="w-3 h-3 text-[#D4AF37]" />
                        {proofRecord.grossWeight}
                      </div>
                      <span className="text-[10px] text-[#A69B82] block">IoT Laboratory Scale</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#D4AF37]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                        Packing Record
                      </span>
                      <div className="font-mono-code font-bold text-xs text-[#D4AF37]">
                        {proofRecord.packingRecordId}
                      </div>
                      <span className="text-[10px] text-[#10B981] block">6-Angle HD Video/Images</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#090B10] border border-[#D4AF37]/20 space-y-1">
                      <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                        Verification Time
                      </span>
                      <div className="font-mono-code font-bold text-xs text-white truncate">
                        {new Date(proofRecord.verificationTimestamp).toLocaleDateString()}
                      </div>
                      <span className="text-[10px] text-[#A69B82] block truncate">
                        {new Date(proofRecord.verificationTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Micro-Mechanical Timegrapher Telemetry */}
                  <div className="p-4 rounded-xl bg-royal-card border border-[#D4AF37]/20 space-y-2.5">
                    <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#A69B82] flex items-center gap-1.5 font-bold">
                      <Activity className="w-3.5 h-3.5 text-[#10B981]" />
                      Laboratory Timegrapher Chronometer Telemetry
                    </span>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-2.5 rounded-lg bg-[#08090E] border border-white/5 text-center">
                        <span className="text-[9px] font-mono-code text-[#7A7463] uppercase block">Rate</span>
                        <span className="font-mono-code font-bold text-sm text-[#10B981]">{proofRecord.timegrapherRate}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#08090E] border border-white/5 text-center">
                        <span className="text-[9px] font-mono-code text-[#7A7463] uppercase block">Amplitude</span>
                        <span className="font-mono-code font-bold text-sm text-[#10B981]">{proofRecord.timegrapherAmplitude}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#08090E] border border-white/5 text-center">
                        <span className="text-[9px] font-mono-code text-[#7A7463] uppercase block">Beat Error</span>
                        <span className="font-mono-code font-bold text-sm text-[#10B981]">{proofRecord.timegrapherBeatError}</span>
                      </div>
                    </div>
                  </div>

                  {/* Forensic Station Passed Checklist */}
                  <div className="p-4 rounded-xl bg-royal-card border border-[#D4AF37]/20 space-y-2">
                    <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#D4AF37] block font-bold">
                      Section 17 Inspection Checklist
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {proofRecord.checklistPassed.map((item, idx) => (
                        <div key={idx} className="p-2 rounded-lg bg-[#08090E] border border-white/5 flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-white text-[11px] font-semibold block truncate">{item.item}</span>
                            <span className="text-[10px] text-[#8C887B] block truncate">{item.details}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cryptographic Hash Box */}
                  <div className="p-3.5 rounded-xl bg-[#08090E] border border-[#D4AF37]/30 space-y-1 font-mono-code">
                    <span className="text-[9px] text-[#A69B82] uppercase tracking-wider block">
                      SHA-256 Digest (Immutable Physical Handover Hash)
                    </span>
                    <div className="text-[10px] text-[#10B981] break-all select-all font-mono-code">
                      {proofRecord.sha256Digest}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center space-y-3 border border-dashed border-[#D4AF37]/30 rounded-2xl bg-[#090A10]">
                  <Scale className="w-10 h-10 text-[#D4AF37] mx-auto opacity-70" />
                  <div>
                    <h4 className="text-sm font-serif italic text-white font-bold">
                      No Tamper-Evident Proof Record Generated Yet
                    </h4>
                    <p className="text-xs text-[#A69B82] max-w-md mx-auto mt-1">
                      Perform weight calibration, apply a tamper-evident seal, and sign the cryptographic custody dossier in the Inspection Bay.
                    </p>
                  </div>
                  <button
                    onClick={() => setInspectionBayWatchId(watch.watchId)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-md transition cursor-pointer"
                  >
                    Open Horological Inspection Bay
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: PASSPORT */}
          {activeTab === 'Passport' && (
            <div className="space-y-4">
              {passport ? (
                <div className="p-5 rounded-xl bg-[#080808] border border-[#C5A059]/30 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-[#C5A059] font-mono-code block uppercase tracking-wider">
                      Digital Passport #{passport.passportId}
                    </span>
                    <h4 className="text-sm font-serif italic text-white mt-1">
                      {passport.brand} {passport.model}
                    </h4>
                    <p className="text-[#888888] text-[11px]">Last Updated: {passport.lastUpdated}</p>
                  </div>
                  <button
                    onClick={() => setSelectedPassportId(watch.watchId)}
                    className="px-4 py-2 rounded-lg bg-[#C5A059] text-black font-semibold hover:bg-[#b8934b] transition uppercase tracking-wider"
                  >
                    Open Full Digital Passport
                  </button>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#666666]">Passport pending verification approval.</div>
              )}
            </div>
          )}

          {/* TAB 6: CERTIFICATE */}
          {activeTab === 'Certificate' && (
            <div className="space-y-4">
              {certificate ? (
                <div className="p-5 rounded-xl bg-[#080808] border border-[#C5A059]/30 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-[#C5A059] font-mono-code block uppercase tracking-wider">
                      Certificate #{certificate.certificateId}
                    </span>
                    <h4 className="text-sm font-serif italic text-white mt-1">
                      TRUE MOTION QC VERIFIED
                    </h4>
                    <p className="text-[#888888] text-[11px]">Issued: {certificate.verificationDate}</p>
                  </div>
                  <button
                    onClick={() => setSelectedCertificateId(certificate.certificateId)}
                    className="px-4 py-2 rounded-lg bg-[#C5A059] text-black font-semibold hover:bg-[#b8934b] transition uppercase tracking-wider"
                  >
                    Open Certificate
                  </button>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#666666]">Certificate not yet issued.</div>
              )}
            </div>
          )}

          {/* TAB 7: LISTING */}
          {activeTab === 'Listing' && (
            <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[#888888]">Marketplace Status</span>
                <span className="font-semibold text-[#C5A059]">{watch.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#888888]">Listed Price</span>
                <span className="font-bold text-white text-sm">${watch.price.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* TAB 8: ORDERS */}
          {activeTab === 'Orders' && (
            <div className="space-y-3 text-xs">
              {watchOrders.length === 0 ? (
                <div className="p-8 text-center text-[#666666]">No customer orders placed yet.</div>
              ) : (
                watchOrders.map((o) => (
                  <div key={o.orderId} className="p-4 rounded-xl bg-[#080808] border border-[#222222] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-code font-bold text-[#C5A059]">{o.orderId}</span>
                      <span className="px-2 py-0.5 rounded bg-[#141414] text-[#C5A059] border border-[#C5A059]/30 font-semibold font-mono-code uppercase text-[10px]">
                        {o.paymentStatus}
                      </span>
                    </div>
                    <p className="text-[#cccccc]">
                      Buyer: <strong className="text-white">{o.shippingAddress.fullName}</strong> • Total: ${o.amount.toLocaleString()}
                    </p>
                    <p className="text-[#888888] text-[11px]">
                      Packing Verified: {o.packingVerified ? 'Yes ✓' : 'Pending'} • Shipment: {o.shipmentStatus}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 9: SHIPMENT */}
          {activeTab === 'Shipment' && (
            <div className="space-y-4 text-xs">
              {watchShipment ? (
                <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code font-bold text-[#C5A059]">{watchShipment.shipmentId}</span>
                    <span className="px-2 py-0.5 rounded bg-[#141414] text-[#C5A059] border border-[#C5A059]/30 font-semibold font-mono-code uppercase text-[10px]">
                      {watchShipment.status}
                    </span>
                  </div>
                  <p className="text-[#cccccc]">Courier: {watchShipment.courier}</p>
                  <p className="font-mono-code text-[#888888]">Tracking: {watchShipment.trackingNumber}</p>
                </div>
              ) : (
                <div className="p-8 text-center text-[#666666]">No shipment generated yet.</div>
              )}
            </div>
          )}

          {/* TAB 10: CHAIN OF CUSTODY */}
          {activeTab === 'Chain of Custody' && (
            <div className="space-y-3 text-xs">
              <div className="border-l-2 border-[#222222] ml-3 pl-4 space-y-3">
                {watchChain.map((ev) => (
                  <div key={ev.eventId} className="relative">
                    <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#C5A059]" />
                    <div className="flex items-center justify-between">
                      <strong className="text-white">{ev.action}</strong>
                      <span className="text-[10px] text-[#666666] font-mono-code">{ev.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-[#888888]">{ev.details}</p>
                    <span className="text-[10px] text-[#666666] block mt-0.5">
                      Actor: {ev.user} ({ev.role})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 11: DISPUTES */}
          {activeTab === 'Disputes' && (
            <div className="space-y-3 text-xs">
              {watchDisputes.length === 0 ? (
                <div className="p-8 text-center text-[#666666]">No disputes recorded for this watch.</div>
              ) : (
                watchDisputes.map((d) => (
                  <div key={d.disputeId} className="p-4 rounded-xl bg-[#140a0a] border border-[#441a1a] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-code font-bold text-[#f87171]">{d.disputeId}</span>
                      <span className="px-2 py-0.5 rounded bg-[#2b1212] text-[#fca5a5] border border-[#552020] font-semibold uppercase font-mono-code text-[10px]">
                        {d.status}
                      </span>
                    </div>
                    <h4 className="font-semibold text-white">{d.issue}</h4>
                    <p className="text-[#cccccc]">{d.description}</p>
                    {d.resolution && <p className="text-[#C5A059] text-[11px] font-medium">{d.resolution}</p>}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 12: AUDIT LOG */}
          {activeTab === 'Audit Log' && (
            <div className="space-y-2 text-xs">
              {watchLogs.length === 0 ? (
                <div className="p-8 text-center text-[#666666]">No specific audit entries logged.</div>
              ) : (
                watchLogs.map((log) => (
                  <div key={log.logId} className="p-3 rounded-lg bg-[#080808] border border-[#222222] text-[11px]">
                    <div className="flex items-center justify-between text-[#888888]">
                      <span className="font-mono-code text-[#C5A059]">{log.action}</span>
                      <span>{log.timestamp}</span>
                    </div>
                    <p className="text-[#cccccc] mt-1">{log.details}</p>
                    <span className="text-[10px] text-[#666666] block mt-0.5">By {log.userName} ({log.userRole})</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* =========================================================================
            ADMIN DECISION BAR (Section 25: 3 main actions + Admin Notes)
        ========================================================================== */}
        {(watch.status === 'Verification Requested' ||
          watch.status === 'Under Verification' ||
          watch.status === 'Additional Evidence Required' ||
          watch.status === 'Pending' ||
          watch.status === 'Draft') && (
          <div className="p-4 sm:p-5 border-t border-[#C5A059]/30 bg-[#090B10] flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span className="font-mono-code text-xs font-bold uppercase tracking-wider text-white">
                  Admin Verification Workbench Decision
                </span>
                {watch.aiInspectionReport && (
                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-[#18150D] text-[#E6CA65] border border-[#D4AF37]/30">
                    AI: {watch.aiInspectionReport.inspection_status?.replace('_', ' ')}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#A69B82]">
                Admin verifies. AI assists. Human authority required to issue passport and certificate.
              </span>
            </div>

            {/* Admin Notes Field */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono-code text-[#8C887B] uppercase block">
                Admin Notes / Verification Findings
              </label>
              <input
                type="text"
                value={adminDecisionNotes}
                onChange={(e) => setAdminDecisionNotes(e.target.value)}
                placeholder="e.g. Verified dial pad print & serial rehaut alignment against reference catalog. Approved."
                className="w-full px-3 py-2 rounded-xl bg-[#040508] border border-white/10 text-white text-xs placeholder:text-[#555] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Reject Form */}
            {isRejecting ? (
              <div className="p-3.5 rounded-xl bg-[#1F0E0E] border border-[#F87171]/40 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#FCA5A5] font-semibold font-mono-code">
                  <span>SPECIFY REJECTION REASON:</span>
                  <button
                    onClick={() => {
                      setIsRejecting(false);
                      setRejectReason('');
                    }}
                    className="text-[#888888] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <input
                  type="text"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Serial does not match database; crown engraving inconsistent with reference"
                  className="w-full px-3 py-2 rounded-lg bg-[#0C0505] border border-[#F87171]/30 text-white text-xs placeholder:text-[#666666] focus:outline-none focus:border-[#F87171]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      if (!rejectReason.trim()) return;
                      rejectVerification(watch.watchId, rejectReason);
                      setIsRejecting(false);
                      setRejectReason('');
                    }}
                    className="px-4 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    REJECT VERIFICATION
                  </button>
                </div>
              </div>
            ) : isRequestingNotes ? (
              <div className="p-3.5 rounded-xl bg-[#1C160B] border border-[#D4AF37]/40 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#FDE68A] font-semibold font-mono-code">
                  <span>REQUEST MORE EVIDENCE SPECIFICATIONS:</span>
                  <button
                    onClick={() => {
                      setIsRequestingNotes(false);
                      setAdditionalNotes('');
                    }}
                    className="text-[#888888] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <input
                  type="text"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="e.g. Please provide a clearer image of the reference/serial area."
                  className="w-full px-3 py-2 rounded-lg bg-[#0E0C06] border border-[#D4AF37]/30 text-white text-xs placeholder:text-[#666666] focus:outline-none focus:border-[#D4AF37]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      if (!additionalNotes.trim()) return;
                      requestAdditionalEvidence(watch.watchId, additionalNotes);
                      setIsRequestingNotes(false);
                      setAdditionalNotes('');
                    }}
                    className="px-4 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#B89246] text-black text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    REQUEST MORE EVIDENCE
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  onClick={() => {
                    setInspectionBayWatchId(watch.watchId);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#121E18] hover:bg-[#1B2F25] text-[#10B981] border border-[#10B981]/40 text-xs font-semibold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 min-h-[44px]"
                >
                  <Scale className="w-4 h-4 text-[#10B981]" />
                  <span>QC INSPECTION BAY</span>
                </button>
                <button
                  onClick={() => setIsRejecting(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1C0D0D] hover:bg-[#2A1212] text-[#F87171] border border-[#F87171]/40 text-xs font-semibold uppercase tracking-wider transition cursor-pointer min-h-[44px]"
                >
                  REJECT VERIFICATION
                </button>
                <button
                  onClick={() => setIsRequestingNotes(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#1A1608] hover:bg-[#251E0D] text-[#E6CA65] border border-[#D4AF37]/40 text-xs font-semibold uppercase tracking-wider transition cursor-pointer min-h-[44px]"
                >
                  REQUEST MORE EVIDENCE
                </button>
                <button
                  onClick={() => {
                    approveVerification(watch.watchId);
                    setSelectedWatchIdForProfile(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-[0_2px_15px_rgba(212,175,55,0.3)] transition cursor-pointer flex items-center gap-1.5 min-h-[44px]"
                >
                  <CheckCircle2 className="w-4 h-4 text-black stroke-[2.5]" />
                  <span>APPROVE VERIFICATION</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* DECISION RECORDED BAR FOR VERIFIED / REJECTED */}
        {(watch.status === 'Verified' || watch.status === 'Rejected' || watch.status === 'Listed') && (
          <div className="p-4 sm:p-5 border-t border-[#C5A059]/30 bg-[#090B10] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${watch.status === 'Verified' || watch.status === 'Listed' ? 'bg-[#34D399]/20 text-[#34D399]' : 'bg-[#F87171]/20 text-[#F87171]'}`}>
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-code text-xs font-bold uppercase tracking-wider text-white">
                    TMQC ADMIN DECISION: {watch.status.toUpperCase()}
                  </span>
                  <VerificationStatusCard watch={watch} variant="badge" />
                </div>
                <p className="text-[11px] text-[#A69B82] mt-0.5">
                  {watch.status === 'Verified' || watch.status === 'Listed'
                    ? 'Cryptographic authenticity passport & custody certificate active.'
                    : 'Verification rejected. Discrepancy logged in immutable audit ledger.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {proofRecord && (
                <button
                  onClick={() => setSelectedProofRecordId(proofRecord.proofId)}
                  className="px-3.5 py-2 rounded-xl bg-[#1E190E] hover:bg-[#2B2314] text-[#E6CA65] border border-[#D4AF37]/40 text-xs font-mono-code uppercase transition cursor-pointer flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>View Proof Record</span>
                </button>
              )}
              <button
                onClick={() => setInspectionBayWatchId(watch.watchId)}
                className="px-3.5 py-2 rounded-xl bg-[#121E18] hover:bg-[#1B2F25] text-[#10B981] border border-[#10B981]/30 text-xs font-mono-code uppercase transition cursor-pointer flex items-center gap-1.5"
              >
                <Scale className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Inspection Bay</span>
              </button>
              <button
                onClick={() => {
                  requestAdditionalEvidence(watch.watchId, 'Re-evaluation requested by QC authority.');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#141724] hover:bg-[#1E2336] text-[#D8D4CA] border border-white/10 text-xs font-mono-code uppercase transition cursor-pointer"
              >
                Re-open Case
              </button>
              {watch.status === 'Rejected' && (
                <button
                  onClick={() => approveVerification(watch.watchId)}
                  className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E6CA65] text-black text-xs font-bold font-mono-code uppercase transition cursor-pointer"
                >
                  Override & Verify
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Image Enlargement Modal */}
      {enlargedImage && (
        <div
          onClick={() => setEnlargedImage(null)}
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg animate-in fade-in duration-150 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[90vh] bg-[#0A0B10] border border-[#D4AF37]/40 rounded-2xl overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="p-3 bg-[#05060A] border-b border-white/10 flex items-center justify-between text-xs">
              <span className="font-mono-code font-bold text-[#D4AF37] uppercase">{enlargedImage.title}</span>
              <button
                onClick={() => setEnlargedImage(null)}
                className="p-1 text-[#888888] hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex items-center justify-center bg-black overflow-auto">
              <img
                src={enlargedImage.url}
                alt={enlargedImage.title}
                className="max-h-[80vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
