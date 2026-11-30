import React from 'react';
import { ShieldCheck, AlertTriangle, XCircle, Clock, Sparkles, Award, FileCheck, Camera, ChevronRight } from 'lucide-react';
import { Watch } from '../../types';

export type VerificationState =
  | 'AWAITING_ADMIN_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
  | 'ADDITIONAL_EVIDENCE_REQUIRED'
  | 'DRAFT';

export function getWatchVerificationState(watch: Watch): VerificationState {
  if (watch.status === 'Verified' || watch.status === 'Listed') {
    return 'VERIFIED';
  }
  if (watch.status === 'Rejected') {
    return 'REJECTED';
  }
  if (watch.status === 'Additional Evidence Required') {
    return 'ADDITIONAL_EVIDENCE_REQUIRED';
  }
  if (
    watch.status === 'Under Verification' ||
    (watch.status === 'Verification Requested' && watch.aiInspectionReport)
  ) {
    return 'AWAITING_ADMIN_REVIEW';
  }
  return 'DRAFT';
}

interface VerificationStatusCardProps {
  watch?: Watch;
  forcedState?: VerificationState;
  variant?: 'badge' | 'card' | 'banner';
  adminNotes?: string;
  rejectionReason?: string;
  onProvideEvidence?: () => void;
  onViewPassport?: () => void;
  onViewCertificate?: () => void;
  className?: string;
}

