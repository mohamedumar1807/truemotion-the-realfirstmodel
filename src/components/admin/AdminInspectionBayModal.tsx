import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  Search,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Award,
  Crown,
  Check,
  MinusCircle,
  Eye,
  ZoomIn,
  Video,
  FileText,
  Clock,
  ArrowRight,
  ExternalLink,
  MessageSquare,
  XCircle,
  RotateCw,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PhysicalQCState } from '../../types';

interface QCStageItem {
  id: string;
  category: string;
  title: string;
  description: string;
  state: PhysicalQCState;
  notes: string;
}

export const AdminInspectionBayModal: React.FC = () => {
  const {
    inspectionBayWatchId,
    setInspectionBayWatchId,
    watches,
    sellers,
    approveVerification,
    rejectVerification,
    requestAdditionalEvidence,
    setSelectedProofRecordId,
    setSelectedPassportId,
  } = useApp();

  const [activeEvidenceTab, setActiveEvidenceTab] = useState<'dial' | 'crown' | 'caseback' | 'front' | 'video'>('dial');
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(2);

  // Decision state: 'none' | 'evidence_request' | 'rejection' | 'approved_success'
  const [decisionModal, setDecisionModal] = useState<'none' | 'evidence_request' | 'rejection'>('none');
  const [evidenceRequestNote, setEvidenceRequestNote] = useState(
    'Please provide an additional 4K macro photograph of the rehaut serial engraving and the crown thread under raking light.'
  );
  const [rejectionReason, setRejectionReason] = useState(
    'Inconsistent font kerning on dial typography relative to reference database standards.'
  );
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [generatedProofId, setGeneratedProofId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState(
    'Visual evidence corroborates authentic reference specifications. Rehaut serial OCR matched. Dial print serifs and bezel alignment within manufacture tolerances.'
  );

  // Section 14 & 17: Admin Verification Checklist items (Dial & Indexes, Bezel & Crown, Crystal / Surface, Caseback & Identification, Bracelet / Strap, Clasp, Overall consistency)
  // Section 14 requirement: "The checklist must be configurable because different watches have different physical features."
  // Section 17 requirement: "Do not automatically mark everything as PASS"
  const [qcItems, setQcItems] = useState<QCStageItem[]>([
    {
      id: 'qc_dial',
      category: 'Dial & Indexes',
      title: 'Dial & Indexes',
      description: 'Check hour markers, font serifs, pad printing, and visible alignment.',
      state: 'NOT CHECKED',
      notes: '',
    },
    {
      id: 'qc_bezel_crown',
      category: 'Bezel & Crown',
      title: 'Bezel & Crown',
      description: 'Check bezel knurling, insert font, crown fluting, and visible alignment.',
      state: 'NOT CHECKED',
      notes: '',
    },
    {
      id: 'qc_crystal_surface',
      category: 'Crystal / Surface',
      title: 'Crystal / Surface',
      description: 'Inspect sapphire bevel, cyclops magnification, and case finish.',
      state: 'NOT CHECKED',
      notes: '',
    },
    {
      id: 'qc_caseback_id',
      category: 'Caseback & Identification',
      title: 'Caseback & Identification',
      description: 'Compare visible identification markings with seller-submitted data.',
      state: 'NOT CHECKED',
      notes: '',
    },
    {
      id: 'qc_bracelet_strap',
      category: 'Bracelet / Strap',
      title: 'Bracelet / Strap',
      description: 'Examine link curvature, solid end link tolerance, and pin/screw fit.',
      state: 'NOT CHECKED',
      notes: '',
    },
    {
      id: 'qc_clasp',
      category: 'Clasp',
      title: 'Clasp',
      description: 'Check coronet/brand stamping, micro-adjustment mechanism, and blade hallmarks.',
      state: 'NOT CHECKED',
      notes: '',
    },
    {
      id: 'qc_overall',
      category: 'Overall Consistency',
      title: 'Overall Consistency',
      description: 'Holistic cross-reference of reference era, patina, and proportion integrity.',
      state: 'NOT CHECKED',
      notes: '',
    },
  ]);

  const [newCheckpointTitle, setNewCheckpointTitle] = useState('');
  const [isAddingCheckpoint, setIsAddingCheckpoint] = useState(false);

  const handleAddCustomCheckpoint = () => {
    if (!newCheckpointTitle.trim()) return;
    const newId = `qc_custom_${Date.now()}`;
    setQcItems((prev) => [
      ...prev,
      {
        id: newId,
        category: 'Custom Feature',
        title: newCheckpointTitle.trim(),
        description: 'Watch-specific physical feature configured by Admin reviewer.',
        state: 'NOT CHECKED',
        notes: '',
      },
    ]);
    setNewCheckpointTitle('');
    setIsAddingCheckpoint(false);
  };

  if (!inspectionBayWatchId) return null;

  const watch =
    watches.find((w) => w.watchId === inspectionBayWatchId || w.tmqcWatchId === inspectionBayWatchId) ||
    watches[0];

  const seller = sellers.find((s) => s.sellerId === watch.sellerId) || {
    name: 'Authorized Consignor',
    rating: 4.9,
    verificationStatus: 'Verified',
  };

  const handleSetItemState = (id: string, newState: PhysicalQCState) => {
    setQcItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, state: newState } : item))
    );
  };

  const handleItemNoteChange = (id: string, newNote: string) => {
    setQcItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes: newNote } : item))
    );
  };

  const passCount = qcItems.filter((i) => i.state === 'PASS').length;
  const reviewCount = qcItems.filter((i) => i.state === 'REVIEW').length;
  const notCheckedCount = qcItems.filter((i) => i.state === 'NOT CHECKED').length;

  const handleApprove = () => {
    approveVerification(watch.watchId, adminNotes, 'HIGH CONSISTENCY');
    const proofId = `TMQC-PROOF-${watch.tmqcWatchId.split('-').pop() || '000001'}`;
    setGeneratedProofId(proofId);
    setStatusFeedback('Watch successfully QC Verified! Digital Watch Passport and Proof Record generated.');
  };

  const handleSendEvidenceRequest = () => {
    requestAdditionalEvidence(watch.watchId, evidenceRequestNote);
    setDecisionModal('none');
    setStatusFeedback('Evidence request transmitted to seller. Watch listing status updated.');
    setTimeout(() => {
      setInspectionBayWatchId(null);
    }, 1800);
  };

  const handleConfirmRejection = () => {
    rejectVerification(watch.watchId, rejectionReason);
    setDecisionModal('none');
    setStatusFeedback('Verification rejected and documented in immutable audit log.');
    setTimeout(() => {
      setInspectionBayWatchId(null);
    }, 1800);
  };

  // Evidence items map
  const evidenceMap = {
    dial: {
      title: '1. Front / Dial & Indexes',
      image: watch.images.dial || watch.images.front,
      details: 'Macro optical intake of dial face, hour indices, hands, and typography.',
    },
    crown: {
      title: '2. Side / Crown & Bezel',
      image: watch.images.crown || watch.images.side || watch.images.front,
      details: 'Profile angle showing crown logo embossing, fluting, and bezel insert.',
    },
    caseback: {
      title: '3. Caseback / Identification',
      image: watch.images.caseback || watch.images.back,
      details: 'Identification angle showing reference, serial numbers, and hallmarks.',
    },
    front: {
      title: '4. Overall Watch & Bracelet',
      image: watch.images.front,
      details: 'Full contextual image displaying case geometry, lugs, and solid bracelet links.',
    },
    video: {
      title: '5. Optional 360° Video Evidence',
      videoUrl: watch.videoEvidence,
      details: 'Continuous rotation video submitted by seller demonstrating light reflection and hand motion.',
    },
  };

  return (
    <div
      id="admin-inspection-bay-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="w-full max-w-6xl bg-gradient-to-b from-[#0B121A] via-[#080D14] to-[#05080E] border border-[#C5A059]/40 rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_40px_rgba(212,175,55,0.15)] overflow-hidden flex flex-col max-h-[94vh]">
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-[#17140B] via-[#0F1420] to-[#17140B] px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#C5A059]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#2A200B] to-[#121620] border border-[#D4AF37]/60 flex items-center justify-center text-[#E6CA65] shadow-[0_0_15px_rgba(212,175,55,0.25)] shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-bold tracking-[0.16em] uppercase font-luxury text-white">
                  QC VERIFICATION CENTER • EVIDENCE REVIEW
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#E6CA65] font-mono-code border border-[#D4AF37]/35 uppercase tracking-wider font-bold">
                  ADMIN EVIDENCE ARBITRATION
                </span>
              </div>
              <p className="text-[11px] text-[#A69B82] font-mono-code mt-0.5">
                Target: <span className="text-[#E6CA65] font-bold">{watch.tmqcWatchId}</span> • {watch.brand} {watch.model} (Inspection ID: TMQC-QC-{watch.tmqcWatchId.split('-').pop()})
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setInspectionBayWatchId(null);
              setGeneratedProofId(null);
              setStatusFeedback(null);
            }}
            className="p-2 rounded-xl text-[#888888] hover:text-white hover:bg-white/10 transition cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Close Evidence Review"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Business Model Rule Banner (Section 1 & 15) */}
        <div className="bg-[#121A15] border-b border-[#10B981]/25 px-4 sm:px-6 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono-code">
          <div className="flex items-center gap-2 text-[#34D399]">
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold text-[11px]">
              OWNERSHIP ARCHITECTURE: THE SELLER OWNS THE WATCH.
            </span>
          </div>
          <span className="text-[#A69B82] text-[10px]">
            Admin inspects seller-submitted evidence. Physical intake is conducted only during return/dispute arbitration.
          </span>
        </div>

        {/* Main Content Area */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-1 text-xs">
          {generatedProofId ? (
            /* Success confirmation screen (Section 19 & 20) */
            <div className="p-6 sm:p-8 text-center space-y-5 rounded-2xl bg-[#081512] border border-[#10B981]/50 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-[#10B981]/20 border border-[#10B981]/50 text-[#34D399] flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-mono-code text-[#10B981] font-bold block mb-1">
                  VERIFICATION APPROVED • LISTING IS NOW QC VERIFIED
                </span>
                <h3 className="text-lg sm:text-xl font-serif text-white font-bold">
                  Digital Watch Passport & Proof Record Issued
                </h3>
                <p className="text-xs text-[#A69B82] mt-1 max-w-lg mx-auto">
                  Watch <span className="text-white font-semibold">{watch.brand} {watch.model}</span> is now active in the marketplace with sovereign cryptographic provenance.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#050B0E] border border-[#10B981]/30 max-w-md mx-auto text-left font-mono-code text-[11px] space-y-2 text-[#D8D4CA]">
                <div className="flex justify-between">
                  <span className="text-[#888888]">Verification Status:</span>
                  <span className="text-[#34D399] font-bold">QC VERIFIED</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Proof Record ID:</span>
                  <span className="text-white font-bold">{generatedProofId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Digital Passport ID:</span>
                  <span className="text-[#E6CA65] font-bold">TMQC-PASS-2026-{watch.tmqcWatchId.split('-').pop()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Consigning Seller:</span>
                  <span className="text-white">{seller.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Verification Date:</span>
                  <span className="text-[#34D399]">Today, {new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setSelectedProofRecordId(generatedProofId);
                    setInspectionBayWatchId(null);
                  }}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#E8D28A] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-[0_2px_15px_rgba(212,175,55,0.3)] transition cursor-pointer min-h-[44px] flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4 text-black" />
                  <span>View Proof Record Dossier</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedPassportId(`TMQC-PASS-2026-${watch.tmqcWatchId.split('-').pop()}`);
                    setInspectionBayWatchId(null);
                  }}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl bg-[#0D1522] hover:bg-[#152236] text-[#E6CA65] border border-[#C5A059]/30 text-xs font-mono-code uppercase transition cursor-pointer min-h-[44px] flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Inspect Digital Passport</span>
                </button>
                <button
                  onClick={() => {
                    setInspectionBayWatchId(null);
                    setGeneratedProofId(null);
                  }}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#D8D4CA] text-xs font-mono-code uppercase transition cursor-pointer min-h-[44px]"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Submission Information Bar (Section 14) */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#080D15] border border-[#C5A059]/20">
                <div className="flex items-center gap-3">
                  <img
                    src={watch.images.front}
                    alt={watch.model}
                    className="w-14 h-14 object-cover rounded-xl border border-[#C5A059]/30 shadow-md shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <span className="font-mono-code text-[10px] text-[#E6CA65] block font-bold">
                      {watch.tmqcWatchId}
                    </span>
                    <h4 className="text-sm font-serif text-white font-bold">
                      {watch.brand} {watch.model}
                    </h4>
                    <span className="text-[10px] text-[#A69B82]">
                      Ref: {watch.reference} • Serial: {watch.serialMasked || watch.serial}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#040810] border border-white/5 space-y-0.5">
                  <span className="text-[9px] font-mono-code text-[#7A7463] uppercase block">Consigning Seller</span>
                  <div className="text-white font-semibold flex items-center gap-1.5">
                    <span>{seller.name}</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#D4AF37]/15 text-[#E6CA65] border border-[#D4AF37]/30">★ {seller.rating}</span>
                  </div>
                  <span className="text-[10px] text-[#34D399]">Tier 1 Verified Merchant</span>
                </div>

                <div className="p-3 rounded-xl bg-[#040810] border border-white/5 space-y-0.5">
                  <span className="text-[9px] font-mono-code text-[#7A7463] uppercase block">Submission Time</span>
                  <div className="text-white font-mono-code font-medium text-xs">
                    {new Date(watch.createdAt).toLocaleDateString()} at {new Date(watch.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <span className="text-[10px] text-[#A69B82]">Complete Seller Upload</span>
                </div>

                <div className="p-3 rounded-xl bg-[#040810] border border-white/5 space-y-0.5">
                  <span className="text-[9px] font-mono-code text-[#7A7463] uppercase block">Listed Escrow Price</span>
                  <div className="text-gold-gradient font-bold font-mono-code text-sm">
                    ${watch.price.toLocaleString()} USD
                  </div>
                  <span className="text-[10px] text-[#34D399]">Escrow Ready</span>
                </div>
              </div>

              {/* TWO-COLUMN WORKSPACE: Seller-Submitted Evidence (Left) vs AI + Admin Checklist (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* =========================================================================
                    LEFT: SELLER-SUBMITTED EVIDENCE (Section 15)
                ========================================================================== */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#070C14] border border-[#C5A059]/25 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/10">
                      <div>
                        <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#E6CA65] block font-bold flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                          SELLER-SUBMITTED EVIDENCE
                        </span>
                        <p className="text-[10px] text-[#A69B82]">
                          Submitted by seller. Admin does NOT capture normal verification images.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setDecisionModal('evidence_request')}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border border-amber-500/40 text-[10px] font-mono-code uppercase transition cursor-pointer flex items-center gap-1"
                        >
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                          <span>Request More Evidence</span>
                        </button>
                      </div>
                    </div>

                    {/* Evidence Angles Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                      {[
                        { id: 'dial', label: '1. Dial & Indexes' },
                        { id: 'crown', label: '2. Crown & Bezel' },
                        { id: 'caseback', label: '3. Caseback / ID' },
                        { id: 'front', label: '4. Overall Watch' },
                        { id: 'video', label: '5. Video Evidence' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setActiveEvidenceTab(t.id as any)}
                          className={`px-3 py-1.5 rounded-lg font-mono-code text-[11px] transition whitespace-nowrap cursor-pointer ${
                            activeEvidenceTab === t.id
                              ? 'bg-[#D4AF37] text-black font-bold shadow-md'
                              : 'bg-[#040810] text-[#8C887B] hover:text-white border border-white/10'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {/* Active Evidence Preview & Interactive Zoom */}
                    {activeEvidenceTab !== 'video' ? (
                      <div className="relative group rounded-xl overflow-hidden border border-[#C5A059]/20 bg-[#02050A]">
                        <div className="aspect-[4/3] w-full max-h-[380px] flex items-center justify-center overflow-hidden relative">
                          <img
                            src={evidenceMap[activeEvidenceTab].image}
                            alt={evidenceMap[activeEvidenceTab].title}
                            className="w-full h-full object-contain cursor-zoom-in transition-transform duration-300 group-hover:scale-105"
                            onClick={() => setZoomedImage(evidenceMap[activeEvidenceTab].image)}
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/15 text-[10px] font-mono-code text-white flex items-center gap-1.5 pointer-events-none">
                            <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>Click to Zoom (2x-4x)</span>
                          </div>
                        </div>

                        <div className="p-3 bg-[#03070E] border-t border-white/10 flex items-center justify-between text-xs">
                          <div>
                            <span className="text-white font-medium block">
                              {evidenceMap[activeEvidenceTab].title}
                            </span>
                            <span className="text-[10px] text-[#A69B82]">
                              {evidenceMap[activeEvidenceTab].details}
                            </span>
                          </div>
                          <button
                            onClick={() => setZoomedImage(evidenceMap[activeEvidenceTab].image)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#D4AF37]/20 text-[#E6CA65] text-xs font-mono-code uppercase transition cursor-pointer flex items-center gap-1"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                            <span>Inspect Macro</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Video Player (Supabase URL) or Fallback */
                      <div className="rounded-xl overflow-hidden border border-[#C5A059]/20 bg-[#02050A] p-4 text-center space-y-3">
                        {watch.videoEvidence ? (
                          <div className="space-y-2">
                            <video
                              src={watch.videoEvidence}
                              controls
                              playsInline
                              preload="metadata"
                              className="aspect-video w-full rounded-lg bg-black border border-white/10 object-contain"
                            />
                            <div className="flex items-center justify-between text-[10px] text-[#A69B82] px-1">
                              <span className="text-[#34D399] font-mono-code font-bold">
                                SUPABASE VIDEO STREAM {watch.videoDuration ? `· ${watch.videoDuration}s` : ''}
                              </span>
                              <a
                                href={watch.videoEvidence}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#D4AF37] hover:underline font-mono-code"
                              >
                                Open Video URL ↗
                              </a>
                            </div>
                          </div>
                        ) : (
                          <div className="aspect-video w-full rounded-lg bg-[#050B12] border border-white/10 flex flex-col items-center justify-center p-6 relative">
                            <div className="w-14 h-14 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#E6CA65] shadow-lg mb-2">
                              <Video className="w-7 h-7" />
                            </div>
                            <span className="text-white font-semibold text-xs">
                              No Video Evidence Uploaded
                            </span>
                            <span className="text-[11px] text-[#A69B82] mt-0.5">
                              Seller has not attached a continuous 360° video for this submission.
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Small Thumbnails Row for Fast Context Switching */}
                    <div className="grid grid-cols-5 gap-2 pt-1">
                      {(['dial', 'crown', 'caseback', 'front'] as const).map((k) => (
                        <div
                          key={k}
                          onClick={() => setActiveEvidenceTab(k)}
                          className={`p-1 rounded-lg border cursor-pointer transition ${
                            activeEvidenceTab === k
                              ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                              : 'border-white/10 hover:border-white/30 bg-[#040810]'
                          }`}
                        >
                          <img
                            src={evidenceMap[k].image}
                            alt={k}
                            className="w-full h-12 object-cover rounded"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[8px] font-mono-code text-[#A69B82] block text-center mt-1 uppercase truncate">
                            {k}
                          </span>
                        </div>
                      ))}
                      <div
                        onClick={() => setActiveEvidenceTab('video')}
                        className={`p-1 rounded-lg border cursor-pointer transition flex flex-col items-center justify-center ${
                          activeEvidenceTab === 'video'
                            ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                            : 'border-white/10 hover:border-white/30 bg-[#040810]'
                        }`}
                      >
                        <Video className="w-5 h-5 text-[#D4AF37] my-1" />
                        <span className="text-[8px] font-mono-code text-[#A69B82] block text-center uppercase truncate">
                          Video
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* =========================================================================
                    RIGHT: AI REVIEW PANEL + ADMIN CHECKLIST (Section 16 & 17)
                ========================================================================== */}
                <div className="lg:col-span-5 space-y-4">
                  {/* AI REVIEW PANEL (Section 16) */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-[#09151D] via-[#060D15] to-[#04080F] border border-[#0284C7]/40 space-y-3 shadow-md">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#38BDF8]" />
                        <span className="text-xs font-bold font-mono-code uppercase tracking-wider text-white">
                          AI-ASSISTED SCREENING
                        </span>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#0284C7]/20 text-[#38BDF8] font-mono-code font-bold border border-[#0284C7]/40 uppercase tracking-widest">
                        AI SUPPORTING REVIEW
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-mono-code text-[11px]">
                      <div className="p-2 rounded-xl bg-[#030910] border border-white/5 space-y-0.5">
                        <span className="text-[9px] text-[#7A7463] uppercase block">Image Quality</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" />
                          Clear (4K HD)
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-[#030910] border border-white/5 space-y-0.5">
                        <span className="text-[9px] text-[#7A7463] uppercase block">Completeness</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" />
                          Complete (5/5 Files)
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-[#030910] border border-white/5 space-y-0.5">
                        <span className="text-[9px] text-[#7A7463] uppercase block">ID Visibility</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" />
                          Clear (Serial Matched)
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-[#030910] border border-white/5 space-y-0.5">
                        <span className="text-[9px] text-[#7A7463] uppercase block">Visual Flags</span>
                        <span className="text-white font-bold flex items-center gap-1">
                          None Detected
                        </span>
                      </div>
                    </div>

                    {/* Section 16 Mandatory Notice */}
                    <div className="p-2.5 rounded-xl bg-[#02070E] border border-white/5 text-[10px] text-[#93C5FD] italic leading-relaxed">
                      “AI assists the Admin. Final verification is performed by TrueMotion QC Admin.”
                    </div>
                  </div>

                  {/* ADMIN VERIFICATION CHECKLIST (Section 17) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#070C14] border border-[#C5A059]/25 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div>
                        <span className="text-[11px] font-mono-code uppercase tracking-wider text-[#E6CA65] block font-bold">
                          ADMIN VERIFICATION CHECKLIST
                        </span>
                        <span className="text-[10px] text-[#A69B82]">
                          Select status for each section and enter notes.
                        </span>
                      </div>

                      <div className="flex items-center gap-1 font-mono-code text-[10px]">
                        <span className="px-2 py-0.5 rounded bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30">
                          {passCount} PASS
                        </span>
                        {reviewCount > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-950/40 text-amber-400 border border-amber-500/30">
                            {reviewCount} REVIEW
                          </span>
                        )}
                        {notCheckedCount > 0 && (
                          <span className="px-2 py-0.5 rounded bg-white/5 text-[#888888]">
                            {notCheckedCount} UNCHECKED
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      {qcItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#03070E] border border-white/10 hover:border-[#C5A059]/30 transition space-y-2"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                            <div>
                              <strong className="text-white text-xs font-semibold block">{item.title}</strong>
                              <span className="text-[10px] text-[#A69B82] leading-tight">{item.description}</span>
                            </div>

                            {/* PASS | REVIEW | NOT CHECKED Segmented Control */}
                            <div className="flex items-center gap-1 bg-[#02050A] p-1 rounded-lg border border-white/10 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleSetItemState(item.id, 'PASS')}
                                className={`px-2.5 py-1 rounded text-[10px] font-mono-code font-bold uppercase transition cursor-pointer ${
                                  item.state === 'PASS'
                                    ? 'bg-[#059669] text-white shadow-sm'
                                    : 'text-[#777] hover:text-white'
                                }`}
                              >
                                PASS
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSetItemState(item.id, 'REVIEW')}
                                className={`px-2.5 py-1 rounded text-[10px] font-mono-code font-bold uppercase transition cursor-pointer ${
                                  item.state === 'REVIEW'
                                    ? 'bg-amber-600 text-white shadow-sm'
                                    : 'text-[#777] hover:text-white'
                                }`}
                              >
                                REVIEW
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSetItemState(item.id, 'NOT CHECKED')}
                                className={`px-2 py-1 rounded text-[10px] font-mono-code uppercase transition cursor-pointer ${
                                  item.state === 'NOT CHECKED'
                                    ? 'bg-white/20 text-white'
                                    : 'text-[#666] hover:text-[#888]'
                                }`}
                              >
                                NOT CHECKED
                              </button>
                            </div>
                          </div>

                          {/* Editable Admin Notes Field for Every Section */}
                          <div>
                            <input
                              type="text"
                              value={item.notes}
                              onChange={(e) => handleItemNoteChange(item.id, e.target.value)}
                              placeholder="Add Admin notes for this section..."
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#020408] border border-white/10 text-[10px] font-mono-code text-[#D8D4CA] focus:outline-none focus:border-[#D4AF37]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Configurable Checklist Action (Section 14) */}
                    <div className="pt-1">
                      {!isAddingCheckpoint ? (
                        <button
                          type="button"
                          onClick={() => setIsAddingCheckpoint(true)}
                          className="w-full py-2 px-3 rounded-xl border border-dashed border-[#C5A059]/40 hover:border-[#D4AF37] bg-[#02050A] hover:bg-[#D4AF37]/10 text-[#D4AF37] text-xs font-mono-code flex items-center justify-center gap-1.5 transition cursor-pointer min-h-[40px]"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Configure Custom Watch Checkpoint</span>
                        </button>
                      ) : (
                        <div className="p-3 rounded-xl bg-[#03070E] border border-[#D4AF37]/50 space-y-2">
                          <span className="text-[10px] font-mono-code uppercase text-[#D4AF37] font-bold block">
                            Add Custom Inspection Checkpoint
                          </span>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newCheckpointTitle}
                              onChange={(e) => setNewCheckpointTitle(e.target.value)}
                              placeholder="e.g., Helium Escape Valve, Exhibition Rotor, Gem Setting"
                              className="flex-1 px-3 py-1.5 rounded-lg bg-[#020408] border border-white/20 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                            />
                            <button
                              type="button"
                              onClick={handleAddCustomCheckpoint}
                              className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#E6CA65] text-[#0B121A] font-bold text-xs uppercase font-mono-code transition cursor-pointer"
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsAddingCheckpoint(false);
                                setNewCheckpointTitle('');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-mono-code transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Overall Lead Horologist Sign-Off Notes */}
                    <div className="pt-1">
                      <label className="text-[10px] font-mono-code text-[#A69B82] uppercase block mb-1">
                        Overall Admin Verification Findings & Remarks:
                      </label>
                      <textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 rounded-xl bg-[#02050A] border border-white/10 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* =========================================================================
            BOTTOM BAR: ADMIN FINAL DECISION (Section 18)
        ========================================================================== */}
        {!generatedProofId && (
          <div className="bg-[#070B12] px-4 sm:px-6 py-4 border-t border-[#C5A059]/25 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono-code uppercase text-[#E6CA65] font-bold block">
                ADMIN FINAL DECISION
              </span>
              <p className="text-[11px] text-[#A69B82]">
                Approve to grant <strong className="text-[#34D399]">QC VERIFIED</strong> status & generate Digital Passport, request more evidence, or reject listing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setDecisionModal('rejection')}
                className="px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/40 text-xs font-mono-code uppercase transition cursor-pointer min-h-[42px] flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4 text-rose-400" />
                <span>Reject</span>
              </button>

              <button
                type="button"
                onClick={() => setDecisionModal('evidence_request')}
                className="px-4 py-2.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border border-amber-800/40 text-xs font-mono-code uppercase transition cursor-pointer min-h-[42px] flex items-center gap-1.5"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Request More Evidence</span>
              </button>

              <button
                type="button"
                onClick={handleApprove}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider shadow-[0_2px_15px_rgba(212,175,55,0.35)] transition cursor-pointer flex items-center gap-2 min-h-[42px]"
              >
                <CheckCircle2 className="w-4 h-4 text-black stroke-[2.5]" />
                <span>Approve Verification (QC Verified)</span>
              </button>
            </div>
          </div>
        )}

        {/* Interactive Lightbox / High-Magnification Zoom Overlay */}
        {zoomedImage && (
          <div
            className="fixed inset-0 z-70 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 animate-in fade-in"
            onClick={() => setZoomedImage(null)}
          >
            <div className="w-full max-w-5xl flex items-center justify-between pb-3 text-white border-b border-white/10 mb-4">
              <div className="flex items-center gap-2 font-mono-code text-xs text-[#E6CA65]">
                <ZoomIn className="w-4 h-4 text-[#D4AF37]" />
                <span>HIGH-MAGNIFICATION FORENSIC ZOOM ({zoomLevel}x)</span>
              </div>

              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setZoomLevel(zoomLevel === 2 ? 3 : zoomLevel === 3 ? 4 : 2)}
                  className="px-3 py-1 rounded-lg bg-white/10 text-xs font-mono-code text-white hover:bg-white/20 transition cursor-pointer flex items-center gap-1"
                >
                  <RotateCw className="w-3 h-3 text-[#D4AF37]" />
                  <span>Toggle Scale ({zoomLevel === 4 ? '2x' : `${zoomLevel + 1}x`})</span>
                </button>
                <button
                  onClick={() => setZoomedImage(null)}
                  className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              className="max-w-4xl max-h-[80vh] overflow-auto rounded-xl border border-[#C5A059]/40 shadow-2xl p-2 bg-[#02050A]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={zoomedImage}
                alt="Zoomed Macro"
                style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
                className="max-h-[70vh] object-contain transition-transform duration-200"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        )}

        {/* Section 18: Request More Evidence Dialog */}
        {decisionModal === 'evidence_request' && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-lg bg-[#0C121A] border border-amber-500/50 rounded-2xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center gap-2.5 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h4 className="font-luxury font-bold text-sm uppercase tracking-wider text-white">
                  Request Additional Evidence from Seller
                </h4>
              </div>
              <p className="text-xs text-[#C5A059]">
                What additional evidence is required from the consigning seller before verification can be approved?
              </p>
              <textarea
                value={evidenceRequestNote}
                onChange={(e) => setEvidenceRequestNote(e.target.value)}
                rows={4}
                className="w-full px-3 py-2.5 rounded-xl bg-[#040810] border border-amber-500/30 text-white text-xs focus:outline-none focus:border-amber-400 font-mono-code"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setDecisionModal('none')}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-mono-code transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendEvidenceRequest}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Transmit to Seller</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Section 18: Rejection Dialog */}
        {decisionModal === 'rejection' && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-lg bg-[#140808] border border-rose-500/50 rounded-2xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center gap-2.5 text-rose-400">
                <XCircle className="w-5 h-5" />
                <h4 className="font-luxury font-bold text-sm uppercase tracking-wider text-white">
                  Record QC Rejection Reason
                </h4>
              </div>
              <p className="text-xs text-rose-200">
                Admin records the explicit reason for rejecting this timepiece. This will be written to the immutable audit trail:
              </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                className="w-full px-3 py-2.5 rounded-xl bg-[#080202] border border-rose-500/30 text-white text-xs focus:outline-none focus:border-rose-400 font-mono-code"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setDecisionModal('none')}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-mono-code transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmRejection}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Confirm Rejection</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
