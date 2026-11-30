import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  QrCode,
  FileCheck,
  Eye,
  Camera,
  Truck,
  History,
  AlertTriangle,
  Award,
  Layers,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Crown,
  Cloud,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WatchPriceTrendChart } from '../customer/WatchPriceTrendChart';

export const DigitalPassportModal: React.FC = () => {
  const {
    selectedPassportId,
    setSelectedPassportId,
    passports,
    watches,
    proofRecords = [],
    setSelectedProofRecordId,
    evidenceItems,
    shipments,
    chainEvents,
    disputes,
    setSelectedCertificateId,
    setPublicVerifyWatchId,
    openGoogleDriveVault,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'specs' | 'originalEvidence' | 'packingEvidence' | 'shipment' | 'custody' | 'disputes'
  >('specs');

  if (!selectedPassportId) return null;

  // Find passport & associated watch
  const passport =
    passports.find((p) => p.passportId === selectedPassportId || p.watchId === selectedPassportId) ||
    passports[0];

  const watch = watches.find((w) => w.watchId === passport.watchId) || watches[0];

  const proofRecord = proofRecords.find(
    (p) => p.watchId === watch.watchId || p.tmqcWatchId === watch.tmqcWatchId || p.proofId === passport.proofRecordId
  );

  // Associated records
  const watchEvidence = evidenceItems.filter((e) => e.watchId === watch.watchId);
  const originalEvidence = watchEvidence.filter((e) => e.type === 'Original Photos' || e.type === 'AI Inspection Images' || e.type === 'OCR Results');
  const packingEvidence = watchEvidence.filter((e) => e.type === 'Packing Evidence');
  const watchShipment = shipments.find((s) => s.watchId === watch.watchId);
  const watchChain = chainEvents.filter((c) => c.watchId === watch.watchId);
  const watchDisputes = disputes.filter((d) => d.watchId === watch.watchId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-gradient-to-b from-[#0F111A] via-[#090A10] to-[#07080C] border border-[#D4AF37]/35 rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_30px_rgba(212,175,55,0.15)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Passport Header with Official Digital Security Ribbon */}
        <div className="bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B] px-6 py-5 border-b border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shadow-[0_0_15px_rgba(212,175,55,0.25)]">
              <Crown className="w-6 h-6 text-[#E6CA65]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold tracking-[0.16em] uppercase font-luxury text-white">
                  DIGITAL WATCH PASSPORT
                </h3>
                <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-[#1A160C] text-[#D4AF37] font-mono-code border border-[#D4AF37]/40 uppercase tracking-widest font-bold">
                  GENEVA SEAL
                </span>
              </div>
              <p className="text-xs text-[#A69B82] font-mono-code mt-0.5">
                Sovereign ID: <span className="font-bold text-gold-gradient">{passport.tmqcWatchId}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {proofRecord && (
              <button
                onClick={() => setSelectedProofRecordId(proofRecord.proofId)}
                className="px-3 py-1.5 text-xs rounded-lg bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/40 flex items-center gap-1.5 transition font-semibold tracking-wide shadow-sm cursor-pointer"
                title="Open Cryptographic Proof Record Dossier"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="hidden sm:inline">Proof Record</span>
              </button>
            )}
            <button
              onClick={() => openGoogleDriveVault(watch.watchId)}
              className="px-3 py-1.5 text-xs rounded-lg bg-[#18150D] hover:bg-[#251E0E] text-[#D4AF37] border border-[#D4AF37]/40 flex items-center gap-1.5 transition font-semibold tracking-wide shadow-sm cursor-pointer"
              title="Sync Digital Watch Passport to Google Drive"
            >
              <Cloud className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Save to Drive</span>
            </button>
            <button
              onClick={() => {
                setPublicVerifyWatchId(watch.tmqcWatchId);
              }}
              className="px-3 py-1.5 text-xs rounded-lg bg-[#141724] hover:bg-[#1E2336] text-[#E6CA65] border border-[#D4AF37]/30 flex items-center gap-1.5 transition font-medium tracking-wide shadow-sm cursor-pointer"
              title="Test public view"
            >
              <QrCode className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Public QR</span>
            </button>
            <button
              onClick={() => setSelectedPassportId(null)}
              className="p-1.5 rounded-lg text-[#888888] hover:text-white hover:bg-[#1A1D2C] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[#0A0B10] px-6 border-b border-[#D4AF37]/20 flex items-center gap-2 overflow-x-auto text-xs scrollbar-none">
          <button
            onClick={() => setActiveTab('specs')}
            className={`px-4 py-3 border-b-2 font-medium transition whitespace-nowrap tracking-wider text-xs ${
              activeTab === 'specs'
                ? 'border-[#D4AF37] text-gold-gradient font-bold'
                : 'border-transparent text-[#8C887B] hover:text-[#E6CA65]'
            }`}
          >
            Passport Specs
          </button>
          <button
            onClick={() => setActiveTab('originalEvidence')}
            className={`px-4 py-3 border-b-2 font-medium transition whitespace-nowrap tracking-wider text-xs ${
              activeTab === 'originalEvidence'
                ? 'border-[#D4AF37] text-gold-gradient font-bold'
                : 'border-transparent text-[#8C887B] hover:text-[#E6CA65]'
            }`}
          >
            Forensic QC Evidence ({originalEvidence.length})
          </button>
          <button
            onClick={() => setActiveTab('packingEvidence')}
            className={`px-4 py-3 border-b-2 font-medium transition whitespace-nowrap tracking-wider text-xs ${
              activeTab === 'packingEvidence'
                ? 'border-[#D4AF37] text-gold-gradient font-bold'
                : 'border-transparent text-[#8C887B] hover:text-[#E6CA65]'
            }`}
          >
            Tamper Seal Proof ({packingEvidence.length})
          </button>
          <button
            onClick={() => setActiveTab('shipment')}
            className={`px-4 py-3 border-b-2 font-medium transition whitespace-nowrap tracking-wider text-xs ${
              activeTab === 'shipment'
                ? 'border-[#D4AF37] text-gold-gradient font-bold'
                : 'border-transparent text-[#8C887B] hover:text-[#E6CA65]'
            }`}
          >
            Armored Transit
          </button>
          <button
            onClick={() => setActiveTab('custody')}
            className={`px-4 py-3 border-b-2 font-medium transition whitespace-nowrap tracking-wider text-xs ${
              activeTab === 'custody'
                ? 'border-[#D4AF37] text-gold-gradient font-bold'
                : 'border-transparent text-[#8C887B] hover:text-[#E6CA65]'
            }`}
          >
            Custody Chain ({watchChain.length})
          </button>
          {watchDisputes.length > 0 && (
            <button
              onClick={() => setActiveTab('disputes')}
              className={`px-4 py-3 border-b-2 font-medium transition whitespace-nowrap tracking-wider text-xs ${
                activeTab === 'disputes'
                  ? 'border-[#F87171] text-[#F87171] font-bold'
                  : 'border-transparent text-[#F87171]/70 hover:text-[#F87171]'
              }`}
            >
              Disputes ({watchDisputes.length})
            </button>
          )}
        </div>

        {/* Passport Content Body */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {/* TAB: SPECS & OVERVIEW */}
          {activeTab === 'specs' && (
            <div className="space-y-6">
              {/* Document Identity Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-royal-card p-6 rounded-2xl border border-[#D4AF37]/25">
                <div className="md:col-span-1">
                  <div className="relative group overflow-hidden rounded-xl border border-[#D4AF37]/30 shadow-lg">
                    <img
                      src={watch.images.front}
                      alt={watch.model}
                      className="w-full h-56 object-cover transform group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-sm border border-[#D4AF37]/40 text-[9px] font-mono-code font-bold text-[#E6CA65]">
                      HALLMARK CERTIFIED
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4 text-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37] font-mono-code block font-semibold">
                        HAUTE HORLOGERIE REGISTER
                      </span>
                      <h2 className="text-2xl font-serif text-white mt-0.5">
                        {passport.brand} {passport.model}
                      </h2>
                      <p className="text-[#A69B82] font-mono-code tracking-wide">Reference: {passport.reference}</p>
                    </div>
                    <div className="w-16 h-16 bg-[#12141F] border border-[#D4AF37]/30 p-1.5 rounded-xl flex items-center justify-center shrink-0 shadow-inner">
                      <QrCode className="w-12 h-12 text-[#D4AF37]" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-[#0B0C12] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[10px] text-[#7A7463] block uppercase tracking-wider font-mono-code">Serial (Masked)</span>
                      <span className="font-mono-code font-bold text-gold-gradient">{passport.serialMasked}</span>
                    </div>
                    <div className="p-3 bg-[#0B0C12] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[10px] text-[#7A7463] block uppercase tracking-wider font-mono-code">Watch Type</span>
                      <span className="font-medium text-white">{passport.watchType}</span>
                    </div>
                    <div className="p-3 bg-[#0B0C12] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[10px] text-[#7A7463] block uppercase tracking-wider font-mono-code">Condition</span>
                      <span className="font-medium text-[#E6CA65]">{passport.condition}</span>
                    </div>
                    <div className="p-3 bg-[#0B0C12] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[10px] text-[#7A7463] block uppercase tracking-wider font-mono-code">Movement Caliber</span>
                      <span className="font-medium text-white">{watch.movement}</span>
                    </div>
                    <div className="p-3 bg-[#0B0C12] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[10px] text-[#7A7463] block uppercase tracking-wider font-mono-code">Year of Manufacture</span>
                      <span className="font-medium text-white">{watch.year}</span>
                    </div>
                    <div className="p-3 bg-[#0B0C12] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[10px] text-[#7A7463] block uppercase tracking-wider font-mono-code">Audit Date</span>
                      <span className="font-medium text-white">{passport.verificationDate}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#17140C] to-[#0D0F16] border border-[#D4AF37]/35 text-[#D8D4CA]">
                    <span className="font-bold block mb-1 text-gold-gradient font-mono-code text-[11px] tracking-wider uppercase">
                      TrueMotion QC Authority Decision:
                    </span>
                    <p className="text-[11px] leading-relaxed text-[#D8D4CA] font-light">{passport.humanReviewerDecision}</p>
                  </div>
                </div>
              </div>

              {/* AI Inspection Findings Box */}
              <div className="p-5 rounded-2xl bg-royal-card border border-[#D4AF37]/25 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-2 font-luxury tracking-wide">
                    <Sparkles className="w-4 h-4 text-[#D4AF37]" /> Forensic Optical & Calibration Findings
                  </span>
                  <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] font-mono-code border border-[#D4AF37]/40 uppercase tracking-widest font-bold">
                    7-STAGE FORENSIC SCAN
                  </span>
                </div>
                <p className="text-xs text-[#D8D4CA] leading-relaxed font-light">
                  {passport.aiFindingsSummary}
                </p>
                <p className="text-[11px] text-[#8C887B] font-mono-code">
                  {watch.inspectionFindings}
                </p>
              </div>

              {/* Certificate Quick Trigger */}
              <div className="p-5 rounded-2xl bg-royal-card border border-[#D4AF37]/35 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#1C170E] border border-[#D4AF37]/40 flex items-center justify-center text-[#E6CA65]">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-white block tracking-wide">
                      Official Horological Verification Certificate ({passport.certificateId})
                    </span>
                    <span className="text-[#8C887B] text-[11px] font-light">
                      Legal and forensic verification assessment register
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCertificateId(passport.certificateId)}
                  className="px-4 py-2 rounded-xl btn-royal-gold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Inspect Certificate
                </button>
              </div>

              {/* Tamper-Evident Proof Record Dossier */}
              {proofRecord && (
                <div className="p-5 rounded-2xl bg-royal-card border border-[#10B981]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#091E13] border border-[#10B981]/40 flex items-center justify-center text-[#10B981] shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white block tracking-wide">
                          Tamper-Evident Proof Record Dossier ({proofRecord.proofId})
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 text-[10px] font-mono-code font-bold">
                          SEALED
                        </span>
                      </div>
                      <span className="text-[#8C887B] text-[11px] font-light mt-0.5 block">
                        Tamper Seal #{proofRecord.tamperSealId} • Gross Weight: {proofRecord.grossWeightGrams}g • SHA-256 Ledger
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedProofRecordId(proofRecord.proofId)}
                    className="px-4 py-2 rounded-xl bg-[#121E18] hover:bg-[#1B2F25] text-[#10B981] border border-[#10B981]/50 uppercase tracking-wider text-xs font-semibold cursor-pointer transition flex items-center justify-center gap-1.5 self-end sm:self-auto"
                  >
                    <span>Inspect Dossier</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* 12-Month Historical Pricing Trend (Recharts) */}
              <div className="space-y-2 pt-2">
                <WatchPriceTrendChart watch={watch} />
              </div>
            </div>
          )}

          {/* TAB: ORIGINAL EVIDENCE */}
          {activeTab === 'originalEvidence' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] font-mono-code text-[#D4AF37]">
                  Forensic Intake & High-Resolution Macro Vault
                </h4>
                <span className="text-xs text-[#8C887B] font-mono-code">ID: {passport.tmqcWatchId}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {originalEvidence.map((ev) => (
                  <div
                    key={ev.evidenceId}
                    className="p-3.5 rounded-2xl bg-royal-card border border-[#D4AF37]/25 text-xs space-y-2.5"
                  >
                    <div className="overflow-hidden rounded-xl border border-[#D4AF37]/20">
                      <img
                        src={ev.mediaUrl}
                        alt={ev.event}
                        className="w-full h-40 object-cover hover:scale-105 transition duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-[#8C887B]">
                        <span className="font-mono-code text-gold-gradient font-semibold">{ev.type}</span>
                        <span>{ev.timestamp.split('T')[0]}</span>
                      </div>
                      <h5 className="font-semibold text-white mt-1">{ev.event}</h5>
                      <p className="text-[11px] text-[#8C887B] line-clamp-2 mt-1 font-light leading-relaxed">{ev.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PACKING EVIDENCE */}
          {activeTab === 'packingEvidence' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-royal-card border border-[#D4AF37]/30 text-xs text-[#D8D4CA] flex items-start gap-3.5">
                <Camera className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block mb-0.5 font-luxury tracking-wide">Pre-Shipment Tamper Guarantee</strong>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed font-light">
                    Sellers must capture live packaging evidence showing the verified watch and TMQC ID token placed into the tamper-sealed container before shipping, preventing watch substitution.
                  </p>
                </div>
              </div>

              {packingEvidence.length === 0 ? (
                <div className="p-10 text-center text-xs text-[#8C887B] border border-dashed border-[#D4AF37]/30 rounded-2xl">
                  Watch has not reached the packing phase yet. Packing evidence will appear here when order is placed.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {packingEvidence.map((ev) => (
                    <div
                      key={ev.evidenceId}
                      className="p-4 rounded-2xl bg-royal-card border border-[#D4AF37]/25 text-xs space-y-2.5"
                    >
                      <div className="overflow-hidden rounded-xl border border-[#D4AF37]/20">
                        <img
                          src={ev.mediaUrl}
                          alt="Packing Evidence"
                          className="w-full h-44 object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#8C887B]">
                        <span className="font-mono-code text-gold-gradient font-bold">TAMPER SEAL VALIDATED</span>
                        <span>{ev.timestamp}</span>
                      </div>
                      <h5 className="font-semibold text-white">{ev.event}</h5>
                      <p className="text-[11px] text-[#8C887B] leading-relaxed font-light">{ev.details}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: SHIPMENT */}
          {activeTab === 'shipment' && (
            <div className="space-y-4">
              {watchShipment ? (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-royal-card border border-[#D4AF37]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="text-[#8C887B] text-[10px] uppercase tracking-[0.2em] font-mono-code block">Armored Logistics Partner</span>
                      <strong className="text-white text-base font-serif">{watchShipment.courier}</strong>
                      <p className="font-mono-code text-gold-gradient mt-0.5">Tracking: {watchShipment.trackingNumber}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-[#8C887B] block uppercase tracking-[0.2em] font-mono-code">Transport ID</span>
                      <span className="font-mono-code text-white">{watchShipment.transportId}</span>
                      <div className="inline-block mt-1 px-3 py-0.5 rounded-full bg-[#1C170E] text-[#D4AF37] border border-[#D4AF37]/35 font-bold font-mono-code uppercase text-[10px]">
                        {watchShipment.status}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 p-5 rounded-2xl bg-royal-card border border-[#D4AF37]/20">
                    <h5 className="text-xs font-bold text-[#D4AF37] uppercase tracking-[0.2em] font-mono-code">
                      Tracking Checkpoints
                    </h5>
                    <div className="space-y-3 border-l-2 border-[#D4AF37]/30 ml-3 pl-4">
                      {watchShipment.history.map((pt, idx) => (
                        <div key={idx} className="relative text-xs">
                          <div className="absolute -left-[22px] top-1.5 w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#E8D28A]" />
                          <div className="flex items-center justify-between">
                            <strong className="text-white">{pt.status}</strong>
                            <span className="text-[10px] text-[#8C887B]">{pt.timestamp}</span>
                          </div>
                          <p className="text-[11px] text-[#A69B82] font-light">{pt.location}</p>
                          {pt.notes && <p className="text-[10px] text-[#7A7463] italic mt-0.5">{pt.notes}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-10 text-center text-xs text-[#8C887B] border border-dashed border-[#D4AF37]/30 rounded-2xl">
                  No active armored shipment linked to this timepiece passport yet.
                </div>
              )}
            </div>
          )}

          {/* TAB: CUSTODY TIMELINE */}
          {activeTab === 'custody' && (
            <div className="space-y-4 p-5 rounded-2xl bg-royal-card border border-[#D4AF37]/25">
              <h5 className="text-xs font-bold text-[#D4AF37] uppercase tracking-[0.2em] font-mono-code">
                Immutable Sovereign Chain of Custody
              </h5>
              <div className="space-y-4 border-l-2 border-[#D4AF37]/30 ml-3 pl-4">
                {watchChain.map((ev) => (
                  <div key={ev.eventId} className="relative text-xs">
                    <div className="absolute -left-[22px] top-1.5 w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#E8D28A]" />
                    <div className="flex items-center justify-between">
                      <strong className="text-white tracking-wide">{ev.action}</strong>
                      <span className="text-[10px] text-[#8C887B] font-mono-code">{ev.timestamp.split('T')[0]}</span>
                    </div>
                    <p className="text-[11px] text-[#A69B82] mt-0.5 font-light">{ev.details}</p>
                    <span className="text-[10px] text-[#7A7463] block mt-0.5 font-mono-code">
                      Authorized Signatory: {ev.user} ({ev.role})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: DISPUTES */}
          {activeTab === 'disputes' && (
            <div className="space-y-4">
              <h5 className="text-xs font-bold text-[#F87171] uppercase tracking-[0.2em] font-mono-code">
                Recorded Dispute & Evidence Records
              </h5>
              {watchDisputes.map((d) => (
                <div key={d.disputeId} className="p-5 rounded-2xl bg-[#180C0C] border border-[#772525] text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code font-bold text-[#F87171]">{d.disputeId}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#2B1010] text-[#FCA5A5] border border-[#772525] font-bold uppercase text-[10px] font-mono-code">
                      {d.status}
                    </span>
                  </div>
                  <h4 className="font-semibold text-white">{d.issue}</h4>
                  <p className="text-[#D8D4CA] text-[11px] leading-relaxed font-light">{d.description}</p>
                  {d.aiComparison && (
                    <div className="p-3 rounded-xl bg-[#0C0E14] border border-[#D4AF37]/30 text-[11px] text-[#E6CA65]">
                      <strong className="text-gold-gradient">Forensic Comparative Finding:</strong> {d.aiComparison.statement}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
