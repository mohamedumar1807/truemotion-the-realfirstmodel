import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  QrCode,
  CheckCircle,
  Lock,
  ExternalLink,
  Calendar,
  Layers,
  Sparkles,
  Info,
  Crown,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PublicWatchQRModal: React.FC = () => {
  const {
    publicVerifyWatchId,
    setPublicVerifyWatchId,
    watches,
    verifications,
    certificates,
    setSelectedPassportId,
    setSelectedCertificateId,
  } = useApp();

  if (!publicVerifyWatchId) return null;

  // Find the target watch
  const watch =
    watches.find((w) => w.tmqcWatchId === publicVerifyWatchId || w.watchId === publicVerifyWatchId) ||
    watches[0];

  const verification = verifications.find((v) => v.watchId === watch.watchId);
  const certificate = certificates.find((c) => c.watchId === watch.watchId);

  const isVerified = watch.status === 'Verified' || watch.status === 'Listed' || watch.status === 'Sold';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-gradient-to-b from-[#0F111A] via-[#090A10] to-[#07080C] border border-[#D4AF37]/40 rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_30px_rgba(212,175,55,0.15)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Public Header Bar */}
        <div className="bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B] border-b border-[#D4AF37]/25 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shadow-[0_0_12px_rgba(212,175,55,0.2)]">
              <Crown className="w-5 h-5 text-[#E6CA65]" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-luxury tracking-[0.16em] uppercase text-white">
                TRUE MOTION QC
              </h3>
              <p className="text-[10px] text-gold-gradient font-mono-code uppercase tracking-widest font-semibold">
                SOVEREIGN HOROLOGICAL REGISTRY
              </p>
            </div>
          </div>
          <button
            onClick={() => setPublicVerifyWatchId(null)}
            className="p-1.5 rounded-lg text-[#888888] hover:text-white hover:bg-[#1A1D2C] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Watch Selector Bar for Prototype Demonstration */}
        <div className="bg-[#090A10] px-6 py-2.5 border-b border-[#D4AF37]/15 flex items-center justify-between text-xs">
          <span className="text-[#8C887B] flex items-center gap-1.5 font-mono-code text-[11px]">
            <QrCode className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Simulate QR Scan:</span>
          </span>
          <select
            value={watch.tmqcWatchId}
            onChange={(e) => setPublicVerifyWatchId(e.target.value)}
            className="bg-[#141724] text-[#E6CA65] border border-[#D4AF37]/30 rounded-lg px-3 py-1 text-xs font-mono-code focus:outline-none cursor-pointer"
          >
            {watches.map((w) => (
              <option key={w.watchId} value={w.tmqcWatchId}>
                {w.tmqcWatchId} — {w.brand} {w.model}
              </option>
            ))}
          </select>
        </div>

        {/* Scrollable Verification Document */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Verification Badge Status */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-royal-card border border-[#D4AF37]/30 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] border-2 border-[#D4AF37]/60 flex items-center justify-center mb-3 text-[#E6CA65] shadow-[0_0_20px_rgba(212,175,55,0.25)]">
              <CheckCircle className="w-8 h-8 text-[#E6CA65]" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#18150D] border border-[#D4AF37]/40 text-gold-gradient text-xs font-mono-code font-bold uppercase tracking-wider mb-2 shadow-sm">
              <span>{isVerified ? 'VERIFICATION STATUS: AUTHENTICATED' : `STATUS: ${watch.status.toUpperCase()}`}</span>
            </div>

            <h2 className="text-2xl font-serif tracking-wide text-white mt-1">
              {watch.brand}
            </h2>
            <p className="text-sm font-medium text-[#D8D4CA] font-light">{watch.model}</p>

            <div className="mt-3 px-3.5 py-1 rounded-full bg-[#12141F] border border-[#D4AF37]/25 text-xs font-mono-code text-[#A69B82]">
              Permanent Sovereign ID: <span className="font-bold text-gold-gradient">{watch.tmqcWatchId}</span>
            </div>
          </div>

          {/* Main Visual & Verified Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <div className="overflow-hidden rounded-xl border border-[#D4AF37]/30 shadow-md">
                <img
                  src={watch.images.front}
                  alt={watch.model}
                  className="w-full h-48 object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
            <div className="sm:col-span-2 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5 bg-royal-card p-4 rounded-xl border border-[#D4AF37]/25">
                <div>
                  <span className="text-[#8C887B] block text-[10px] uppercase tracking-[0.2em] font-mono-code">Reference</span>
                  <span className="font-mono-code font-bold text-white text-xs">{watch.reference}</span>
                </div>
                <div>
                  <span className="text-[#8C887B] block text-[10px] uppercase tracking-[0.2em] font-mono-code">Serial Audit</span>
                  <span className="font-mono-code font-bold text-gold-gradient text-xs">
                    {watch.serialMasked} (Passed)
                  </span>
                </div>
                <div>
                  <span className="text-[#8C887B] block text-[10px] uppercase tracking-[0.2em] font-mono-code">Classification</span>
                  <span className="text-white font-medium">{watch.watchType}</span>
                </div>
                <div>
                  <span className="text-[#8C887B] block text-[10px] uppercase tracking-[0.2em] font-mono-code">Caliber</span>
                  <span className="text-white font-medium">{watch.movement}</span>
                </div>
                <div>
                  <span className="text-[#8C887B] block text-[10px] uppercase tracking-[0.2em] font-mono-code">Year</span>
                  <span className="text-white font-medium">{watch.year}</span>
                </div>
                <div>
                  <span className="text-[#8C887B] block text-[10px] uppercase tracking-[0.2em] font-mono-code">Audit Date</span>
                  <span className="text-white font-medium">
                    {watch.verifiedAt ? watch.verifiedAt.split('T')[0] : 'In Review'}
                  </span>
                </div>
              </div>

              {watch.watchType === 'Refurbished' && watch.refurbishmentDetails && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-[#18140B] to-[#0D0F16] border border-[#D4AF37]/35 text-[#E6CA65] text-[11px] leading-relaxed">
                  <strong className="text-gold-gradient block font-mono-code uppercase text-[10px]">Restoration & Service Log:</strong> {watch.refurbishmentDetails}
                </div>
              )}
            </div>
          </div>

          {/* Certificate Verification Summary */}
          {certificate ? (
            <div className="p-4 rounded-2xl bg-royal-card border border-[#D4AF37]/30 flex items-start gap-3.5">
              <Award className="w-6 h-6 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="text-xs space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white font-serif tracking-wide">
                    Certificate of Authenticity #{certificate.certificateId}
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/40 font-mono-code font-bold uppercase tracking-wider">
                    SEALED
                  </span>
                </div>
                <p className="text-[#8C887B] leading-relaxed text-[11px] font-light">
                  {certificate.evidenceSummary}
                </p>
                <div className="pt-2 flex items-center gap-4">
                  <button
                    onClick={() => setSelectedCertificateId(certificate.certificateId)}
                    className="text-[#E6CA65] hover:text-[#FFF] font-semibold inline-flex items-center gap-1.5 transition text-xs tracking-wide"
                  >
                    <span>View Diploma Certificate</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
                  </button>
                  <button
                    onClick={() => setSelectedPassportId(watch.watchId)}
                    className="text-[#8C887B] hover:text-white font-medium inline-flex items-center gap-1.5 transition text-xs tracking-wide"
                  >
                    <span>Digital Passport Vault</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#8C887B]" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#8C887B] italic text-center font-serif">Certificate issuance pending reviewer signoff.</p>
          )}

          {/* Privacy & Safe Public Guarantee Banner */}
          <div className="p-4 rounded-2xl bg-royal-card border border-[#D4AF37]/20 text-[11px] text-[#8C887B] flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-0.5 font-medium tracking-wide">Geneva Privacy & Fraud Shield Active</strong>
              <p className="leading-relaxed font-light">
                In compliance with TrueMotion QC Consumer Trust Protocols, private seller identities, banking routing credentials, customer shipping addresses, and raw dispute files are permanently masked from public scan view.
              </p>
            </div>
          </div>

          {/* Disclaimer Statement */}
          <div className="text-[10px] text-[#7A7463] text-center italic border-t border-[#D4AF37]/20 pt-4 font-serif">
            « “This certificate represents an evidence-based verification assessment performed using available physical inspection evidence and TrueMotion QC review.” »
          </div>
        </div>
      </div>
    </div>
  );
};
