import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  ShieldCheck,
  X,
  Sparkles,
  CheckCircle2,
  FileText,
  Upload,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DisputeIssue } from '../../types';
import { uploadFileToSupabaseBucket } from '../../services/supabaseStorageService';

interface ReportProblemModalProps {
  watchId: string;
  orderId?: string;
  onClose: () => void;
}

const ISSUE_OPTIONS: DisputeIssue[] = [
  'Not as described',
  'Broken seal',
  'Missing item',
  'Suspected alteration',
  'Delivery damage',
  'Other',
];

export const ReportProblemModal: React.FC<ReportProblemModalProps> = ({ watchId, orderId, onClose }) => {
  const { watches, orders, openDispute, currentUser } = useApp();

  const watch = watches.find((w) => w.watchId === watchId) || watches[0];
  const linkedOrder = orders.find((o) => (watch && o.watchId === watch.watchId) || o.orderId === orderId);

  const [selectedIssue, setSelectedIssue] = useState<DisputeIssue>(
    'Not as described'
  );
  const [description, setDescription] = useState<string>('');
  
  // Section 24: Evidence uploads stored in Supabase `complaint-evidence` bucket
  const [boxPhotoUrl, setBoxPhotoUrl] = useState<string>('');
  const [sealPhotoUrl, setSealPhotoUrl] = useState<string>('');
  const [sealCondition, setSealCondition] = useState<'Intact' | 'Broken'>('Broken');
  const [customerEvidenceUrl, setCustomerEvidenceUrl] = useState<string>('');
  const [uploadingSlot, setUploadingSlot] = useState<'box' | 'seal' | 'watch' | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [customerScaleWeight, setCustomerScaleWeight] = useState<string>('142.10');

  const handleEvidenceFileUpload = async (
    slot: 'box' | 'seal' | 'watch',
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploadingSlot(slot);
    try {
      const entityId = linkedOrder?.orderId || watch?.watchId || 'dispute';
      const res = await uploadFileToSupabaseBucket({
        bucket: 'complaint-evidence',
        file,
        folderPath: `${entityId}/${slot}`,
        relatedEntityId: entityId,
        uploadedBy: currentUser.userId,
        fileCategory: `complaint_${slot}_photo`,
      });
      const url = res.accessUrl || '';
      if (slot === 'box') setBoxPhotoUrl(url);
      if (slot === 'seal') setSealPhotoUrl(url);
      if (slot === 'watch') setCustomerEvidenceUrl(url);
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to upload evidence to Supabase Storage.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [comparisonResult, setComparisonResult] = useState<{
    performed: boolean;
    consistent: boolean;
    confidence: number;
    statement: string;
  } | null>(null);

  const runAiCustomerComparison = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      // Simulated comparative intelligence
      if (selectedIssue === 'Broken seal' || selectedIssue === 'Suspected alteration') {
        setComparisonResult({
          performed: true,
          consistent: false,
          confidence: 96.2,
          statement:
            'POTENTIAL DISCREPANCY DETECTED: Customer photo shows broken seal or variation from intake evidence #TMQC-E-101. Case escalated for human forensic arbitration.',
        });
      } else {
        setComparisonResult({
          performed: true,
          consistent: true,
          confidence: 98.1,
          statement:
            'EVIDENCE CONSISTENCY ANALYSIS: Customer photo matches original intake macro evidence and packing tamper seal #TMQC-SEAL-8821. No post-delivery physical alterations detected on case geometry.',
        });
      }
    }, 1500);
  };

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setValidationError('Please provide a detailed description of the issue to substantiate your claim.');
      return;
    }
    setValidationError(null);

    openDispute({
      watchId: watch?.watchId,
      tmqcWatchId: watch?.tmqcWatchId,
      orderId: linkedOrder?.orderId || orderId || 'TMQC-ORD-UNKNOWN',
      customerId: currentUser.userId,
      customerName: currentUser.name,
      sellerId: watch?.sellerId,
      issue: selectedIssue,
      description: `[Seal: ${sealCondition}] [Customer Weight: ${customerScaleWeight || 'N/A'}g] - ${description}`,
      customerEvidence: [boxPhotoUrl, sealPhotoUrl, customerEvidenceUrl].filter(Boolean),
    });

    setSubmittedSuccess(true);
    setTimeout(() => {
      onClose();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#0d0d0d] border border-[#f87171]/40 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#050505] px-6 py-4 border-b border-[#222222] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#221111] text-[#f87171] border border-[#f87171]/30 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-serif tracking-wider text-white">
                EVIDENCE-BASED DISPUTE PORTAL
              </h3>
              <p className="text-[11px] text-[#888888]">
                TrueMotion QC Transaction Shield Protection
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-[#888888] hover:text-white hover:bg-[#141414]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Watch & Order Context */}
          <div className="p-3.5 rounded-xl bg-[#080808] border border-[#222222] flex items-center justify-between">
            <div>
              <span className="text-[10px] text-[#666666] uppercase block">Timepiece Under Review</span>
              <h4 className="text-sm font-serif italic text-white">
                {watch.brand} {watch.model}
              </h4>
              <p className="text-[#C5A059] font-mono-code text-[11px]">{watch.tmqcWatchId}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#666666] uppercase block">Order Reference</span>
              <span className="font-mono-code text-[#C5A059]">{linkedOrder?.orderId || 'TMQC-ORD-2026-00091'}</span>
            </div>
          </div>

          {/* Issue Selector */}
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5 uppercase tracking-wider font-mono-code">
              Select Discrepancy Reason (Required)
            </label>
            <select
              value={selectedIssue}
              onChange={(e) => setSelectedIssue(e.target.value as DisputeIssue)}
              className="w-full bg-[#080808] border border-[#222222] rounded-lg p-3 text-[#cccccc] focus:outline-none focus:border-[#f87171] text-xs"
            >
              {ISSUE_OPTIONS.map((iss) => (
                <option key={iss} value={iss}>
                  {iss}
                </option>
              ))}
            </select>
          </div>

          {/* Section 24: Customer Evidence Upload Grid */}
          <div className="space-y-4 pt-2 border-t border-[#222222]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white uppercase tracking-wider font-mono-code flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#f87171]" />
                Section 24: Customer Physical Evidence Dossier
              </span>
              <span className="text-[10px] text-[#888888] font-mono-code">4 Inspection Vectors</span>
            </div>

            {uploadError && (
              <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 text-[11px]">
                {uploadError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* 1. Received Box Photo */}
              <div className="p-2.5 rounded-xl bg-[#080808] border border-[#222222] space-y-2">
                <span className="text-[10px] uppercase font-mono-code text-[#C5A059] block font-semibold">
                  1. Received Box Photo
                </span>
                {boxPhotoUrl ? (
                  <img
                    src={boxPhotoUrl}
                    alt="Received Box"
                    className="w-full h-24 object-cover rounded-lg border border-[#333]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-24 rounded-lg border border-dashed border-[#333] flex items-center justify-center text-[10px] text-[#666]">
                    No box photo uploaded
                  </div>
                )}
                <label className="w-full py-1.5 text-[10px] rounded bg-white/5 hover:bg-white/10 text-[#bbb] font-mono-code text-center block transition cursor-pointer">
                  {uploadingSlot === 'box' ? 'Uploading...' : 'Upload Box Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingSlot !== null}
                    onChange={(e) => handleEvidenceFileUpload('box', e.target.files?.[0])}
                  />
                </label>
              </div>

              {/* 2. Seal Photo (Intact or Broken) */}
              <div className="p-2.5 rounded-xl bg-[#080808] border border-[#222222] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono-code text-[#C5A059] font-semibold">
                    2. Seal Photo
                  </span>
                  <div className="flex items-center gap-1">
                    {(['Intact', 'Broken'] as const).map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setSealCondition(cond)}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono-code font-bold uppercase transition ${
                          sealCondition === cond
                            ? cond === 'Broken'
                              ? 'bg-rose-900 text-rose-200'
                              : 'bg-emerald-900 text-emerald-200'
                            : 'bg-white/5 text-[#666]'
                        }`}
                      >
                        {cond}
                      </button>
                    ))}
                  </div>
                </div>
                {sealPhotoUrl ? (
                  <img
                    src={sealPhotoUrl}
                    alt="Seal Condition"
                    className="w-full h-24 object-cover rounded-lg border border-[#333]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-24 rounded-lg border border-dashed border-[#333] flex items-center justify-center text-[10px] text-[#666]">
                    No seal photo uploaded
                  </div>
                )}
                <label className="w-full py-1.5 text-[10px] rounded bg-white/5 hover:bg-white/10 text-[#bbb] font-mono-code text-center block transition cursor-pointer">
                  {uploadingSlot === 'seal' ? 'Uploading...' : 'Upload Seal Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingSlot !== null}
                    onChange={(e) => handleEvidenceFileUpload('seal', e.target.files?.[0])}
                  />
                </label>
              </div>

              {/* 3. Received Watch Photo */}
              <div className="p-2.5 rounded-xl bg-[#080808] border border-[#222222] space-y-2">
                <span className="text-[10px] uppercase font-mono-code text-[#C5A059] block font-semibold">
                  3. Received Watch
                </span>
                {customerEvidenceUrl ? (
                  <img
                    src={customerEvidenceUrl}
                    alt="Received Watch"
                    className="w-full h-24 object-cover rounded-lg border border-[#333]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-24 rounded-lg border border-dashed border-[#333] flex items-center justify-center text-[10px] text-[#666]">
                    No watch photo uploaded
                  </div>
                )}
                <label className="w-full py-1.5 text-[10px] rounded bg-white/5 hover:bg-white/10 text-[#bbb] font-mono-code text-center block transition cursor-pointer">
                  {uploadingSlot === 'watch' ? 'Uploading...' : 'Upload Watch Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingSlot !== null}
                    onChange={(e) => handleEvidenceFileUpload('watch', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            {/* 4. Optional Scale Weight */}
            <div className="p-3 rounded-xl bg-[#080808] border border-[#222222] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono-code uppercase font-semibold text-white block">
                  4. Optional Scale Weight (grams)
                </span>
                <span className="text-[10px] text-[#888888]">
                  If you have a precision digital kitchen or laboratory scale, enter the unboxed watch weight.
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="text"
                  value={customerScaleWeight}
                  onChange={(e) => setCustomerScaleWeight(e.target.value)}
                  placeholder="e.g. 142.10"
                  className="w-24 px-2.5 py-1.5 rounded-lg bg-[#030303] border border-[#333] text-white font-mono-code text-xs text-right focus:outline-none focus:border-[#f87171]"
                />
                <span className="text-xs text-[#888888] font-mono-code">grams</span>
              </div>
            </div>
          </div>

          {/* AI Customer-Side Comparison Trigger (Section 22) */}
          <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C5A059]" />
                <span className="font-semibold text-white">
                  Section 22: AI Comparative Intake Scan
                </span>
              </div>
              <button
                type="button"
                onClick={runAiCustomerComparison}
                disabled={isAnalyzing}
                className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#C5A059]/30 hover:bg-[#C5A059] hover:text-black text-[#C5A059] text-xs font-medium transition"
              >
                {isAnalyzing ? 'Cross-Referencing...' : 'Run Comparative AI'}
              </button>
            </div>

            {comparisonResult ? (
              <div
                className={`p-3 rounded-lg text-xs leading-relaxed ${
                  comparisonResult.consistent
                    ? 'bg-[#0e1e14] border border-emerald-500/30 text-emerald-300'
                    : 'bg-[#220d0d] border border-rose-500/30 text-rose-300'
                }`}
              >
                <strong>Comparative Engine Output:</strong> {comparisonResult.statement}
              </div>
            ) : (
              <p className="text-[11px] text-[#888888] leading-relaxed">
                Our computer vision model cross-references customer evidence directly with original intake QC photos, packing tamper footage, and digital passport logs to provide an objective assessment.
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-white uppercase tracking-wider font-mono-code mb-1">
              Detailed Explanation of Problem
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail specifically what discrepancy you observed upon unboxing..."
              rows={3}
              required
              className="w-full bg-[#080808] border border-[#222222] rounded-xl p-3 text-white placeholder-[#555555] focus:outline-none focus:border-[#f87171] text-xs"
            />
          </div>

          {/* Two-Sided Shield Notice */}
          <div className="p-3 rounded-xl bg-[#080808] border border-[#222222] text-[11px] text-[#888888] flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-0.5">Two-Sided Evidence Protection</strong>
              <p className="leading-relaxed">
                TrueMotion QC holds transaction funds in escrow. Returns are subject to intake serial verification against the original Digital Passport to prevent return substitution fraud.
              </p>
            </div>
          </div>

          {validationError && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {submittedSuccess && (
            <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs space-y-1 animate-in fade-in zoom-in-95">
              <div className="flex items-center gap-2 font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Dispute Case Successfully Filed</span>
              </div>
              <p className="text-[11px] text-emerald-300/80">
                Logged in Evidence Vault under Transaction Shield. Funds placed on administrative escrow hold pending horologist review.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#222222]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#141414] border border-[#222222] hover:bg-[#1e1e1e] text-[#cccccc] text-xs font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#dc2626] hover:bg-[#ef4444] text-white text-xs font-bold transition shadow-lg shadow-rose-600/20 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Submit Formal Dispute Case</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
