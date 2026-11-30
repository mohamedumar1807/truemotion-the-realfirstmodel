import React, { useState } from 'react';
import {
  Compass,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Camera,
  Award,
  Package,
  Truck,
  Scale,
  Lock,
  AlertTriangle,
  ExternalLink,
  Crown,
  X,
  Maximize2,
  Minimize2,
  FileCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface DemoStep {
  id: number;
  stageName: string;
  role: 'seller' | 'admin' | 'customer';
  title: string;
  summary: string;
  actionLabel: string;
  execute: (ctx: ReturnType<typeof useApp>) => void;
}

export const DemoJourneyController: React.FC = () => {
  const appContext = useApp();
  const {
    currentRole,
    setCurrentRole,
    watches,
    orders,
    disputes,
    setSellerCameraModalOpen,
    openSellerAICameraVerification,
    setInspectionBayWatchId,
    setSelectedPassportId,
    setSelectedProofRecordId,
    setSelectedWatchIdForProfile,
    setSelectedPackingInspectionOrderId,
    setSelectedTrackingOrderId,
    confirmOrderDelivery,
    approveCustomerPacking,
    dispatchOrder,
  } = appContext;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Target demo entities
  const demoWatch = watches.find((w) => w.brand === 'Rolex' || w.brand === 'Patek Philippe') || watches[0];
  const demoOrder = orders[0];
  const demoDispute = disputes[0];

  const DEMO_STEPS: DemoStep[] = [
    {
      id: 1,
      stageName: 'Seller Login',
      role: 'seller',
      title: '1. Seller Authenticates',
      summary: 'Seller logs into the TrueMotion QC Merchant Atelier with verified business credentials.',
      actionLabel: 'Switch to Seller Role',
      execute: (ctx) => {
        ctx.setCurrentRole('seller');
        ctx.setMobileNavTab('home');
      },
    },
    {
      id: 2,
      stageName: 'Add Watch',
      role: 'seller',
      title: '2. Consign Watch Listing',
      summary: 'Seller enters 13 mandatory horological specification fields & uploads multi-angle reference photos.',
      actionLabel: 'Open Add Watch Form',
      execute: (ctx) => {
        ctx.setCurrentRole('seller');
        ctx.setMobileNavTab('consign');
      },
    },
    {
      id: 3,
      stageName: 'Camera / Upload Evidence',
      role: 'seller',
      title: '3. Guided Camera Evidence Capture',
      summary: 'Five optical inspection stages (Dial, Bezel & Crown, Crystal, Caseback, Overall) with smart green scanning ring & optional video.',
      actionLabel: 'Launch 5-Stage Camera Scanner',
      execute: (ctx) => {
        ctx.setCurrentRole('seller');
        ctx.openSellerAICameraVerification(demoWatch.watchId);
      },
    },
    {
      id: 4,
      stageName: 'AI-Assisted Screening',
      role: 'seller',
      title: '4. Multimodal AI Vision Screening',
      summary: 'Gemini multimodal analysis synthesizes all 5 angles. Displays 12 optical checkpoints with mandatory non-authenticity disclaimer.',
      actionLabel: 'View AI Analysis Report',
      execute: (ctx) => {
        ctx.setCurrentRole('seller');
        ctx.openSellerAICameraVerification(demoWatch.watchId);
      },
    },
    {
      id: 5,
      stageName: 'Submit to Admin',
      role: 'seller',
      title: '5. Submit for Admin Evidence Review',
      summary: 'Seller transmits complete 5-angle photographic & video evidence dossier to Admin Queue. Seller retains physical possession of the watch.',
      actionLabel: 'Submit Evidence to Admin Queue',
      execute: (ctx) => {
        ctx.setCurrentRole('seller');
        ctx.openSellerAICameraVerification(demoWatch.watchId);
      },
    },
    {
      id: 6,
      stageName: 'Admin Evidence Review',
      role: 'admin',
      title: '6. Admin Evidence Review',
      summary: 'Admin horologist reviews seller-submitted macro photos, video, reference archive comparison, and AI supporting screening.',
      actionLabel: 'Open Evidence Review Console',
      execute: (ctx) => {
        ctx.setCurrentRole('admin');
        ctx.setInspectionBayWatchId(demoWatch.watchId);
      },
    },
    {
      id: 7,
      stageName: 'Approve',
      role: 'admin',
      title: '7. Admin Verification Decision',
      summary: 'Admin horologist signs off on verification approval (or requests additional evidence / rejects). Watch status becomes "QC Verified".',
      actionLabel: 'Record Verification Decision',
      execute: (ctx) => {
        ctx.setCurrentRole('admin');
        ctx.setInspectionBayWatchId(demoWatch.watchId);
      },
    },
    {
      id: 8,
      stageName: 'Register Seal',
      role: 'admin',
      title: '8. Assign Tamper-Evident Seal',
      summary: 'Assign serialized tamper-evident seal number (e.g. TM-SEAL-89240) and security packaging parameters for the seller.',
      actionLabel: 'Assign Tamper Seal',
      execute: (ctx) => {
        ctx.setCurrentRole('admin');
        ctx.setInspectionBayWatchId(demoWatch.watchId);
      },
    },
    {
      id: 9,
      stageName: 'Record Weight',
      role: 'admin',
      title: '9. Benchmark Specification & Weight',
      summary: 'Confirm calibrated benchmark weight (142.85 g) and horological telemetry for tamper and substitution detection.',
      actionLabel: 'Confirm Benchmark Parameters',
      execute: (ctx) => {
        ctx.setCurrentRole('admin');
        ctx.setInspectionBayWatchId(demoWatch.watchId);
      },
    },
    {
      id: 10,
      stageName: 'Generate Proof Record',
      role: 'admin',
      title: '10. Cryptographic Proof Record',
      summary: 'Issue immutable proof record locking SHA-256 evidence digests, seal serialization, benchmark weight, and Admin sign-off.',
      actionLabel: 'View Tamper Proof Record',
      execute: (ctx) => {
        const pr = ctx.proofRecords[0];
        if (pr) {
          ctx.setSelectedProofRecordId(pr.proofId);
        } else {
          ctx.setInspectionBayWatchId(demoWatch.watchId);
        }
      },
    },
    {
      id: 11,
      stageName: 'Generate Watch Passport',
      role: 'admin',
      title: '11. Digital Watch Passport',
      summary: 'Publish Digital Watch Passport featuring "QC VERIFIED" & "AI-assisted screening + Human Admin verification" badges.',
      actionLabel: 'Open Digital Watch Passport',
      execute: (ctx) => {
        ctx.setSelectedPassportId(demoWatch.watchId);
      },
    },
    {
      id: 12,
      stageName: 'Customer Views Watch',
      role: 'customer',
      title: '12. Customer Explores Salon',
      summary: 'Customer browses verified collection, reviews digital passport, macro evidence, and tamper seal status.',
      actionLabel: 'Browse Verified Marketplace',
      execute: (ctx) => {
        ctx.setCurrentRole('customer');
        ctx.setSelectedWatchIdForProfile(demoWatch.watchId);
      },
    },
    {
      id: 13,
      stageName: 'Customer Buys',
      role: 'customer',
      title: '13. Buy Now with TrueMotion Escrow',
      summary: 'Customer triggers dual-sided escrow order. Funds are held safely in custody until delivery & 48h inspection complete.',
      actionLabel: 'Open Checkout Vault',
      execute: (ctx) => {
        ctx.setCurrentRole('customer');
        ctx.setMobileNavTab('marketplace');
      },
    },
    {
      id: 14,
      stageName: 'Packing',
      role: 'seller',
      title: '14. Seller Pre-Shipment Packing',
      summary: 'Seller records 6-stage video evidence, confirms tamper seal unbroken, and locks outbound dispatch weight on scale.',
      actionLabel: 'Open Packing Bay',
      execute: (ctx) => {
        ctx.setCurrentRole('seller');
        ctx.setSelectedPackingInspectionOrderId(demoOrder.orderId);
      },
    },
    {
      id: 15,
      stageName: 'Dispatch',
      role: 'seller',
      title: '15. Armored Courier Dispatch',
      summary: 'Order moves to Dispatched with tracking timeline, courier specialist badge, and cryptographic handshake PIN.',
      actionLabel: 'Track Armored Convoy',
      execute: (ctx) => {
        ctx.setCurrentRole('customer');
        ctx.setSelectedTrackingOrderId(demoOrder.orderId);
      },
    },
    {
      id: 16,
      stageName: 'Delivery',
      role: 'customer',
      title: '16. Custody Handshake Delivery',
      summary: 'Customer verifies tamper seal intact, enters security PIN, and confirms receipt to initiate 48-hour inspection shield.',
      actionLabel: 'Confirm Delivery',
      execute: (ctx) => {
        ctx.setCurrentRole('customer');
        ctx.confirmOrderDelivery(demoOrder.orderId, demoOrder.tamperSealPin);
        ctx.setSelectedTrackingOrderId(demoOrder.orderId);
      },
    },
    {
      id: 17,
      stageName: 'Customer Reports Issue',
      role: 'customer',
      title: '17. Customer Reports Dispute',
      summary: 'Customer uploads received box photo, seal condition, watch photo, and optional scale weight. Status: "Dispute Under Review".',
      actionLabel: 'Open Dispute Portal',
      execute: (ctx) => {
        ctx.setCurrentRole('customer');
        ctx.setSelectedWatchIdForProfile(demoWatch.watchId);
      },
    },
    {
      id: 18,
      stageName: 'Admin Dispute Review',
      role: 'admin',
      title: '18. Admin Forensic Dispute Review',
      summary: 'Admin performs side-by-side forensic arbitration: original intake photos vs customer photos, seal check, and scale weight comparison.',
      actionLabel: 'Open Forensic Dispute Deck',
      execute: (ctx) => {
        ctx.setCurrentRole('admin');
        ctx.setActiveAdminTab('disputes');
        ctx.setMobileNavTab('disputes');
      },
    },
  ];

  const currentStep = DEMO_STEPS[currentStepIndex];

  const handleNext = () => {
    if (currentStepIndex < DEMO_STEPS.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      DEMO_STEPS[nextIdx].execute(appContext);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      DEMO_STEPS[prevIdx].execute(appContext);
    }
  };

  const handleJumpToStep = (index: number) => {
    setCurrentStepIndex(index);
    DEMO_STEPS[index].execute(appContext);
  };

  return (
    <>
      {/* Floating Demo Trigger Pill (Bottom Left on Desktop, floating above bottom nav on mobile) */}
      {!isOpen && (
        <div className="fixed bottom-20 md:bottom-6 left-4 z-40 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <button
            onClick={() => setIsOpen(true)}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#1A150A] via-[#2A200E] to-[#1A150A] border-2 border-[#D4AF37] hover:border-[#E8D28A] text-white shadow-[0_8px_30px_rgba(0,0,0,0.8),0_0_20px_rgba(212,175,55,0.3)] flex items-center gap-2.5 transition active:scale-95 cursor-pointer group"
          >
            <div className="w-6 h-6 rounded-full bg-[#D4AF37] text-black flex items-center justify-center font-bold text-xs shadow-sm group-hover:rotate-45 transition-transform duration-300">
              <Compass className="w-3.5 h-3.5" />
            </div>
            <div className="text-left">
              <span className="text-[10px] uppercase font-mono-code font-bold text-[#E6CA65] block leading-none">
                Demo Journey Guide
              </span>
              <span className="text-xs font-bold text-white leading-tight">
                Step {currentStep.id}/18: {currentStep.stageName}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* Expanded Walkthrough Deck Modal */}
      {isOpen && (
        <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:right-auto md:w-[480px] z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-[#090B12]/98 backdrop-blur-2xl border-2 border-[#D4AF37]/50 rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_40px_rgba(212,175,55,0.25)] overflow-hidden flex flex-col text-xs">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#1C160B] via-[#0F1118] to-[#1C160B] px-4 py-3 border-b border-[#D4AF37]/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#E6CA65] flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-luxury font-bold text-white text-xs uppercase tracking-wider">
                    Required Demo Journey (Section 26)
                  </h4>
                  <span className="text-[10px] font-mono-code text-[#D4AF37]">
                    End-to-End Horological Verification Lifecycle
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 rounded-lg text-[#888888] hover:text-white hover:bg-white/10 transition"
                  title={isMinimized ? 'Expand' : 'Minimize'}
                >
                  {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-[#888888] hover:text-white hover:bg-white/10 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content (Collapsible) */}
            {!isMinimized && (
              <div className="p-4 space-y-3.5 max-h-[70vh] overflow-y-auto scrollbar-none">
                {/* Progress Bar & Role Tag */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono-code">
                    <span className="text-[#A69B82]">
                      STAGE {currentStep.id} OF {DEMO_STEPS.length}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1A160C] text-[#D4AF37] border border-[#D4AF37]/40">
                      Active Actor: {currentStep.role.toUpperCase()}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#10B981] transition-all duration-300 rounded-full"
                      style={{ width: `${(currentStep.id / DEMO_STEPS.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Current Active Step Card */}
                <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#12141F] to-[#0A0B10] border border-[#D4AF37]/35 space-y-2">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-white text-sm tracking-wide">
                      {currentStep.title}
                    </h5>
                    <span className="text-[10px] font-mono-code text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Live Interactive
                    </span>
                  </div>
                  <p className="text-[#D8D4CA] text-xs leading-relaxed">
                    {currentStep.summary}
                  </p>

                  <div className="pt-2 flex items-center justify-between gap-2">
                    <button
                      onClick={() => currentStep.execute(appContext)}
                      className="flex-1 py-2 px-3 rounded-lg bg-gradient-to-r from-[#D4AF37] via-[#E8D28A] to-[#B89246] hover:brightness-110 text-black font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Play className="w-3 h-3 fill-black" />
                      <span>{currentStep.actionLabel}</span>
                    </button>
                  </div>
                </div>

                {/* Quick Step Navigator (All 18 steps chips) */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono-code uppercase text-[#888888] block">
                    Fast Stage Selection (Click any step to teleport):
                  </span>
                  <div className="grid grid-cols-6 gap-1 max-h-28 overflow-y-auto p-1 bg-black/40 rounded-xl border border-white/5">
                    {DEMO_STEPS.map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => handleJumpToStep(idx)}
                        className={`py-1.5 px-1 rounded text-center font-mono-code text-[10px] transition cursor-pointer ${
                          idx === currentStepIndex
                            ? 'bg-[#D4AF37] text-black font-bold shadow-md'
                            : idx < currentStepIndex
                            ? 'bg-[#0E2014] text-[#34D399] border border-[#10B981]/30 hover:bg-[#15301E]'
                            : 'bg-white/[0.04] text-[#888888] hover:text-white hover:bg-white/10'
                        }`}
                        title={`${s.id}. ${s.stageName}`}
                      >
                        {s.id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Footer Navigation Bar */}
            <div className="bg-[#06070B] px-4 py-3 border-t border-[#D4AF37]/20 flex items-center justify-between gap-2">
              <button
                onClick={handlePrev}
                disabled={currentStepIndex === 0}
                className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 disabled:opacity-30 text-[#D8D4CA] border border-white/10 text-xs font-mono-code flex items-center gap-1 transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <span className="text-[10px] font-mono-code text-[#888888]">
                {currentStepIndex + 1} / {DEMO_STEPS.length}
              </span>

              <button
                onClick={handleNext}
                disabled={currentStepIndex === DEMO_STEPS.length - 1}
                className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#E8D28A] disabled:opacity-30 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1 transition cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