export const VerificationStatusCard: React.FC<VerificationStatusCardProps> = ({
  watch,
  forcedState,
  variant = 'card',
  adminNotes,
  rejectionReason,
  onProvideEvidence,
  onViewPassport,
  onViewCertificate,
  className = '',
}) => {
  const state: VerificationState = forcedState || (watch ? getWatchVerificationState(watch) : 'AWAITING_ADMIN_REVIEW');
  const effectiveNotes = adminNotes || watch?.verificationNotes;
  const effectiveRejection = rejectionReason || (watch?.status === 'Rejected' ? watch.inspectionFindings : undefined);

  // Variant 1: Compact Badge
  if (variant === 'badge') {
    switch (state) {
      case 'AWAITING_ADMIN_REVIEW':
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18140B] text-[#E6CA65] border border-[#D4AF37]/50 font-mono-code text-[11px] font-bold uppercase tracking-wider shadow-sm ${className}`}
          >
            <span className="w-2 h-2 rounded-full bg-[#E6CA65] animate-pulse" />
            <span>🟡 AI INSPECTION COMPLETE — AWAITING ADMIN REVIEW</span>
          </span>
        );
      case 'VERIFIED':
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#061F14] text-[#34D399] border border-[#10B981]/50 font-mono-code text-[11px] font-bold uppercase tracking-wider shadow-sm ${className}`}
          >
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span>🟢 TMQC VERIFIED</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F0E0E] text-[#F87171] border border-[#EF4444]/50 font-mono-code text-[11px] font-bold uppercase tracking-wider shadow-sm ${className}`}
          >
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span>🔴 VERIFICATION REJECTED</span>
          </span>
        );
      case 'ADDITIONAL_EVIDENCE_REQUIRED':
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#241306] text-[#FB923C] border border-[#F97316]/50 font-mono-code text-[11px] font-bold uppercase tracking-wider shadow-sm ${className}`}
          >
            <span className="w-2 h-2 rounded-full bg-[#F97316] animate-ping" />
            <span>🟠 ADDITIONAL EVIDENCE REQUIRED</span>
          </span>
        );
      default:
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141724] text-[#A69B82] border border-white/10 font-mono-code text-[11px] font-bold uppercase tracking-wider ${className}`}
          >
            <span>⚪ DRAFT INTAKE</span>
          </span>
        );
    }
  }

  // Variant 2 & 3: Standard Card or Banner
  switch (state) {
    case 'AWAITING_ADMIN_REVIEW':
      return (
        <div
          className={`p-4 rounded-2xl bg-gradient-to-br from-[#1A150A] via-[#0F0D07] to-[#0A0B10] border border-[#D4AF37]/45 shadow-[0_4px_25px_rgba(212,175,55,0.15)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#2A200E] border border-[#D4AF37]/60 text-[#E6CA65] flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(212,175,55,0.25)]">
              <Clock className="w-5 h-5 text-[#E6CA65]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code font-bold text-xs sm:text-sm text-[#E6CA65] tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#E6CA65] animate-ping" />
                  🟡 AI INSPECTION COMPLETE — AWAITING ADMIN REVIEW
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-black/60 text-[#D8D4CA] border border-[#D4AF37]/30 font-mono-code font-bold">
                  STEP 5/5 COMPLETE
                </span>
              </div>
              <p className="text-xs text-[#D8D4CA] leading-relaxed">
                Gemini Multimodal Vision has analyzed all 6 photographic perspectives. The complete inspection case is queued for TrueMotion QC Admin final verification.
              </p>
              <div className="text-[11px] text-[#A69B82] font-mono-code flex flex-wrap items-center gap-2 pt-0.5">
                <span>Capture Quality: <strong className="text-[#34D399]">{watch?.aiInspectionReport?.capture_quality_percent || 96}%</strong></span>
                <span>•</span>
                <span>Recommendation: <strong className="text-[#E6CA65]">{watch?.aiInspectionReport?.ai_recommendation || 'SEND_TO_ADMIN'}</strong></span>
                <span>•</span>
                <span className="text-[#8C887B]">Final review requires TMQC Admin</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'VERIFIED':
      return (
        <div
          className={`p-4 rounded-2xl bg-gradient-to-br from-[#061F14] via-[#04140D] to-[#0A0D10] border border-[#10B981]/50 shadow-[0_4px_25px_rgba(16,185,129,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#083321] border border-[#10B981]/60 text-[#34D399] flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
              <ShieldCheck className="w-5 h-5 text-[#34D399]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code font-bold text-xs sm:text-sm text-[#34D399] tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  🟢 TMQC VERIFIED
                </span>
                {watch?.tmqcWatchId && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-black/60 text-[#A7F3D0] border border-[#10B981]/40 font-mono-code font-bold">
                    {watch.tmqcWatchId}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#D8D4CA] leading-relaxed">
                Official TrueMotion QC Horologist verification approved. Digital Watch Passport and Certificate have been cryptographically minted. This timepiece is eligible for marketplace listing.
              </p>
              {watch?.inspectionFindings && (
                <p className="text-[11px] text-[#A7F3D0]/90 italic font-mono-code">
                  Admin Findings: «{watch.inspectionFindings}»
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {onViewPassport && (
              <button
                onClick={onViewPassport}
                className="px-3.5 py-2 rounded-xl bg-[#0D281C] hover:bg-[#123827] text-[#A7F3D0] border border-[#10B981]/40 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer min-h-[40px]"
              >
                <Award className="w-3.5 h-3.5 text-[#34D399]" />
                <span>Passport</span>
              </button>
            )}
            {onViewCertificate && (
              <button
                onClick={onViewCertificate}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer min-h-[40px]"
              >
                <FileCheck className="w-3.5 h-3.5 text-black" />
                <span>Certificate</span>
              </button>
            )}
          </div>
        </div>
      );

    case 'REJECTED':
      return (
        <div
          className={`p-4 rounded-2xl bg-gradient-to-br from-[#1F0E0E] via-[#140808] to-[#0A0A0E] border border-[#EF4444]/50 shadow-[0_4px_25px_rgba(239,68,68,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#341111] border border-[#EF4444]/60 text-[#F87171] flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.25)]">
              <XCircle className="w-5 h-5 text-[#F87171]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code font-bold text-xs sm:text-sm text-[#F87171] tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                  🔴 VERIFICATION REJECTED
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-black/60 text-[#FECACA] border border-[#EF4444]/40 font-mono-code font-bold">
                  DECISION: DECLINED
                </span>
              </div>
              <p className="text-xs text-[#D8D4CA] leading-relaxed">
                The TrueMotion QC inspection authority has rejected verification for this timepiece.
              </p>
              {effectiveRejection && (
                <div className="p-2.5 rounded-xl bg-black/60 border border-[#EF4444]/40 text-[#FECACA] text-xs font-mono-code mt-1">
                  <strong className="text-[#F87171] uppercase tracking-wider block text-[10px]">
                    Admin Rejection Reason:
                  </strong>
                  <span>{effectiveRejection}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      );

    case 'ADDITIONAL_EVIDENCE_REQUIRED':
      return (
        <div
          className={`p-4 rounded-2xl bg-gradient-to-br from-[#241306] via-[#170C03] to-[#0D0A08] border border-[#F97316]/55 shadow-[0_4px_25px_rgba(249,115,22,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#3E1F09] border border-[#F97316]/65 text-[#FB923C] flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(249,115,22,0.3)]">
              <AlertTriangle className="w-5 h-5 text-[#FB923C]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code font-bold text-xs sm:text-sm text-[#FB923C] tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#F97316] animate-ping" />
                  🟠 ADDITIONAL EVIDENCE REQUIRED
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-black/60 text-[#FED7AA] border border-[#F97316]/40 font-mono-code font-bold">
                  SELLER ACTION REQUIRED
                </span>
              </div>
              <p className="text-xs text-[#D8D4CA] leading-relaxed">
                The horologist requested supplementary macro views or clearer focus to conclude the verification assessment.
              </p>
              {effectiveNotes && (
                <div className="p-2.5 rounded-xl bg-black/60 border border-[#F97316]/40 text-[#FED7AA] text-xs font-mono-code mt-1">
                  <strong className="text-[#FB923C] uppercase tracking-wider block text-[10px]">
                    Inspector Guidance / Request:
                  </strong>
                  <span>{effectiveNotes}</span>
                </div>
              )}
            </div>
          </div>

          {onProvideEvidence && (
            <button
              onClick={onProvideEvidence}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:brightness-110 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(249,115,22,0.35)] transition cursor-pointer min-h-[44px] shrink-0 self-stretch sm:self-center"
            >
              <Camera className="w-4 h-4 text-white" />
              <span>Provide Requested Evidence</span>
            </button>
          )}
        </div>
      );

    default:
      return null;
  }
};
