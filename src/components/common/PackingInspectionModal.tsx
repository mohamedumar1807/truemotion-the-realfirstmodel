import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Camera,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  Lock,
  Truck,
  Eye,
  Sparkles,
  FileCheck,
} from 'lucide-react';

export const PackingInspectionModal: React.FC = () => {
  const {
    selectedPackingInspectionOrderId,
    setSelectedPackingInspectionOrderId,
    orders,
    watches,
    approveCustomerPacking,
    dispatchOrder,
    setSelectedTrackingOrderId,
  } = useApp();

  const [isPlaying, setIsPlaying] = useState(true);
  const [activeStage, setActiveStage] = useState(0);
  const [approvedSuccess, setApprovedSuccess] = useState(false);

  if (!selectedPackingInspectionOrderId) return null;

  const order = orders.find((o) => o.orderId === selectedPackingInspectionOrderId);
  if (!order) return null;

  const watch = watches.find((w) => w.watchId === order.watchId);

  const packingStages = [
    {
      step: 1,
      title: 'Timepiece Visual Check & Hands Alignment',
      description: 'Physical inspection matching dial serifs and crown against verified TMQC digital twin.',
      image: watch?.images.dial || watch?.images.front || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
      timestamp: '00:14',
      status: 'Passed (100% Match)',
    },
    {
      step: 2,
      title: 'Serial & Reference Verification',
      description: 'Engraving inspection with macro zoom to verify serial match with order certificate.',
      image: watch?.images.serial || watch?.images.back || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80',
      timestamp: '00:32',
      status: 'Passed (Serial Confirmed)',
    },
    {
      step: 3,
      title: 'Accessories & Original Box Placement',
      description: 'All included paperwork, warranty card, and accessories nested into original packaging.',
      image: watch?.images.front || 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
      timestamp: '00:58',
      status: 'Passed (Full Set Verified)',
    },
    {
      step: 4,
      title: 'High-Density Shock-Absorbent Casing',
      description: 'Timepiece secured in custom foam chamber with moisture-absorbing desiccant.',
      image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
      timestamp: '01:22',
      status: 'Passed (Impact Rated)',
    },
    {
      step: 5,
      title: 'Tamper-Evident Security Seal Applied',
      description: 'Unique holographic tamper tape applied across outer vault enclosure with serial logging.',
      image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
      timestamp: '01:45',
      status: 'Sealed (#TMQC-SEC-948210)',
    },
    {
      step: 6,
      title: 'Courier Transfer Lockbox Staging',
      description: 'Secured in locked steel pelican transport box awaiting dual-custody armored courier collection.',
      image: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=800&auto=format&fit=crop&q=80',
      timestamp: '02:05',
      status: 'Ready for Armored Escort',
    },
  ];

  const handleApprove = () => {
    approveCustomerPacking(order.orderId);
    setApprovedSuccess(true);
    setTimeout(() => {
      setSelectedPackingInspectionOrderId(null);
      setSelectedTrackingOrderId(order.orderId);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0d0d0d] border border-[#2a2a2a] rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#222222] bg-[#141414]/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-xs text-[#C5A059] font-bold">
                  {order.tmqcWatchId}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase tracking-wider bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                  Forensic Video Vault
                </span>
              </div>
              <h2 className="text-base font-serif text-white font-medium">
                6-Stage Pre-Shipment Packing Video & Tamper Seal Evidence
              </h2>
            </div>
          </div>

          <button
            onClick={() => setSelectedPackingInspectionOrderId(null)}
            className="p-2 rounded-lg bg-[#1a1a1a] text-[#888888] hover:text-white hover:bg-[#252525] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {/* Video Player Emulation */}
          <div className="relative rounded-2xl overflow-hidden bg-black border border-[#333333] shadow-2xl aspect-video max-h-[380px] flex items-center justify-center group">
            <img
              src={packingStages[activeStage].image}
              alt={packingStages[activeStage].title}
              className="w-full h-full object-cover opacity-85"
              referrerPolicy="no-referrer"
            />

            {/* Video HUD Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 flex flex-col justify-between p-4 sm:p-6 pointer-events-none">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="font-mono-code text-xs font-bold text-white uppercase tracking-wider">
                    TMQC HD FORENSIC FEED • 1080P 60FPS
                  </span>
                </div>
                <div className="px-2.5 py-1 rounded bg-black/60 border border-white/20 text-[11px] font-mono-code text-[#C5A059]">
                  TIME: {packingStages[activeStage].timestamp} / 02:15
                </div>
              </div>

              <div>
                <div className="px-3 py-1.5 rounded-lg bg-black/70 backdrop-blur border border-white/10 inline-block mb-2">
                  <div className="text-[11px] font-mono-code uppercase tracking-wider text-[#C5A059] font-bold">
                    Stage 0{packingStages[activeStage].step}: {packingStages[activeStage].title}
                  </div>
                  <div className="text-xs text-white">
                    {packingStages[activeStage].description}
                  </div>
                </div>
              </div>
            </div>

            {/* Play/Pause Control Overlay */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="absolute inset-auto w-14 h-14 rounded-full bg-[#C5A059]/90 hover:bg-[#C5A059] text-black flex items-center justify-center shadow-xl transition transform hover:scale-105"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>
          </div>

          {/* Stage Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {packingStages.map((st, i) => (
              <button
                key={st.step}
                onClick={() => setActiveStage(i)}
                className={`p-2.5 rounded-xl text-left border transition ${
                  activeStage === i
                    ? 'bg-[#C5A059]/20 border-[#C5A059] text-white shadow'
                    : 'bg-[#121212] border-[#222222] text-[#888888] hover:text-white hover:bg-[#181818]'
                }`}
              >
                <div className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-[#C5A059]">
                  Step 0{st.step}
                </div>
                <div className="text-[11px] font-semibold truncate mt-0.5">{st.title}</div>
                <div className="text-[9px] text-emerald-400 font-mono-code mt-1">{st.status}</div>
              </button>
            ))}
          </div>

          {/* Tamper Seal & AI Verification Badge Card */}
          <div className="p-4 rounded-xl bg-[#141414] border border-[#2a2a2a] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-mono-code text-[#888888] tracking-widest">
                  Verified Tamper Seal
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40 text-[10px] font-bold font-mono-code">
                  #TMQC-SEC-948210
                </span>
              </div>
              <p className="text-xs text-[#cccccc]">
                Dual-layer tamper tape leaves void residue if peeled. Verified against order manifest.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-[10px] font-mono-code uppercase text-[#888888]">
                  AI Consistency Score
                </div>
                <div className="text-base font-bold font-mono-code text-emerald-400 flex items-center justify-end gap-1">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" /> 99.8% Match
                </div>
              </div>
            </div>
          </div>

          {/* Customer Approval Prompt */}
          <div className="p-5 rounded-xl bg-gradient-to-r from-[#171717] to-[#111111] border border-[#333333] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                <span>Authorize Armored Courier Dispatch</span>
              </h4>
              <p className="text-xs text-[#888888] mt-1 max-w-xl">
                By approving this packing video, you confirm the watch condition, serial alignment, and security seals prior to transit handoff.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {order.packingApprovedByCustomer || approvedSuccess ? (
                <div className="px-5 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-400 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Packaging Approved by You ✓</span>
                </div>
              ) : (
                <button
                  onClick={handleApprove}
                  className="px-5 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#b8934b] text-black text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-[#C5A059]/10"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve Packaging & Authorize Dispatch</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#222222] bg-[#141414]/80 flex items-center justify-between">
          <button
            onClick={() => {
              setSelectedPackingInspectionOrderId(null);
              setSelectedTrackingOrderId(order.orderId);
            }}
            className="text-xs text-[#C5A059] hover:underline flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Open Armored Live Tracker Space →</span>
          </button>

          <button
            onClick={() => setSelectedPackingInspectionOrderId(null)}
            className="px-4 py-2 rounded-lg bg-[#222222] hover:bg-[#2c2c2c] text-white text-xs font-semibold transition"
          >
            Done Inspecting
          </button>
        </div>
      </div>
    </div>
  );
};
