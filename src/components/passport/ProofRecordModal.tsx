import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  QrCode,
  CheckCircle2,
  Lock,
  Scale,
  Activity,
  FileText,
  Printer,
  Copy,
  Check,
  Award,
  Crown,
  Share2,
  Clock,
  Fingerprint,
  Layers,
  ExternalLink,
  Eye,
  Cloud,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ProofRecordModal: React.FC = () => {
  const {
    selectedProofRecordId,
    setSelectedProofRecordId,
    proofRecords,
    watches,
    setPublicVerifyWatchId,
    setSelectedPassportId,
    openGoogleDriveVault,
  } = useApp();

  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeEvidenceTab, setActiveEvidenceTab] = useState<'dial' | 'bezel_crown' | 'crystal' | 'caseback' | 'overall'>('dial');

  if (!selectedProofRecordId) return null;

  const proof =
    proofRecords.find(
      (p) =>
        p.proofId === selectedProofRecordId ||
        p.watchId === selectedProofRecordId ||
        p.tmqcWatchId === selectedProofRecordId
    ) || proofRecords[0];

  const watch =
    watches.find((w) => w.watchId === proof.watchId || w.tmqcWatchId === proof.tmqcWatchId) ||
    watches[0];

  const demoProofUrl = proof.demoProofUrl || `https://truemotionqc.com/proof/${proof.proofId}`;

  const handleCopyHash = () => {
    navigator.clipboard.writeText(proof.sha256Digest);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(demoProofUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // 5 Evidence-Capture Stages Images
  const evidenceStages = [
    {
      id: 'dial',
      name: 'Dial',
      description: 'Pad printing, hour markers, hands clearance, and date font',
      url: watch.images?.front || 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
    },
    {
      id: 'bezel_crown',
      name: 'Bezel & Crown',
      description: 'Bezel knurling, crown relief logo, and thread hermetic gasket seal',
      url: watch.images?.crown || 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
    },
    {
      id: 'crystal',
      name: 'Crystal / Surface',
      description: 'Anti-reflective sapphire coating hue, cyclops 2.5x magnification, and case flank chamfers',
      url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
    },
    {
      id: 'caseback',
      name: 'Caseback & ID',
      description: 'Fluted perimeter teeth, metal hallmarks, and laser-etched rehaut serial',
      url: watch.images?.caseback || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80',
    },
    {
      id: 'overall',
      name: 'Overall Condition',
      description: 'Solid end link tolerances, bracelet stretch rating, and deployant clasp lock',
      url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
    },
  ];

  const currentEvidence = evidenceStages.find((e) => e.id === activeEvidenceTab) || evidenceStages[0];

  return (
    <div
      id="proof-record-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="w-full max-w-3xl bg-gradient-to-b from-[#091512] via-[#070D18] to-[#04080F] border border-[#10B981]/40 rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_35px_rgba(16,185,129,0.2)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#0A261E] via-[#0B1728] to-[#0A261E] px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#10B981]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#064E3B] to-[#0B1728] border border-[#10B981]/60 flex items-center justify-center text-[#34D399] shadow-[0_0_15px_rgba(16,185,129,0.3)] shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#34D399]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-bold tracking-[0.18em] uppercase font-luxury text-white">
                  TAMPER-EVIDENT PROOF RECORD
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#10B981]/20 text-[#34D399] font-mono-code border border-[#10B981]/40 uppercase tracking-wider font-bold flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" />
                  {proof.status}
                </span>
              </div>
              <p className="text-[11px] text-[#A69B82] font-mono-code mt-0.5">
                Proof ID: <span className="text-emerald-400 font-bold">{proof.proofId}</span> • Watch:{' '}
                <span className="text-white font-semibold">{proof.tmqcWatchId}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openGoogleDriveVault(watch.watchId)}
              className="px-3 py-2 rounded-xl bg-[#1C1810] hover:bg-[#282114] text-[#D4AF37] border border-[#D4AF37]/50 transition cursor-pointer min-h-[40px] flex items-center gap-1.5 text-xs font-semibold shadow-sm"
              title="Back up Proof Record Dossier to Google Drive"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save to Drive</span>
            </button>
            <button
              onClick={() => window.print()}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#D8D4CA] border border-white/10 transition cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
              title="Print Dossier"
            >
              <Printer className="w-4 h-4 text-[#34D399]" />
            </button>
            <button
              onClick={() => setSelectedProofRecordId(null)}
              className="p-2 rounded-xl text-[#888888] hover:text-white hover:bg-white/10 transition cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
              aria-label="Close Dossier"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Demo Notice Ribbon */}
        <div className="bg-[#040E0A] px-4 sm:px-6 py-2 border-b border-[#10B981]/20 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px]">
          <span className="text-[#34D399] font-mono-code font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" />
            TRUEMOTION QC • SECTION 17 PROOF SPECIFICATION
          </span>
          <span className="text-[10px] font-mono-code text-[#A69B82] uppercase">
            IMMUTABLE SYNTHETIC LEDGER RECORD
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5 flex-1 text-xs">
          {/* 7 Required Proof Elements Grid (Requirement 10) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {/* 1. Inspection ID */}
            <div className="p-3 rounded-xl bg-[#07131B] border border-[#10B981]/20 space-y-1">
              <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                1. Inspection ID
              </span>
              <div className="font-mono-code font-bold text-xs text-white truncate">
                {proof.inspectionId || proof.proofId}
              </div>
              <span className="text-[9px] text-[#34D399] block font-mono-code">Bench Station #02</span>
            </div>

            {/* 2. Tamper Seal ID */}
            <div className="p-3 rounded-xl bg-[#07131B] border border-[#10B981]/20 space-y-1">
              <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                2. Tamper Seal ID
              </span>
              <div className="font-mono-code font-bold text-xs text-emerald-400 flex items-center gap-1 truncate">
                <Lock className="w-3 h-3 text-[#10B981] shrink-0" />
                <span>{proof.tamperSealId}</span>
              </div>
              <span className="text-[9px] text-[#34D399] block">Registered & Sealed</span>
            </div>

            {/* 3. Verified Gross Weight */}
            <div className="p-3 rounded-xl bg-[#07131B] border border-[#10B981]/20 space-y-1">
              <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                3. Gross Weight
              </span>
              <div className="font-mono-code font-bold text-xs text-white flex items-center gap-1">
                <Scale className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>{proof.grossWeight}</span>
              </div>
              <span className="text-[9px] text-[#A69B82] block">IoT Precision Scale</span>
            </div>

            {/* 4. Timestamp */}
            <div className="p-3 rounded-xl bg-[#07131B] border border-[#10B981]/20 space-y-1">
              <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                4. Timestamp (UTC)
              </span>
              <div className="font-mono-code font-bold text-[11px] text-white flex items-center gap-1 truncate">
                <Clock className="w-3 h-3 text-[#A69B82] shrink-0" />
                <span>{new Date(proof.verificationTimestamp).toLocaleDateString()}</span>
              </div>
              <span className="text-[9px] text-[#A69B82] block truncate">
                {new Date(proof.verificationTimestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>

          {/* 5. Demo Proof URL */}
          <div className="p-3 sm:p-4 rounded-xl bg-[#07131B] border border-[#10B981]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="space-y-0.5 min-w-0">
              <span className="text-[9px] font-mono-code text-[#7A7463] uppercase tracking-wider block">
                5. Demo Proof Verification URL
              </span>
              <div className="font-mono-code text-xs text-emerald-400 truncate select-all">
                {demoProofUrl}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleCopyUrl}
                className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white text-[11px] font-mono-code flex items-center gap-1.5 transition cursor-pointer min-h-[36px]"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
              </button>
              <button
                onClick={() => setPublicVerifyWatchId(watch.tmqcWatchId)}
                className="px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#10B981] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer min-h-[36px]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Test Portal</span>
              </button>
            </div>
          </div>

          {/* 6. Evidence Gallery (5 Stages) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#061418] border border-[#10B981]/25 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-400 block font-bold flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#10B981]" />
                6. Five-Stage Forensic Evidence Gallery
              </span>
              <span className="text-[10px] font-mono-code text-[#A69B82]">
                5/5 Macro Photos Locked
              </span>
            </div>

            {/* Stage Selector Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {evidenceStages.map((stage, idx) => (
                <button
                  key={stage.id}
                  onClick={() => setActiveEvidenceTab(stage.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono-code font-bold uppercase transition shrink-0 cursor-pointer min-h-[36px] ${
                    activeEvidenceTab === stage.id
                      ? 'bg-[#059669] text-white shadow-md'
                      : 'bg-white/[0.04] text-[#888888] hover:text-white border border-white/5'
                  }`}
                >
                  {idx + 1}. {stage.name}
                </button>
              ))}
            </div>

            {/* Active Evidence Preview */}
            <div className="p-3 rounded-xl bg-[#02060A] border border-white/10 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={currentEvidence.url}
                alt={currentEvidence.name}
                className="w-full sm:w-44 h-40 object-cover rounded-xl border border-[#10B981]/30 shadow-md shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-1.5 text-left w-full">
                <span className="text-[10px] font-mono-code text-[#34D399] uppercase font-bold">
                  Stage Target: {currentEvidence.name}
                </span>
                <p className="text-xs text-white leading-relaxed">{currentEvidence.description}</p>
                <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5 text-[10px] font-mono-code text-[#A69B82] space-y-0.5">
                  <div>• Resolution: 1920×1080 Macro Sensor</div>
                  <div>• Geometric Alignment Score: 98.4% Match</div>
                  <div>• Cryptographic File Hash: Matched against intake session</div>
                </div>
              </div>
            </div>
          </div>

          {/* 7. Cryptographic SHA-256 Digest Box (Integrity Record) */}
          <div className="p-4 rounded-xl bg-[#040B10] border border-[#10B981]/30 space-y-2 font-mono-code">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#A69B82] uppercase tracking-wider flex items-center gap-1.5">
                <Fingerprint className="w-3.5 h-3.5 text-emerald-400" />
                7. Cryptographic SHA-256 Integrity Digest
              </span>
              <button
                onClick={handleCopyHash}
                className="text-[10px] text-emerald-400 hover:text-white flex items-center gap-1 transition cursor-pointer min-h-[32px]"
              >
                {copiedHash ? <Check className="w-3 h-3 text-[#10B981]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedHash ? 'Copied' : 'Copy Hash'}</span>
              </button>
            </div>
            <div className="p-2.5 rounded-lg bg-[#020508] border border-white/10 text-[11px] text-[#34D399] break-all select-all font-mono-code">
              {proof.sha256Digest}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[10px] text-[#7A7463] pt-1">
              <span>Verified by: {proof.inspectorName}</span>
              <span>Custody: Immutable Sovereign Ledger</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-[#050D15] px-4 sm:px-6 py-4 border-t border-[#10B981]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-[#A69B82]">
            <Crown className="w-4 h-4 text-emerald-400" />
            <span>TrueMotion QC Forensic Standard</span>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <button
              onClick={() => setSelectedProofRecordId(null)}
              className="px-4 py-2.5 rounded-xl bg-[#0D1522] hover:bg-[#152236] text-[#D8D4CA] border border-white/10 text-xs font-mono-code uppercase transition cursor-pointer min-h-[44px]"
            >
              Close Dossier
            </button>
            <button
              onClick={() => {
                setSelectedProofRecordId(null);
                setPublicVerifyWatchId(watch.tmqcWatchId);
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#10B981] hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider shadow-[0_2px_15px_rgba(16,185,129,0.3)] transition cursor-pointer flex items-center gap-1.5 min-h-[44px]"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Public Verification</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
