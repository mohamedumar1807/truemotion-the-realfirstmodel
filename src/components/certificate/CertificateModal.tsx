import React from 'react';
import { ShieldCheck, X, QrCode, Award, CheckCircle2, Printer, Download, Sparkles, Crown, Cloud } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CertificateModal: React.FC = () => {
  const { selectedCertificateId, setSelectedCertificateId, certificates, watches, openGoogleDriveVault } = useApp();

  if (!selectedCertificateId) return null;

  const certificate =
    certificates.find((c) => c.certificateId === selectedCertificateId || c.watchId === selectedCertificateId) ||
    certificates[0];

  const watch = watches.find((w) => w.watchId === certificate.watchId) || watches[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-gradient-to-b from-[#0F111A] via-[#090A10] to-[#07080C] border border-[#D4AF37]/40 rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_35px_rgba(212,175,55,0.18)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Control Bar */}
        <div className="bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B] px-6 py-4 border-b border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Crown className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs font-bold text-white font-luxury uppercase tracking-[0.16em]">
              Horological Certificate #{certificate.certificateId}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => openGoogleDriveVault(watch.watchId)}
              className="px-3 py-1.5 text-xs rounded-xl bg-[#1C1810] hover:bg-[#282114] text-[#D4AF37] border border-[#D4AF37]/50 flex items-center gap-1.5 transition font-semibold tracking-wide cursor-pointer shadow-sm"
              title="Save Certificate to Google Drive"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Save to Drive</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 text-xs rounded-xl bg-[#141724] hover:bg-[#1E2336] text-[#E6CA65] border border-[#D4AF37]/30 flex items-center gap-1.5 transition font-medium tracking-wide cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Diploma</span>
            </button>
            <button
              onClick={() => setSelectedCertificateId(null)}
              className="p-1.5 rounded-lg text-[#888888] hover:text-white hover:bg-[#1A1D2C] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Body (Guilloche / Swiss Luxury Styling) */}
        <div className="overflow-y-auto p-6 sm:p-8 bg-[#07080D] relative">
          {/* Certificate Watermark & Double Gold Border */}
          <div className="border-2 border-[#D4AF37]/50 rounded-xl p-6 sm:p-10 relative bg-gradient-to-b from-[#0D0F17] via-[#090B10] to-[#07080D] shadow-2xl guilloche-pattern">
            {/* Corner Decorative Filigree Elements */}
            <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-[#D4AF37]" />
            <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-[#D4AF37]" />
            <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-[#D4AF37]" />
            <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-[#D4AF37]" />

            {/* Inner Hairline Frame */}
            <div className="absolute inset-4 border border-[#D4AF37]/25 pointer-events-none rounded-lg" />

            {/* Certificate Header */}
            <div className="text-center space-y-2.5 pb-6 border-b border-[#D4AF37]/30 relative z-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#241C0E] to-[#0B0C12] border-2 border-[#D4AF37]/60 text-[#E6CA65] mb-1 shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                <Crown className="w-9 h-9 text-[#E6CA65]" />
              </div>
              <div className="text-[10px] tracking-[0.3em] uppercase font-mono-code text-gold-gradient font-bold">
                TrueMotion QC • Geneva Horological Evaluation Bureau
              </div>
              <h1 className="text-2xl sm:text-3xl font-luxury tracking-[0.14em] text-white">
                OFFICIAL HOROLOGICAL VERIFICATION CERTIFICATE
              </h1>
              <p className="text-xs text-[#A69B82] font-mono-code">
                Permanent Sovereign Watch ID: <span className="text-gold-gradient font-bold text-sm">{certificate.tmqcWatchId}</span>
              </p>
            </div>

            {/* Main Watch Identity Grid */}
            <div className="py-6 space-y-4 relative z-10">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-[#0A0C14]/90 p-3.5 rounded-xl border border-[#D4AF37]/20">
                  <span className="text-[#8C887B] text-[10px] uppercase tracking-[0.2em] font-mono-code block">Maison</span>
                  <span className="text-base font-serif font-bold text-white mt-0.5 block">{certificate.brand}</span>
                </div>
                <div className="bg-[#0A0C14]/90 p-3.5 rounded-xl border border-[#D4AF37]/20">
                  <span className="text-[#8C887B] text-[10px] uppercase tracking-[0.2em] font-mono-code block">Model</span>
                  <span className="text-base font-serif font-bold text-white mt-0.5 block">{certificate.model}</span>
                </div>
                <div className="bg-[#0A0C14]/90 p-3.5 rounded-xl border border-[#D4AF37]/20">
                  <span className="text-[#8C887B] text-[10px] uppercase tracking-[0.2em] font-mono-code block">Reference No.</span>
                  <span className="text-xs font-mono-code font-bold text-gold-gradient mt-0.5 block">{certificate.reference}</span>
                </div>
                <div className="bg-[#0A0C14]/90 p-3.5 rounded-xl border border-[#D4AF37]/20">
                  <span className="text-[#8C887B] text-[10px] uppercase tracking-[0.2em] font-mono-code block">Issuance Date</span>
                  <span className="text-xs font-medium text-white mt-0.5 block">{certificate.verificationDate}</span>
                </div>
              </div>

              {/* Evidence Summary Box */}
              <div className="p-4 rounded-xl bg-[#0B0D15]/90 border border-[#D4AF37]/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gold-gradient font-mono-code uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                  <span>Verified Forensic Findings & Physical Custody Attestation</span>
                </div>
                <p className="text-xs text-[#D8D4CA] leading-relaxed font-light">
                  {certificate.evidenceSummary}
                </p>
              </div>

              {/* Signoff & QR Code Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#D4AF37]/30 items-center">
                <div>
                  <span className="text-[#8C887B] text-[10px] uppercase tracking-[0.2em] font-mono-code block">Reviewing Horologist Authority</span>
                  <p className="text-sm font-semibold text-white mt-1 font-serif italic text-gold-gradient">
                    {certificate.reviewer}
                  </p>
                  <p className="text-[10px] text-[#8C887B] font-mono-code mt-0.5">
                    Chief Horologist • Master Verification Seal #TMQC-CH-94
                  </p>
                </div>

                <div className="flex items-center sm:justify-end gap-3.5">
                  <div className="text-right text-[11px] hidden sm:block">
                    <span className="text-white block font-mono-code font-semibold">Scan to Validate</span>
                    <span className="text-[9px] text-[#D4AF37] font-mono-code uppercase tracking-wider">Immutable Verification URI</span>
                  </div>
                  <div className="w-16 h-16 bg-[#12141F] border border-[#D4AF37]/40 p-1.5 rounded-xl flex items-center justify-center shadow-md">
                    <QrCode className="w-12 h-12 text-[#D4AF37]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Mandatory Platform Disclaimer */}
            <div className="mt-4 pt-4 border-t border-[#D4AF37]/20 text-center relative z-10">
              <p className="text-[10px] text-[#A69B82] italic leading-relaxed font-serif">
                « “{certificate.disclaimer}” »
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
