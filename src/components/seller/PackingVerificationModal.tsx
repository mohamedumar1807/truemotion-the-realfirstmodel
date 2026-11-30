import React, { useState } from 'react';
import {
  Package,
  Camera,
  CheckCircle2,
  ShieldCheck,
  X,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PackingStep {
  stepNumber: number;
  title: string;
  instruction: string;
  sampleImg: string;
}

const PACKING_STEPS: PackingStep[] = [
  {
    stepNumber: 1,
    title: 'Show Verified Timepiece',
    instruction: 'Position the physical watch on a clean inspection mat with the dial upright under clear lighting.',
    sampleImg: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
  },
  {
    stepNumber: 2,
    title: 'Display TMQC Watch ID Card',
    instruction: 'Place the official TrueMotion QC ID card beside the watch showing the unique identifier.',
    sampleImg: 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
  },
  {
    stepNumber: 3,
    title: 'Macro Capture of Serial & Case',
    instruction: 'Capture high-resolution close-up of case flank, rehaut serial, and bezel condition prior to boxing.',
    sampleImg: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
  },
  {
    stepNumber: 4,
    title: 'Place Watch in Armored Container',
    instruction: 'Nest the watch into the protective foam chamber with presentation box and verified warranty paperwork.',
    sampleImg: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
  },
  {
    stepNumber: 5,
    title: 'Apply Tamper-Evident Security Seal',
    instruction: 'Fold and seal the inner security pouch. Affix numbered TrueMotion QC holographic security label.',
    sampleImg: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80',
  },
  {
    stepNumber: 6,
    title: 'Final Sealed Package with Barcode',
    instruction: 'Capture the outer armored shipping box with tamper tape intact and shipping label clearly readable.',
    sampleImg: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80',
  },
];

interface PackingVerificationModalProps {
  orderId: string;
  onClose: () => void;
}

export const PackingVerificationModal: React.FC<PackingVerificationModalProps> = ({ orderId, onClose }) => {
  const { orders, completePackingVerification } = useApp();
  const order = orders.find((o) => o.orderId === orderId) || orders[0];

  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const currentStep = PACKING_STEPS[currentStepIdx];

  const [stepCaptures, setStepCaptures] = useState<Record<number, string>>({});
  const [isVerifyingAI, setIsVerifyingAI] = useState<boolean>(false);
  const [aiSubstitutionResult, setAiSubstitutionResult] = useState<{
    tested: boolean;
    passed: boolean;
    confidence: number;
    statement: string;
  } | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);

  const captureCurrentStep = (img?: string) => {
    const captured = img || currentStep.sampleImg;
    setStepCaptures((prev) => ({ ...prev, [currentStep.stepNumber]: captured }));
    if (currentStepIdx < PACKING_STEPS.length - 1) {
      setCurrentStepIdx(currentStepIdx + 1);
    }
  };

  const handleSimulateAll = () => {
    const allImgs: Record<number, string> = {};
    PACKING_STEPS.forEach((s) => {
      allImgs[s.stepNumber] = s.sampleImg;
    });
    setStepCaptures(allImgs);
    setCurrentStepIdx(PACKING_STEPS.length - 1);
  };

  const runAiAntiSubstitutionCheck = () => {
    setIsVerifyingAI(true);
    setTimeout(() => {
      setIsVerifyingAI(false);
      setAiSubstitutionResult({
        tested: true,
        passed: true,
        confidence: 99.4,
        statement:
          'Computer Vision Anti-Substitution Check PASSED: Optical analysis confirms packaging timepiece matches original intake verification photos with 99.4% confidence. Zero substitution detected.',
      });
    }, 1500);
  };

  const handleFinalSubmit = () => {
    completePackingVerification(
      order.orderId,
      stepCaptures[6] || PACKING_STEPS[5].sampleImg,
      'Tamper-evident seal #TMQC-SEAL-8821 affixed. Optical consistency validated against original QC photos.'
    );
    setSubmissionSuccess(true);
    setTimeout(() => {
      onClose();
    }, 2200);
  };

  const completedCount = Object.keys(stepCaptures).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-3xl bg-gradient-to-b from-[#0B0E17] via-[#07090F] to-[#040508] border border-[#D4AF37]/35 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_35px_rgba(212,175,55,0.15)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B] px-5 sm:px-6 py-4 border-b border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] border border-[#D4AF37]/50 text-[#E6CA65] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.25)] shrink-0">
              <Package className="w-5 h-5 text-[#E6CA65]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-bold font-luxury tracking-wider text-white uppercase">
                  PRE-SHIPMENT PACKING VERIFICATION
                </h3>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#1A160C] text-[#D4AF37] border border-[#D4AF37]/40 font-mono-code font-bold">
                  STEP {currentStep.stepNumber}/6
                </span>
              </div>
              <p className="text-[11px] text-[#A69B82] font-mono-code mt-0.5">
                Order #{order.orderId} • TMQC ID: <span className="text-gold-gradient font-bold">{order.tmqcWatchId}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#8C887B] hover:text-white hover:bg-white/10 transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progression Bar */}
        <div className="bg-[#080808] px-6 py-2.5 border-b border-[#222222] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {PACKING_STEPS.map((s, idx) => (
              <button
                key={s.stepNumber}
                onClick={() => setCurrentStepIdx(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition flex items-center gap-1 ${
                  idx === currentStepIdx
                    ? 'bg-[#C5A059] text-black font-bold'
                    : stepCaptures[s.stepNumber]
                    ? 'bg-[#141414] border border-[#C5A059]/30 text-[#C5A059]'
                    : 'bg-[#141414] border border-[#222222] text-[#888888]'
                }`}
              >
                {stepCaptures[s.stepNumber] ? <CheckCircle2 className="w-3 h-3 text-[#C5A059]" /> : s.stepNumber}
                <span className="hidden sm:inline">Step {s.stepNumber}</span>
              </button>
            ))}
          </div>

          <button
            onClick={handleSimulateAll}
            className="text-[11px] text-[#C5A059] hover:text-[#e0bb6c] font-medium flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Simulate All 6</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Step Detail */}
          <div className="bg-[#080808] p-4 rounded-xl border border-[#222222] space-y-1">
            <span className="text-[10px] text-[#C5A059] font-mono-code uppercase tracking-wider">
              Packaging Integrity Protocol
            </span>
            <h4 className="text-base font-serif italic text-white">{currentStep.title}</h4>
            <p className="text-xs text-[#cccccc]">{currentStep.instruction}</p>
          </div>

          {/* Viewfinder Preview */}
          <div className="relative aspect-video rounded-xl bg-black border border-[#222222] overflow-hidden flex items-center justify-center shadow-lg">
            <img
              src={stepCaptures[currentStep.stepNumber] || currentStep.sampleImg}
              alt={currentStep.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />

            <div className="absolute inset-4 pointer-events-none border border-[#C5A059]/30 rounded-lg flex flex-col justify-between p-2">
              <span className="text-[10px] font-mono-code text-[#C5A059]">PACKING PROOF: STEP {currentStep.stepNumber}/6</span>
              <span className="text-[10px] font-mono-code text-[#C5A059] self-end">TAMPER GUARD</span>
            </div>

            <div className="absolute bottom-3 right-3 flex items-center gap-2 pointer-events-auto">
              <button
                onClick={() => captureCurrentStep()}
                className="px-4 py-2 rounded-lg bg-[#C5A059] hover:bg-[#d8b56f] text-black font-bold text-xs flex items-center gap-2 shadow-lg transition"
              >
                <Camera className="w-4 h-4" />
                <span>Capture Step {currentStep.stepNumber}</span>
              </button>
            </div>
          </div>

          {/* Anti-Substitution AI Comparison Box */}
          {completedCount >= 4 && (
            <div className="p-4 rounded-xl bg-[#080808] border border-[#222222] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white flex items-center gap-2 font-serif">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <span>AI Anti-Substitution Validation</span>
                </span>
                {!aiSubstitutionResult && (
                  <button
                    onClick={runAiAntiSubstitutionCheck}
                    disabled={isVerifyingAI}
                    className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#C5A059]/30 hover:bg-[#C5A059] hover:text-black text-[#C5A059] text-xs font-medium transition"
                  >
                    {isVerifyingAI ? 'Analyzing...' : 'Run Anti-Substitution Scan'}
                  </button>
                )}
              </div>

              {aiSubstitutionResult && (
                <div className="p-3 rounded-lg bg-[#0e1e14] border border-emerald-500/30 text-emerald-300 text-xs leading-relaxed flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block mb-0.5 text-white">Verification Integrity Confirmed:</strong>
                    <span>{aiSubstitutionResult.statement}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Final Submission */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#D4AF37]/20">
            <span className="text-xs text-[#8C887B] font-mono-code">
              {completedCount} of 6 steps captured
            </span>
            <button
              onClick={handleFinalSubmit}
              disabled={completedCount < 6}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 disabled:opacity-35 text-black font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 cursor-pointer min-h-[44px]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Lock Packing Evidence & Dispatch Package</span>
            </button>
          </div>
        </div>

        {/* Success Confirmation Overlay */}
        {submissionSuccess && (
          <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-3xl bg-[#00FF88]/15 border border-[#00FF88]/40 flex items-center justify-center text-[#00FF88] shadow-[0_0_30px_rgba(0,255,136,0.3)]">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1 max-w-md">
              <h3 className="text-lg font-luxury font-bold text-white tracking-wide">
                PACKING EVIDENCE LOCKED
              </h3>
              <p className="text-xs text-[#D8D4CA] leading-relaxed">
                Tamper-evident seal <span className="text-gold-gradient font-mono-code">#TMQC-SEAL-8821</span> and pre-shipment optical telemetry have been recorded in the Evidence Vault. Armored courier dispatch unlocked.
              </p>
            </div>
            <span className="text-[10px] text-[#A69B82] font-mono-code">
              Returning to merchant dashboard...
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
