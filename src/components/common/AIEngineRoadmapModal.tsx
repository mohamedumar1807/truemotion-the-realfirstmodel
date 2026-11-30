import React from 'react';
import { Sparkles, Cpu, Layers, CheckCircle2, Shield, ArrowRight, X, Database, Eye, Award } from 'lucide-react';
import { TMQCAIEngineInfo } from '../../types';

interface AIEngineRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  engineInfo?: TMQCAIEngineInfo | null;
}

export const AIEngineRoadmapModal: React.FC<AIEngineRoadmapModalProps> = ({
  isOpen,
  onClose,
  engineInfo,
}) => {
  if (!isOpen) return null;

  const specializedModules = engineInfo?.roadmap?.specializedModules || [
    'Watch component segmentation and dial geometry verification',
    'Model-specific visual comparison against verified reference archives',
    'Pad-printing serif integrity and laser rehaut OCR extraction',
    'Case finishing grain angle and chamfer bevel tolerance checking',
    'Common counterfeit hallmark and component mismatch indicators',
    'Image tampering, perspective distortion, and digital artifact detection',
    'Pre-shipment packing video & tamper-seal holographic consistency check',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#090B12] border border-[#C5A059]/40 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.9)] max-h-[90vh] flex flex-col overflow-hidden text-left">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#121624] via-[#090B12] to-[#121624]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1E190E] border border-[#D4AF37]/50 flex items-center justify-center shadow-lg">
              <Cpu className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <div className="text-[10px] font-mono-code uppercase tracking-[0.25em] text-[#C9A050] font-bold">
                SYSTEM ARCHITECTURE ABSTRACTION
              </div>
              <h2 className="text-base sm:text-lg font-luxury font-bold text-white tracking-wide">
                TMQC AI Inspection Engine
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#A69B82] hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto text-xs text-[#C0B9A8] leading-relaxed">
          {/* Dual Phase Architecture Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Version 1: Current */}
            <div className="p-4 rounded-2xl bg-[#0F1422] border-2 border-[#00FF88]/40 space-y-2 relative">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#00FF88]/15 text-[#00FF88] text-[9px] font-mono-code font-bold uppercase tracking-wider border border-[#00FF88]/30">
                  Version 1.0 — Active
                </span>
                <Sparkles className="w-4 h-4 text-[#00FF88]" />
              </div>
              <h3 className="text-sm font-bold text-white font-luxury">
                Gemini Multimodal Vision Engine
              </h3>
              <p className="text-[11px] text-[#A69B82]">
                Current foundational phase utilizing Gemini 3.8 Flash for rapid multi-angle visual intake, OCR rehaut extraction, dial pad-printing analysis, and preliminary risk stratification.
              </p>
              <div className="pt-2 text-[10px] font-mono-code text-[#00FF88] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Backend Proxy API Initialized</span>
              </div>
            </div>

            {/* Version 2: Roadmap */}
            <div className="p-4 rounded-2xl bg-[#14120B] border-2 border-[#D4AF37]/50 space-y-2 relative">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#E6CA65] text-[9px] font-mono-code font-bold uppercase tracking-wider border border-[#D4AF37]/30">
                  Future Roadmap
                </span>
                <Award className="w-4 h-4 text-[#D4AF37]" />
              </div>
              <h3 className="text-sm font-bold text-white font-luxury">
                TMQC Proprietary Vision Model
              </h3>
              <p className="text-[11px] text-[#A69B82]">
                Custom horological vision network fine-tuned specifically on thousands of verified bench outcomes, caseback micro-finishing, and multi-spectral horology records.
              </p>
              <div className="pt-2 text-[10px] font-mono-code text-[#E6CA65] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Supervised Horological Dataset In Progress</span>
              </div>
            </div>
          </div>

          {/* Supervised Training Pipeline Section */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
            <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider font-mono-code">
              <Database className="w-4 h-4 text-[#C9A050]" />
              <span>Supervised Historical Outcome Grounding</span>
            </div>
            <p className="text-[11px] text-[#A69B82]">
              The future proprietary system is designed to learn directly from every verified transaction and human horologist determination inside TrueMotion QC:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono-code text-[10px]">
              <div className="p-2 rounded-xl bg-[#0D2418] border border-[#00FF88]/30 text-[#00FF88] text-center font-bold">
                ✓ Approved
              </div>
              <div className="p-2 rounded-xl bg-[#291010] border border-red-500/30 text-red-300 text-center font-bold">
                ✕ Rejected
              </div>
              <div className="p-2 rounded-xl bg-[#261E0E] border border-[#D4AF37]/30 text-[#D4AF37] text-center font-bold">
                ⚠ Needs Review
              </div>
              <div className="p-2 rounded-xl bg-[#141A29] border border-blue-400/30 text-blue-300 text-center font-bold">
                ⇪ More Evidence
              </div>
            </div>
          </div>

          {/* Specialized Modules List */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#C9A050] font-bold block">
              Specialized Neural Capabilities Roadmap
            </span>
            <div className="space-y-1.5">
              {specializedModules.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-2.5"
                >
                  <Eye className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span className="text-[11px] text-[#D8D4CA]">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Explanatory Note on Guardrails */}
          <div className="p-3 rounded-xl bg-[#0E131E] border border-white/10 text-[11px] text-[#9A9589] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#00FF88] shrink-0" />
            <span>
              <strong>Guiding Principle:</strong> AI serves as optical assistance. The final authority and binding certification always rests with TrueMotion QC Horologists.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-white/10 bg-[#08090E] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
