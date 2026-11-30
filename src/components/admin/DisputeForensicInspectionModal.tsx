import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Scale,
  Lock,
  Camera,
  Layers,
  ArrowRight,
  FileText,
  X,
  Sparkles,
  Check,
  Award,
  Crown,
  Fingerprint,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Dispute } from '../../types';

interface DisputeForensicInspectionModalProps {
  disputeId: string;
  onClose: () => void;
}

export const DisputeForensicInspectionModal: React.FC<DisputeForensicInspectionModalProps> = ({
  disputeId,
  onClose,
}) => {
  const { disputes, watches, orders, proofRecords, resolveDispute } = useApp();

  const dispute = disputes.find((d) => d.disputeId === disputeId) || disputes[0];
  const watch = watches.find((w) => w.watchId === dispute?.watchId || w.tmqcWatchId === dispute?.tmqcWatchId) || watches[0];
  const order = orders.find((o) => o.orderId === dispute?.orderId || o.watchId === watch?.watchId);
  const proof = proofRecords.find((p) => p.watchId === watch?.watchId || p.tmqcWatchId === watch?.tmqcWatchId) || proofRecords[0];

  // Section 26: Dispute Result (MATCH, DIFFERENCE DETECTED, REQUIRES REVIEW)
  const [disputeResult, setDisputeResult] = useState<'MATCH' | 'DIFFERENCE DETECTED' | 'REQUIRES REVIEW'>('MATCH');

  // Section 26: Possible actions (Refund Customer, Return Watch to Seller, Request More Evidence, Continue Review)
  const [action, setAction] = useState<
    'refund_customer' | 'return_seller' | 'request_evidence' | 'continue_review'
  >('refund_customer');

  const [resolutionNotes, setResolutionNotes] = useState(
    'Physical examination completed at Admin bench. Serial and movement characteristics match original seller evidence. Escrow refund approved for buyer.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!dispute) return null;

  const handleRecordResolution = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      let finalStatement = '';
      if (action === 'refund_customer') {
        finalStatement = `REFUND APPROVED (${disputeResult}): ${resolutionNotes}`;
      } else if (action === 'return_seller') {
        finalStatement = `RETURN TO SELLER (${disputeResult}): Timepiece returned to consigning seller. ${resolutionNotes}`;
      } else if (action === 'request_evidence') {
        finalStatement = `MORE EVIDENCE REQUESTED (${disputeResult}): Additional provenance documentation requested. ${resolutionNotes}`;
      } else {
        finalStatement = `UNDER ONGOING REVIEW (${disputeResult}): Case held for secondary master horologist examination. ${resolutionNotes}`;
      }

      resolveDispute(dispute.disputeId, finalStatement);
      setIsSubmitting(false);
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1800);
    }, 800);
  };

  return (
    <div
      id="dispute-forensic-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="w-full max-w-5xl bg-gradient-to-b from-[#091512] via-[#070D18] to-[#04080F] border border-[#10B981]/40 rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_40px_rgba(16,185,129,0.2)] overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0A261E] via-[#0B1728] to-[#0A261E] px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#10B981]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#064E3B] to-[#0B1728] border border-[#10B981]/60 flex items-center justify-center text-[#34D399] shadow-[0_0_15px_rgba(16,185,129,0.3)] shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#34D399]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-bold tracking-[0.16em] uppercase font-luxury text-white">
                  RETURN FORENSIC ARBITRATION BAY
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#10B981]/20 text-[#34D399] font-mono-code border border-[#10B981]/40 uppercase tracking-wider font-bold">
                  STATION #02 • LEAD HOROLOGIST
                </span>
              </div>
              <p className="text-[11px] text-[#A69B82] font-mono-code mt-0.5">
                Dispute: <span className="text-emerald-400 font-bold">{dispute.disputeId}</span> • Watch:{' '}
                <span className="text-white font-semibold">{watch.brand} {watch.model}</span> ({watch.tmqcWatchId})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#888888] hover:text-white hover:bg-white/10 transition cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Close Forensic Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Comparison Dossier */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-1 text-xs">
          {submitted ? (
            <div className="p-8 text-center space-y-4 rounded-2xl bg-[#081512] border border-[#10B981]/40">
              <div className="w-16 h-16 rounded-2xl bg-[#10B981]/20 border border-[#10B981]/50 text-[#34D399] flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-lg font-serif text-white font-bold">Forensic Resolution Recorded</h3>
              <p className="text-xs text-[#A69B82] max-w-md mx-auto">
                The arbitration decision has been immutably written to the TrueMotion QC audit trail and order ledger.
              </p>
            </div>
          ) : (
            <>
              {/* Dispute Summary Callout */}
              <div className="p-4 rounded-xl bg-[#07131B] border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-mono-code px-2 py-0.5 rounded bg-red-950/60 text-red-300 border border-red-500/40 font-bold">
                      Customer Issue: {dispute.issue}
                    </span>
                    <span className="text-[10px] text-[#A69B82]">Claimant: {dispute.customerName}</span>
                  </div>
                  <p className="text-xs text-[#D8D4CA] mt-1">{dispute.description}</p>
                </div>

                <div className="p-2.5 rounded-lg bg-[#040A12] border border-white/10 text-right shrink-0">
                  <span className="text-[9px] text-[#7A7463] uppercase block font-mono-code">Escrow Value</span>
                  <span className="text-emerald-400 font-bold font-mono-code text-sm">
                    ${(order?.amount || watch?.price || 8500).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* SIDE-BY-SIDE FORENSIC COMPARISON (Requirement 13) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Column 1: Original Intake Evidence */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#061418] border border-[#10B981]/30 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                      1. Original Intake Inspection Evidence
                    </span>
                    <span className="text-[9px] font-mono-code px-2 py-0.5 rounded bg-[#10B981]/15 text-[#34D399]">
                      SEALED AT INTAKE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[9px] text-[#888] uppercase font-mono-code block mb-1">Intake Dial</span>
                      <img
                        src={watch.images.front}
                        alt="Original Dial"
                        className="w-full h-28 object-cover rounded-lg border border-[#10B981]/30 shadow"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] text-[#888] uppercase font-mono-code block mb-1">Intake Caseback / ID</span>
                      <img
                        src={watch.images.caseback}
                        alt="Original Caseback"
                        className="w-full h-28 object-cover rounded-lg border border-[#10B981]/30 shadow"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#02060A] border border-white/10 space-y-1.5 text-[11px] font-mono-code">
                    <div className="flex justify-between">
                      <span className="text-[#888]">Gross Scaled Weight:</span>
                      <span className="text-white font-bold">{proof?.grossWeight || '142.85 g'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#888]">Tamper Seal PIN:</span>
                      <span className="text-emerald-400 font-bold">{proof?.tamperSealId || 'TM-SEAL-89240'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#888]">Rehaut Serial OCR:</span>
                      <span className="text-white font-bold">{watch.serial}</span>
                    </div>
                  </div>
                </div>

                {/* Column 2: Returned Watch Evidence */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#061418] border border-red-500/30 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-[11px] font-mono-code uppercase tracking-wider text-red-300 font-bold flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-red-400" />
                      2. Returned Timepiece (Received at Admin Bay)
                    </span>
                    <span className="text-[9px] font-mono-code px-2 py-0.5 rounded bg-red-950/60 text-red-300">
                      RECEIVED AT BENCH
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[9px] text-[#888] uppercase font-mono-code block mb-1">Buyer Uploaded Claim</span>
                      <img
                        src={dispute.customerEvidenceIds?.[0] || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80'}
                        alt="Buyer Photo"
                        className="w-full h-28 object-cover rounded-lg border border-red-500/30 shadow"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] text-[#888] uppercase font-mono-code block mb-1">Admin Bay Intake Macro</span>
                      <img
                        src={watch.images.crown || 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80'}
                        alt="Bench Photo"
                        className="w-full h-28 object-cover rounded-lg border border-red-500/30 shadow"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#02060A] border border-white/10 space-y-1.5 text-[11px] font-mono-code">
                    <div className="flex justify-between">
                      <span className="text-[#888]">Returned Gross Weight:</span>
                      <span className="text-white font-bold">142.82 g (Delta: -0.03 g)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#888]">Tamper Seal Integrity:</span>
                      <span className="text-amber-400 font-bold">Tamper Seal Opened by Buyer</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#888]">Returned Serial OCR:</span>
                      <span className="text-emerald-400 font-bold">{watch.serial} (MATCH)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Forensic Comparative Findings */}
              <div className="p-4 rounded-xl bg-[#040A10] border border-[#10B981]/30 space-y-2">
                <span className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
                  Automated Optical & Telemetry Delta Assessment
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center font-mono-code text-[11px]">
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5">
                    <span className="text-[9px] text-[#888] block">DIAL PATTERN MATCH</span>
                    <span className="text-emerald-400 font-bold text-sm">98.4% MATCH</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5">
                    <span className="text-[9px] text-[#888] block">SERIAL OCR CONSISTENCY</span>
                    <span className="text-emerald-400 font-bold text-sm">100% IDENTICAL</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5">
                    <span className="text-[9px] text-[#888] block">SURFACE ALTERATION DELTA</span>
                    <span className="text-[#34D399] font-bold text-sm">0.2% (MICRO-WEAR)</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#D8D4CA] leading-relaxed pt-1">
                  Findings: High visual and mechanical consistency. The returned timepiece is authentic and identical to the unit sealed at intake. Zero parts substitution or movement tampering detected.
                </p>
              </div>

              {/* SECTION 25: PHYSICAL COMPARISON MATRIX */}
              <div className="p-4 rounded-xl bg-[#040A10] border border-[#10B981]/30 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#10B981]" />
                    SECTION 25 • PHYSICAL RETURN INSPECTION CHECKLIST (ORIGINAL EVIDENCE VS RETURNED WATCH)
                  </span>
                  <span className="text-[10px] text-[#A69B82] font-mono-code">
                    10 Forensic Touchpoints
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono-code">
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">1. Front / Dial:</span>
                    <span className="text-emerald-400 font-bold">MATCH (No dial swap)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">2. Side / Crown / Bezel:</span>
                    <span className="text-emerald-400 font-bold">MATCH (Bezel insert verified)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">3. Caseback / Identification:</span>
                    <span className="text-emerald-400 font-bold">MATCH (Hallmarks aligned)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">4. Overall Condition:</span>
                    <span className="text-emerald-400 font-bold">MATCH (Consistent with listing)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">5. Serial / Reference Info:</span>
                    <span className="text-emerald-400 font-bold">MATCH ({watch.serial})</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">6. Seal Information:</span>
                    <span className="text-amber-400 font-bold">Tamper Seal Opened</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">7. Original Packing Evidence:</span>
                    <span className="text-emerald-400 font-bold">VERIFIED (Video archived)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">8. Returned Condition:</span>
                    <span className="text-[#34D399] font-bold">Intact (Micro-wear present)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">9. Original Scaled Weight:</span>
                    <span className="text-white font-bold">{proof?.grossWeight || '142.85 g'}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#02060A] border border-white/5 flex items-center justify-between">
                    <span className="text-[#A69B82]">10. Returned Scaled Weight:</span>
                    <span className="text-white font-bold">142.82 g (Delta: -0.03 g)</span>
                  </div>
                </div>
              </div>

              {/* SECTION 26: DISPUTE RESULT & ADMIN RESOLUTION ACTIONS */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#07131B] border border-[#10B981]/30 space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono-code uppercase tracking-wider text-white font-bold block">
                      SECTION 26 • FORENSIC DISPUTE RESULT
                    </span>
                    <span className="text-[10px] text-[#A69B82] italic">
                      Do not automatically accuse either party of fraud. Admin makes final resolution.
                    </span>
                  </div>
                  
                  {/* Results: MATCH | DIFFERENCE DETECTED | REQUIRES REVIEW */}
                  <div className="grid grid-cols-3 gap-2 mt-2 font-mono-code text-xs">
                    <button
                      type="button"
                      onClick={() => setDisputeResult('MATCH')}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer font-bold ${
                        disputeResult === 'MATCH'
                          ? 'bg-emerald-950/60 border-emerald-400 text-emerald-300 shadow-md'
                          : 'bg-[#040A10] border-white/10 text-[#888] hover:text-white'
                      }`}
                    >
                      MATCH
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisputeResult('DIFFERENCE DETECTED')}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer font-bold ${
                        disputeResult === 'DIFFERENCE DETECTED'
                          ? 'bg-red-950/60 border-red-400 text-red-300 shadow-md'
                          : 'bg-[#040A10] border-white/10 text-[#888] hover:text-white'
                      }`}
                    >
                      DIFFERENCE DETECTED
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisputeResult('REQUIRES REVIEW')}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer font-bold ${
                        disputeResult === 'REQUIRES REVIEW'
                          ? 'bg-amber-950/60 border-amber-400 text-amber-300 shadow-md'
                          : 'bg-[#040A10] border-white/10 text-[#888] hover:text-white'
                      }`}
                    >
                      REQUIRES REVIEW
                    </button>
                  </div>
                </div>

                {/* Possible actions: Refund Customer, Return Watch to Seller, Request More Evidence, Continue Review */}
                <div>
                  <span className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-400 font-bold block mb-2">
                    ADMIN FINAL RESOLUTION ACTION
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setAction('refund_customer')}
                      className={`p-2.5 rounded-xl border text-center font-mono-code text-xs transition cursor-pointer min-h-[44px] flex flex-col items-center justify-center ${
                        action === 'refund_customer'
                          ? 'bg-[#059669]/30 border-[#10B981] text-white shadow-md'
                          : 'bg-[#040A10] border-white/10 text-[#888] hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mb-1" />
                      <span className="font-bold">Refund Customer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAction('return_seller')}
                      className={`p-2.5 rounded-xl border text-center font-mono-code text-xs transition cursor-pointer min-h-[44px] flex flex-col items-center justify-center ${
                        action === 'return_seller'
                          ? 'bg-blue-950/40 border-blue-400 text-white shadow-md'
                          : 'bg-[#040A10] border-white/10 text-[#888] hover:text-white'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4 text-blue-400 mb-1" />
                      <span className="font-bold">Return Watch to Seller</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAction('request_evidence')}
                      className={`p-2.5 rounded-xl border text-center font-mono-code text-xs transition cursor-pointer min-h-[44px] flex flex-col items-center justify-center ${
                        action === 'request_evidence'
                          ? 'bg-amber-950/40 border-amber-400 text-white shadow-md'
                          : 'bg-[#040A10] border-white/10 text-[#888] hover:text-white'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-400 mb-1" />
                      <span className="font-bold">Request More Evidence</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAction('continue_review')}
                      className={`p-2.5 rounded-xl border text-center font-mono-code text-xs transition cursor-pointer min-h-[44px] flex flex-col items-center justify-center ${
                        action === 'continue_review'
                          ? 'bg-purple-950/40 border-purple-400 text-white shadow-md'
                          : 'bg-[#040A10] border-white/10 text-[#888] hover:text-white'
                      }`}
                    >
                      <FileText className="w-4 h-4 text-purple-400 mb-1" />
                      <span className="font-bold">Continue Review</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono-code text-[#888] uppercase block mb-1">
                    Admin Forensic Resolution Statement & Log Notes
                  </label>
                  <textarea
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 rounded-xl bg-[#02060A] border border-white/10 text-xs text-white focus:outline-none focus:border-[#10B981]"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!submitted && (
          <div className="bg-[#050D15] px-4 sm:px-6 py-4 border-t border-[#10B981]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-[11px] text-[#A69B82]">
              Resolution will be registered on the immutable audit trail and release escrow accordingly.
            </span>

            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-[#0D1522] hover:bg-[#152236] text-[#D8D4CA] border border-white/10 text-xs font-mono-code uppercase transition cursor-pointer min-h-[44px]"
              >
                Cancel
              </button>
              <button
                onClick={handleRecordResolution}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider shadow-[0_2px_15px_rgba(16,185,129,0.35)] transition cursor-pointer flex items-center gap-2 min-h-[44px]"
              >
                <Check className="w-4 h-4 text-white stroke-[2.5]" />
                <span>{isSubmitting ? 'Recording...' : 'Record Forensic Resolution'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
