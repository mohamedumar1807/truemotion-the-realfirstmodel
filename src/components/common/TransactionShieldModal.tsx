import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Truck,
  Key,
  FileCheck,
  Scale,
  RefreshCw,
  Package,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const TransactionShieldModal: React.FC = () => {
  const { transactionShieldOpen, setTransactionShieldOpen, currentRole } = useApp();
  const [activeTab, setActiveTab] = useState<'buyer' | 'seller' | 'protocol'>('buyer');

  if (!transactionShieldOpen) return null;

  return (
    <div
      id="transaction-shield-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in"
    >
      <div className="w-full max-w-3xl bg-gradient-to-b from-[#0B0E17] via-[#07090F] to-[#040508] border border-[#D4AF37]/35 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_35px_rgba(212,175,55,0.15)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B] px-5 sm:px-6 py-4 sm:py-5 border-b border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] border border-[#D4AF37]/50 flex items-center justify-center text-[#E6CA65] shadow-[0_0_15px_rgba(212,175,55,0.25)] shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#E6CA65]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] uppercase tracking-[0.25em] text-[#D4AF37] font-mono-code font-bold">
                  TRUEMOTION QC ARCHITECTURE
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#00FF88]/15 text-[#00FF88] border border-[#00FF88]/30 text-[9px] font-mono-code font-bold">
                  2-SIDED ESCROW
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-luxury text-white font-bold tracking-wide mt-0.5">
                Transaction Shield & Anti-Substitution Protocol
              </h2>
            </div>
          </div>

          <button
            onClick={() => setTransactionShieldOpen(false)}
            className="p-2 rounded-xl text-[#8C887B] hover:text-white hover:bg-white/10 transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#080A10] border-b border-[#D4AF37]/20 flex items-center gap-2 overflow-x-auto text-xs scrollbar-none">
          <button
            onClick={() => setActiveTab('buyer')}
            className={`px-4 py-2.5 rounded-xl font-medium transition flex items-center gap-2 whitespace-nowrap min-h-[44px] cursor-pointer ${
              activeTab === 'buyer'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold shadow-md'
                : 'bg-white/5 text-[#A69B82] hover:text-white border border-white/5'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Buyer Protection</span>
          </button>

          <button
            onClick={() => setActiveTab('seller')}
            className={`px-4 py-2.5 rounded-xl font-medium transition flex items-center gap-2 whitespace-nowrap min-h-[44px] cursor-pointer ${
              activeTab === 'seller'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold shadow-md'
                : 'bg-white/5 text-[#A69B82] hover:text-white border border-white/5'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Seller Protection</span>
          </button>

          <button
            onClick={() => setActiveTab('protocol')}
            className={`px-4 py-2.5 rounded-xl font-medium transition flex items-center gap-2 whitespace-nowrap min-h-[44px] cursor-pointer ${
              activeTab === 'protocol'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold shadow-md'
                : 'bg-white/5 text-[#A69B82] hover:text-white border border-white/5'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Escrow Protocol & SLA</span>
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6 flex-1 text-xs">
          {/* TAB 1: BUYER PROTECTION */}
          {activeTab === 'buyer' && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#0D1522] to-[#070A12] border border-[#3B82F6]/30 space-y-2">
                <span className="text-[10px] font-mono-code text-[#60A5FA] uppercase tracking-wider font-bold">
                  Core Promise
                </span>
                <h3 className="text-base sm:text-lg font-luxury font-bold text-white">
                  “The watch you verify should be the watch you receive.”
                </h3>
                <p className="text-xs text-[#A69B82] leading-relaxed">
                  Every transaction on TrueMotion QC is backed by dual-custody escrow, preventing funds from reaching the seller until you have physically inspected and validated your timepiece.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-[#00FF88]/15 border border-[#00FF88]/30 flex items-center justify-center text-[#00FF88]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">100% Escrow Fund Isolation</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    Payment is held securely in an independent custodial account throughout inspection and transit.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                    <Key className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">Dual-Factor Delivery PIN</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    Armored courier cannot deliver package without your confidential 6-digit handover PIN.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-[#60A5FA]/15 border border-[#60A5FA]/30 flex items-center justify-center text-[#60A5FA]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">48-Hour Inspection Window</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    Compare dial serifs, hands, caseback, and movement against the official Digital Watch Passport.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">Zero-Risk Dispute Refund</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    If an undisclosed flaw or substitution occurs, return the watch to the Atelier for a full refund.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SELLER PROTECTION */}
          {activeTab === 'seller' && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#181308] to-[#0A0D14] border border-[#D4AF37]/40 space-y-2">
                <span className="text-[10px] font-mono-code text-[#E8D28A] uppercase tracking-wider font-bold">
                  Defensive Shield
                </span>
                <h3 className="text-base sm:text-lg font-luxury font-bold text-white">
                  Immunity Against False Return Claims & Part Swaps
                </h3>
                <p className="text-xs text-[#A69B82] leading-relaxed">
                  Honest sellers are fully shielded against fraudulent claims, return substitutions, and buyer remorse with our pre-shipment tamper-evident evidence protocol.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                    <FileCheck className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">Immutable Baseline Record</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    Your 6-view inspection photos are cryptographically stamped into the Digital Passport as the legal standard.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-[#00FF88]/15 border border-[#00FF88]/30 flex items-center justify-center text-[#00FF88]">
                    <Package className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">Tamper-Evident Security Seal</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    Numbered holographic seal applied during packing prevents buyers from claiming internal component tampering.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-[#60A5FA]/15 border border-[#60A5FA]/30 flex items-center justify-center text-[#60A5FA]">
                    <Scale className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">Atelier Return Quarantine</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    Any contested return is shipped directly to TrueMotion QC horologists, NEVER back to the seller uninspected.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#090C16] border border-white/10 space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Truck className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-white text-xs">Automated Payout Release</h4>
                  <p className="text-[11px] text-[#8C887B] leading-relaxed">
                    Funds release to your registered bank account upon delivery PIN verification or when the 48-hour window closes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ESCROW PROTOCOL & SLA */}
          {activeTab === 'protocol' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-[#080B13] border border-white/10 space-y-3">
                <span className="text-[10px] font-mono-code text-[#C9A050] uppercase tracking-wider font-bold block">
                  Step-by-Step Custody Pipeline
                </span>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="w-6 h-6 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-mono-code font-bold text-xs flex items-center justify-center shrink-0">
                      1
                    </span>
                    <div>
                      <strong className="text-white block font-medium">Order Placed & Escrow Locked</strong>
                      <span className="text-[11px] text-[#8C887B]">Buyer funds are held in reserve. Seller notified to prepare verified timepiece.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="w-6 h-6 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-mono-code font-bold text-xs flex items-center justify-center shrink-0">
                      2
                    </span>
                    <div>
                      <strong className="text-white block font-medium">6-Step Packing Verification Recorded</strong>
                      <span className="text-[11px] text-[#8C887B]">Seller records packing video and applies tamper-evident seal before courier collection.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="w-6 h-6 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] font-mono-code font-bold text-xs flex items-center justify-center shrink-0">
                      3
                    </span>
                    <div>
                      <strong className="text-white block font-medium">Armored Dual-Custody Courier Handover</strong>
                      <span className="text-[11px] text-[#8C887B]">Courier scans package barcode and dual-logs GPS coordinates at pickup and transfer hubs.</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="w-6 h-6 rounded-full bg-[#00FF88]/20 text-[#00FF88] font-mono-code font-bold text-xs flex items-center justify-center shrink-0">
                      4
                    </span>
                    <div>
                      <strong className="text-white block font-medium">Delivery PIN Release & Settlement</strong>
                      <span className="text-[11px] text-[#8C887B]">Customer inputs secret delivery PIN. 48-hour inspection clock begins. Funds disburse upon confirmation.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dispute SLA */}
              <div className="p-4 rounded-2xl bg-[#091510] border border-[#00FF88]/30 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00FF88] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white font-mono-code uppercase text-[11px]">
                    48-Hour Horological Arbitration SLA
                  </div>
                  <p className="text-[11px] text-[#A69B82] mt-0.5 leading-relaxed">
                    If an issue is flagged, TrueMotion QC Lead Horologists compare macro evidence against the intake baseline. Payout or refund decisions are rendered within 48 business hours.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#07090F] px-5 sm:px-6 py-3.5 border-t border-[#D4AF37]/20 flex items-center justify-between">
          <span className="text-[10px] text-[#8C887B] font-mono-code hidden sm:inline">
            TrueMotion QC Guarantee • Know the Watch. Trust the Journey.
          </span>
          <button
            onClick={() => setTransactionShieldOpen(false)}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold text-xs uppercase tracking-wider transition cursor-pointer min-h-[44px]"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
