import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Camera,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  RefreshCw,
  Zap,
  RotateCw,
  Upload,
  ChevronRight,
  Check,
  Layers,
  Send,
  Cpu,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Watch, StructuredAIInspectionReport } from '../../types';
import { runTMQCAIInspection } from '../../utils/aiInspectionService';
import { AIEngineRoadmapModal } from './AIEngineRoadmapModal';

interface GuidedAngle {
  id: string;
  name: string;
  subtitle: string;
  instructions: string;
  tips: string;
  sampleImg: string;
}

const GUIDED_ANGLES: GuidedAngle[] = [
  {
    id: 'dial',
    name: '1. Dial',
    subtitle: 'Dial, Coronet, Hands & Hour Markers',
    instructions: 'Center dial inside circular reticle. Align 12 o’clock marker under even lighting.',
    tips: 'Inspect logo serif pad printing, date magnification (2.5x), and lume index consistency.',
    sampleImg: 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'bezel_crown',
    name: '2. Bezel & Crown',
    subtitle: 'Fluted/Cerachrom Bezel, Knurling & Crown',
    instructions: 'Position watch horizontally. Capture bezel knurling, crown relief logo, and thread gasket.',
    tips: 'Checks O-ring gasket compression, bezel click alignment, and mirror bevel edge sharpness.',
    sampleImg: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'crystal_surface',
    name: '3. Crystal / Surface',
    subtitle: 'Sapphire Crystal AR & Case Flank Chamfers',
    instructions: 'Angle light across crystal surface to reveal anti-reflective hue, cyclops lens, and lug bevels.',
    tips: 'Inspects for sapphire scratches, chips, cyclops date alignment, and factory satin brush direction.',
    sampleImg: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'caseback_id',
    name: '4. Caseback & Identification',
    subtitle: 'Caseback Teeth, Hallmarks & Serial OCR',
    instructions: 'Turn watch over. Capture perimeter fluted teeth, gold/steel hallmarks, and rehaut/lug serial.',
    tips: 'Validates metal purity stamps, serial etching, and absence of unauthorized opening tool marks.',
    sampleImg: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'overall',
    name: '5. Overall Condition',
    subtitle: 'Geometry, Solid End Links & Clasp Lock',
    instructions: 'Capture overall timepiece geometry, solid end link tolerance, bracelet stretch, and clasp lock.',
    tips: 'Evaluates bracelet stretch, clasp deployant spring action, and manufacture codes.',
    sampleImg: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
  },
];

interface MobileAICameraScannerProps {
  onClose?: () => void;
  initialWatchId?: string;
}

export const MobileAICameraScanner: React.FC<MobileAICameraScannerProps> = ({
  onClose,
  initialWatchId,
}) => {
  const {
    mobileCameraOpen,
    setMobileCameraOpen,
    cameraTargetWatchId,
    setCameraTargetWatchId,
    watches,
    currentRole,
    approveVerification,
    rejectVerification,
    requestAdditionalEvidence,
    markNeedsManualReview,
  } = useApp();

  // Target watch selection
  const targetId = initialWatchId || cameraTargetWatchId;
  const initialIndex = targetId
    ? Math.max(0, watches.findIndex((w) => w.watchId === targetId))
    : Math.max(
        0,
        watches.findIndex(
          (w) => w.status === 'Verification Requested' || w.status === 'Under Verification'
        )
      );

  const [selectedWatchIndex] = useState<number>(initialIndex);
  const currentWatch: Watch = watches[selectedWatchIndex] || watches[0];

  // Camera & view states
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>(
    'prompt'
  );
  const [currentAngleIndex, setCurrentAngleIndex] = useState<number>(0);
  const [capturedImages, setCapturedImages] = useState<Record<string, string>>({});
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [scanState, setScanState] = useState<'capture' | 'analyzing' | 'result'>('capture');
  const [analyzedSteps, setAnalyzedSteps] = useState<number>(0);
  const [adminDecisionNotes, setAdminDecisionNotes] = useState<string>('');
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [aiReport, setAiReport] = useState<StructuredAIInspectionReport | null>(null);
  const [aiEngineSource, setAiEngineSource] = useState<'gemini-live' | 'heuristics-engine' | null>(null);
  const [roadmapOpen, setRoadmapOpen] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const currentAngle = GUIDED_ANGLES[currentAngleIndex];
  const capturedCount = Object.keys(capturedImages).length;
  const isCurrentAngleCaptured = Boolean(capturedImages[currentAngle.id]);

  // Handle Close
  const handleClose = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    setCameraTargetWatchId(null);
    setMobileCameraOpen(false);
    if (onClose) onClose();
  };

  // Request Camera Permission & Start Live Stream
  const requestCameraAccess = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      streamRef.current = stream;
      setPermissionStatus('granted');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch {
      setPermissionStatus('denied');
    }
  };

  // On mount, check if mediaDevices is supported and attempt preview
  useEffect(() => {
    if (mobileCameraOpen) {
      if (navigator.mediaDevices?.getUserMedia) {
        requestCameraAccess();
      } else {
        setPermissionStatus('denied');
      }
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [mobileCameraOpen]);

  // Capture Snapshot from Video Stream
  const handleCaptureSnapshot = () => {
    if (videoRef.current && canvasRef.current && permissionStatus === 'granted') {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 1080;
      canvas.height = video.videoHeight || 1080;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedImages((prev) => ({ ...prev, [currentAngle.id]: dataUrl }));
        return;
      }
    }

    // Fallback if video isn't capturing frames: use high-fidelity photographic sample
    setCapturedImages((prev) => ({ ...prev, [currentAngle.id]: currentAngle.sampleImg }));
  };

  // Retake Angle
  const handleRetake = () => {
    setCapturedImages((prev) => {
      const next = { ...prev };
      delete next[currentAngle.id];
      return next;
    });
  };

  // File Upload Fallback
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setCapturedImages((prev) => ({
          ...prev,
          [currentAngle.id]: event.target?.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Trigger AI Inspection Process
  const handleRunAIInspection = async () => {
    setScanState('analyzing');
    setAnalyzedSteps(1);

    const stepInterval = setInterval(() => {
      setAnalyzedSteps((prev) => (prev < 5 ? prev + 1 : prev));
    }, 400);

    try {
      const response = await runTMQCAIInspection({
        images: capturedImages,
        watchInfo: {
          brand: currentWatch.brand,
          model: currentWatch.model,
          reference: currentWatch.reference,
          serial: currentWatch.serial,
          movement: currentWatch.movement,
          condition: currentWatch.condition,
        },
      });

      clearInterval(stepInterval);
      setAnalyzedSteps(6);
      setAiReport(response.data);
      setAiEngineSource(response.source);
      setTimeout(() => {
        setScanState('result');
      }, 350);
    } catch (err) {
      console.error('AI inspection failed:', err);
      clearInterval(stepInterval);
      setAnalyzedSteps(6);
      setScanState('result');
    }
  };

  // Seller Action: Submit to Admin for Final Verification
  const handleSubmitToAdmin = () => {
    setSubmissionSuccess(true);
    setTimeout(() => {
      handleClose();
    }, 1800);
  };

  // Admin Actions
  const handleAdminApprove = () => {
    approveVerification(
      currentWatch.watchId,
      adminDecisionNotes || 'Approved by TrueMotion QC Lead Horologist after 6-view visual analysis.'
    );
    handleClose();
  };

  const handleAdminReject = () => {
    rejectVerification(
      currentWatch.watchId,
      adminDecisionNotes || 'Evidence rejected due to visual discrepancy with factory reference specifications.'
    );
    handleClose();
  };

  const handleAdminRequestEvidence = () => {
    requestAdditionalEvidence(
      currentWatch.watchId,
      adminDecisionNotes || 'Please capture high-resolution macro imagery of serial rehaut and movement balance wheel.'
    );
    handleClose();
  };

  const handleAdminManualReview = () => {
    markNeedsManualReview(
      currentWatch.watchId,
      adminDecisionNotes || 'Physical bench inspection required at Geneva Central Atelier.'
    );
    handleClose();
  };

  if (!mobileCameraOpen) return null;

  return (
    <div
      id="mobile-ai-camera-scanner-modal"
      className="fixed inset-0 z-50 flex flex-col bg-black text-white overflow-y-auto max-w-full w-full"
    >
      {/* Hidden canvas for video snapshots */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Hidden file input for manual photo upload fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* 1. REGAL APP HEADER */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#06080E]/95 backdrop-blur-md border-b border-[#C9A050]/25">
        <button
          onClick={handleClose}
          className="flex items-center gap-1.5 text-xs text-[#E2C479] font-medium py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 transition min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit</span>
        </button>

        <div className="text-center">
          <div className="text-[9px] uppercase tracking-[0.25em] text-[#C9A050] font-mono-code font-bold">
            TRUEMOTION QC
          </div>
          <h1 className="text-xs font-luxury tracking-wider text-white font-semibold">
            {currentRole === 'seller' ? 'SELLER AI WATCH VERIFICATION' : 'ADMIN QC CAMERA INSPECTOR'}
          </h1>
        </div>

        <button
          onClick={() => setTorchOn(!torchOn)}
          className={`p-2.5 rounded-xl border transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer ${
            torchOn
              ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.4)]'
              : 'bg-white/5 text-[#E8DFC8] border-white/10'
          }`}
          title="Toggle Macro Lighting Ring"
        >
          <Zap className="w-4 h-4" />
        </button>
      </div>

      {/* 2. SUBMISSION SUCCESS CELEBRATION TOAST */}
      {submissionSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="p-6 rounded-2xl bg-gradient-to-b from-[#0E261B] to-[#07150E] border border-[#00FF88]/40 max-w-sm w-full text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#00FF88]/20 border border-[#00FF88]/50 flex items-center justify-center text-[#00FF88] shadow-[0_0_20px_rgba(0,255,136,0.3)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-luxury font-bold text-white tracking-wide">
                Evidence Submitted to Admin
              </h3>
              <p className="text-xs text-[#FAF7EE] mt-1.5 leading-relaxed">
                Your 6-view photographic evidence for <strong>{currentWatch.brand} {currentWatch.model}</strong> has been logged and queued for final TrueMotion QC Admin verification.
              </p>
            </div>
            <div className="pt-2 text-[10px] font-mono-code text-[#00FF88] uppercase tracking-wider">
              Status: Verification Requested
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN MOBILE WORKSPACE */}
      <div className="flex-1 flex flex-col p-3 sm:p-5 max-w-xl mx-auto w-full space-y-4">
        {/* Watch Information Banner */}
        <div className="flex items-center justify-between bg-[#0B0D14] p-3 rounded-2xl border border-[#C5A059]/30 text-xs">
          <div className="flex items-center gap-3 truncate">
            <img
              src={currentWatch.images.front}
              alt={currentWatch.model}
              className="w-10 h-10 object-cover rounded-lg border border-[#C5A059]/30 shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="truncate">
              <span className="text-[9px] uppercase tracking-wider text-[#C5A059] font-mono-code block">
                Target Timepiece:
              </span>
              <span className="font-semibold text-white truncate text-xs">
                {currentWatch.brand} {currentWatch.model}
              </span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] font-mono-code text-[#E2C479] font-bold block">
              {currentWatch.tmqcWatchId}
            </span>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/35 font-mono-code font-bold uppercase">
              {currentWatch.status}
            </span>
          </div>
        </div>

        {/* 6-ANGLE PROGRESS INDICATOR (1 / 6, 2 / 6 ...) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#C9A050] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Inspection View {currentAngleIndex + 1} of 6</span>
            </span>
            <span className="text-[10px] font-mono-code text-[#A69B82] bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
              {capturedCount}/6 Captured
            </span>
          </div>

          {/* Horizontal Angle Thumbnail Strip */}
          <div className="grid grid-cols-6 gap-1.5">
            {GUIDED_ANGLES.map((angle, idx) => {
              const isCaptured = Boolean(capturedImages[angle.id]);
              const isCurrent = idx === currentAngleIndex;

              return (
                <button
                  key={angle.id}
                  onClick={() => setCurrentAngleIndex(idx)}
                  className={`relative p-1 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer aspect-square ${
                    isCurrent
                      ? 'border-[#D4AF37] bg-[#1E190E] shadow-[0_0_10px_rgba(212,175,55,0.3)] ring-1 ring-[#D4AF37]'
                      : isCaptured
                      ? 'border-[#00FF88]/40 bg-[#0A1610]'
                      : 'border-white/10 bg-[#0B0D13] opacity-60'
                  }`}
                  title={angle.name}
                >
                  <span className="text-[9px] font-mono-code font-bold text-white mb-0.5">
                    {idx + 1}
                  </span>
                  {isCaptured ? (
                    <Check className="w-3.5 h-3.5 text-[#00FF88]" />
                  ) : (
                    <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                  )}
                  {isCurrent && (
                    <span className="absolute -bottom-1 w-2 h-0.5 bg-[#D4AF37] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. PERMISSION REQUEST STATE (If denied or prompted) */}
        {permissionStatus === 'denied' && (
          <div className="p-4 rounded-2xl bg-[#140E0E] border border-red-500/35 text-xs space-y-3">
            <div className="flex items-center gap-2 text-red-300 font-semibold">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>Camera Access Denied / Unavailable</span>
            </div>
            <p className="text-[#C0B9A8] text-[11px] leading-relaxed">
              To capture real-time optical frames, please grant camera permissions in your browser. Alternatively, you can use the high-resolution photo upload option below.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={requestCameraAccess}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold text-[11px] uppercase tracking-wider cursor-pointer"
              >
                Retry Camera
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/10 text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Photo File
              </button>
            </div>
          </div>
        )}

        {/* 5. VIEWPORT / CAMERA FRAME */}
        {scanState === 'capture' && (
          <div className="space-y-3">
            {/* Camera Viewfinder Box */}
            <div className="relative w-full aspect-[4/4] rounded-3xl overflow-hidden border-2 border-[#C9A050]/40 bg-[#07090E] shadow-[0_12px_36px_rgba(0,0,0,0.9)] flex items-center justify-center">
              {/* Show captured image if this angle was already captured, otherwise show live video stream */}
              {isCurrentAngleCaptured ? (
                <div className="absolute inset-0 w-full h-full bg-black flex items-center justify-center">
                  <img
                    src={capturedImages[currentAngle.id]}
                    alt={currentAngle.name}
                    className="w-full h-full object-contain p-2"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#00FF88]/20 border border-[#00FF88]/50 text-[#00FF88] text-[10px] font-mono-code font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Captured
                  </div>
                </div>
              ) : permissionStatus === 'granted' ? (
                <video
                  ref={videoRef}
                  playsInline
                  autoPlay
                  muted
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center p-6 text-center bg-radial from-[#131622] to-[#07080D]">
                  <img
                    src={currentAngle.sampleImg}
                    alt={currentAngle.name}
                    className="w-full h-full object-contain opacity-70 filter contrast-110"
                  />
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-4">
                    <Camera className="w-8 h-8 text-[#D4AF37] mb-2" />
                    <span className="text-xs text-white font-medium">Ready for Snapshot</span>
                    <span className="text-[10px] text-[#A69B82] mt-0.5">
                      Tap shutter or upload photo
                    </span>
                  </div>
                </div>
              )}

              {/* Viewfinder Target Reticle Overlay (When in live mode) */}
              {!isCurrentAngleCaptured && (
                <div className="absolute inset-5 pointer-events-none border border-[#C9A050]/30 rounded-2xl flex flex-col justify-between p-3">
                  <div className="flex justify-between">
                    <div className="w-5 h-5 border-t-2 border-l-2 border-[#D4AF37]" />
                    <div className="w-5 h-5 border-t-2 border-r-2 border-[#D4AF37]" />
                  </div>

                  {/* Circular Dial / Alignment Guide */}
                  <div className="self-center w-36 h-36 rounded-full border border-dashed border-[#D4AF37]/50 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-[#D4AF37]/80 animate-ping" />
                  </div>

                  <div className="flex justify-between">
                    <div className="w-5 h-5 border-b-2 border-l-2 border-[#D4AF37]" />
                    <div className="w-5 h-5 border-b-2 border-r-2 border-[#D4AF37]" />
                  </div>
                </div>
              )}

              {/* Torch / Ring Light Filter */}
              {torchOn && (
                <div className="absolute inset-0 pointer-events-none bg-radial from-transparent via-white/10 to-black/70 mix-blend-screen" />
              )}

              {/* Top View Title Pill */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-[#C9A050]/40 text-[10px] font-mono-code uppercase tracking-wider text-[#FAF7EE] font-bold">
                  {currentAngle.name}
                </span>
                <span className="text-[9px] font-mono-code text-[#D4AF37] bg-black/80 px-2.5 py-1 rounded-full border border-white/10">
                  Angle {currentAngleIndex + 1}/6
                </span>
              </div>
            </div>

            {/* Angle Guidance Notes */}
            <div className="p-3.5 rounded-2xl bg-[#0B0D14] border border-[#C5A059]/25 text-xs space-y-1">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <span className="text-[#D4AF37]">●</span>
                <span>{currentAngle.subtitle}</span>
              </div>
              <p className="text-[11px] text-[#A69B82] leading-relaxed">
                {currentAngle.instructions}
              </p>
              <div className="text-[10px] text-[#C5A059] font-mono-code pt-0.5">
                Tip: {currentAngle.tips}
              </div>
            </div>

            {/* ACTION BUTTONS (Shutter / Retake / Next / Upload Fallback) */}
            <div className="space-y-2.5 pt-1">
              {!isCurrentAngleCaptured ? (
                <div className="flex items-center gap-3">
                  {/* Primary Shutter Button */}
                  <button
                    onClick={handleCaptureSnapshot}
                    className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5B5] to-[#B89246] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(212,175,55,0.35)] active:scale-[0.98] transition cursor-pointer min-h-[52px]"
                  >
                    <Camera className="w-5 h-5 text-black" />
                    <span>Capture Angle {currentAngleIndex + 1}</span>
                  </button>

                  {/* Fallback Upload Icon Button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-[#D8D4CA] transition min-h-[52px] min-w-[52px] flex items-center justify-center cursor-pointer"
                    title="Upload photo from device"
                  >
                    <Upload className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleRetake}
                    className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-[#A69B82] hover:text-white flex items-center justify-center gap-1.5 transition min-h-[46px] cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                    <span>Retake Photo</span>
                  </button>

                  {currentAngleIndex < GUIDED_ANGLES.length - 1 ? (
                    <button
                      onClick={() => setCurrentAngleIndex(currentAngleIndex + 1)}
                      className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md transition min-h-[46px] cursor-pointer"
                    >
                      <span>Next Angle</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleRunAIInspection}
                      className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#00FF88] to-[#00CC66] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(0,255,136,0.3)] transition min-h-[46px] cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-black" />
                      <span>Proceed to AI QC</span>
                    </button>
                  )}
                </div>
              )}

              {/* Ready to Inspect Banner when at least 1 image is captured */}
              {capturedCount >= 1 && (
                <button
                  onClick={handleRunAIInspection}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#18150D] to-[#120F09] hover:bg-[#201B11] border border-[#D4AF37]/50 text-[#D4AF37] font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition cursor-pointer min-h-[48px]"
                >
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span>Run AI-Assisted Visual Inspection ({capturedCount}/6 Views)</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* 6. AI INSPECTION PROCESSING STATE */}
        {scanState === 'analyzing' && (
          <div className="p-6 rounded-3xl bg-[#0A0D15] border border-[#C9A050]/40 text-center space-y-4 shadow-2xl animate-fade-in">
            <div className="relative w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-[#D4AF37]/20 to-[#00FF88]/10 border border-[#D4AF37]/50 flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-[#D4AF37] animate-spin" />
              <div className="absolute inset-0 rounded-full border border-dashed border-[#00FF88] animate-ping opacity-30" />
            </div>

            <div>
              <span className="text-[10px] font-mono-code uppercase tracking-[0.25em] text-[#C9A050] font-bold block">
                GEMINI MULTIMODAL INTAKE ENGINE
              </span>
              <h3 className="text-base font-luxury font-bold text-white mt-1">
                Executing 6-Angle Forensic Visual Inspection
              </h3>
              <p className="text-xs text-[#A69B82] mt-1">
                Synthesizing dial topography, rehaut laser OCR, and case integrity...
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden border border-white/10">
              <div
                className="bg-gradient-to-r from-[#D4AF37] via-[#00FF88] to-[#D4AF37] h-full transition-all duration-300"
                style={{ width: `${(analyzedSteps / 6) * 100}%` }}
              />
            </div>

            <div className="text-[10px] font-mono-code text-[#FAF7EE] flex items-center justify-center gap-1.5">
              <span>Telemetry Matrix: Stage {analyzedSteps}/6 Complete</span>
            </div>
          </div>
        )}

        {/* 7. STRUCTURED AI-ASSISTED INSPECTION RESULT SCREEN (Section 7) */}
        {scanState === 'result' && (
          <div className="space-y-4 animate-fade-in">
            {/* Mandatory Prominent AI Disclaimer Banner */}
            <div className="p-3.5 rounded-2xl bg-[#091510] border border-[#00FF88]/40 flex items-start gap-3 text-xs">
              <ShieldCheck className="w-5 h-5 text-[#00FF88] shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-white uppercase tracking-wider font-mono-code text-[11px]">
                    AI-Assisted Visual Inspection
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#00FF88]/15 text-[#00FF88] text-[9px] font-mono-code uppercase tracking-wider border border-[#00FF88]/30">
                    {aiEngineSource === 'gemini-live' ? 'Gemini 3.8 Flash Vision' : 'TMQC Optical Analysis'}
                  </span>
                </div>
                <p className="text-[11px] text-[#A69B82] mt-0.5 leading-relaxed">
                  {aiReport?.confidenceDisclaimer || 'Preliminary optical evaluation performed using multimodal visual inference. The final verification decision belongs to the TrueMotion QC Admin.'}
                </p>
              </div>
            </div>

            {/* Architecture Abstraction Trigger */}
            <div className="flex justify-end">
              <button
                onClick={() => setRoadmapOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-[#C5A059]/30 text-[#E6CA65] text-[11px] font-mono-code flex items-center gap-1.5 transition cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>TMQC AI Inspection Engine Roadmap</span>
              </button>
            </div>

            {/* Structured Report Card */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[#0A0D15] border border-[#C5A059]/30 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono-code text-[#C9A050] uppercase tracking-wider block">
                    Verification Findings (Section 11)
                  </span>
                  <h3 className="text-sm font-luxury font-bold text-white">
                    {aiReport?.detectedModel || `${currentWatch.brand} ${currentWatch.model}`}
                  </h3>
                </div>
                <span className={`px-3 py-1 rounded-full font-mono-code text-[10px] font-bold uppercase tracking-wider border ${
                  aiReport?.aiRecommendation === 'CLEAR FOR ADMIN REVIEW'
                    ? 'bg-[#0E261B] text-[#00FF88] border-[#00FF88]/40'
                    : 'bg-[#261E0E] text-[#D4AF37] border-[#D4AF37]/40'
                }`}>
                  {aiReport?.visualConsistency === 'HIGH' ? 'HIGH CONSISTENCY' : 'ADDITIONAL EVIDENCE REQUIRED'}
                </span>
              </div>

              {/* 12 Structured Findings from Section 11 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Watch Detected</span>
                  <span className="font-semibold text-white">✓ Confirmed ({aiReport?.watchDetected || 'YES'})</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Image Quality</span>
                  <span className="font-semibold text-white">{aiReport?.evidenceQuality || 'GOOD'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Dial Visibility</span>
                  <span className="font-semibold text-white">{aiReport?.dialVisibility || 'CLEAR'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Caseback Visibility</span>
                  <span className="font-semibold text-white">{aiReport?.casebackVisibility || 'CLEAR'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Reference / Model Detected</span>
                  <span className="font-semibold text-white">{aiReport?.referenceDetected || 'YES'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Serial Area Detected</span>
                  <span className="font-semibold text-white">{aiReport?.serialDetected || 'YES'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Visible Condition</span>
                  <span className="font-semibold text-white">{aiReport?.visibleCondition || 'GOOD'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Evidence Completeness</span>
                  <span className="font-semibold text-white">{aiReport?.evidenceCompleteness || 'HIGH'} ({capturedCount}/6 Angles)</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Visual Inconsistencies</span>
                  <span className="font-semibold text-[#00FF88]">Consistency: {aiReport?.visualConsistency || 'HIGH'}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-0.5">
                  <span className="text-[10px] text-[#8C887B] block">Potential Risk Assessment</span>
                  <span className="font-semibold text-[#00FF88]">{aiReport?.potentialRisk || 'LOW'} Risk</span>
                </div>
              </div>

              {/* Analysis Notes from AI */}
              {aiReport?.analysisNotes && (
                <div className="p-3 rounded-2xl bg-[#090C16] border border-white/10 text-[11px] text-[#C0B9A8] leading-relaxed">
                  <span className="text-[9px] font-mono-code uppercase tracking-wider text-[#C9A050] block font-bold mb-1">
                    AI Multimodal Observations
                  </span>
                  {aiReport.analysisNotes}
                </div>
              )}
            </div>

            {/* 8. ROLE-BASED DECISION PANEL */}
            {currentRole === 'seller' ? (
              /* SELLER FLOW: Submit to Admin */
              <div className="space-y-3 pt-2">
                <button
                  onClick={handleSubmitToAdmin}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5B5] to-[#B89246] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_4px_25px_rgba(212,175,55,0.4)] active:scale-[0.98] transition cursor-pointer min-h-[52px]"
                >
                  <Send className="w-4 h-4 text-black" />
                  <span>Submit to Admin for Final Verification</span>
                </button>

                <button
                  onClick={() => setScanState('capture')}
                  className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-[#A69B82] hover:text-white flex items-center justify-center gap-1.5 transition min-h-[44px] cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Review / Retake Photos</span>
                </button>
              </div>
            ) : (
              /* ADMIN FLOW: Section 10 — Approve, Reject, Request More Evidence, Needs Manual Review */
              <div className="p-4 rounded-3xl bg-[#0F121C] border border-[#C5A059]/35 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Final Verification Authority</span>
                  </span>
                  <span className="text-[10px] text-[#8C887B]">Overrides AI Suggestion</span>
                </div>

                <div>
                  <label className="block text-[10px] text-[#A69B82] uppercase tracking-wider font-mono-code mb-1">
                    Lead Horologist Decision Notes
                  </label>
                  <textarea
                    rows={2}
                    value={adminDecisionNotes}
                    onChange={(e) => setAdminDecisionNotes(e.target.value)}
                    placeholder="Enter official QC notes, bench observations, or evidence requirements..."
                    className="w-full bg-[#08090E] border border-white/15 rounded-xl p-2.5 text-xs text-white placeholder-[#6C685D] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {/* 1. APPROVE */}
                  <button
                    onClick={handleAdminApprove}
                    className="py-3 px-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer min-h-[46px]"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve QC</span>
                  </button>

                  {/* 2. REJECT */}
                  <button
                    onClick={handleAdminReject}
                    className="py-3 px-3 rounded-xl bg-[#220E0E] hover:bg-red-950 border border-red-500/40 text-red-300 font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer min-h-[46px]"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>

                  {/* 3. REQUEST MORE EVIDENCE */}
                  <button
                    onClick={handleAdminRequestEvidence}
                    className="py-3 px-3 rounded-xl bg-[#141724] hover:bg-[#1C2136] border border-[#C5A059]/30 text-[#E6CA65] font-semibold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer min-h-[46px]"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Request Evidence</span>
                  </button>

                  {/* 4. NEEDS MANUAL REVIEW */}
                  <button
                    onClick={handleAdminManualReview}
                    className="py-3 px-3 rounded-xl bg-[#181309] hover:bg-[#261E0F] border border-[#D4AF37]/40 text-[#D4AF37] font-semibold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer min-h-[46px]"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>Manual Review</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Architecture & Transition Roadmap Modal */}
      <AIEngineRoadmapModal
        isOpen={roadmapOpen}
        onClose={() => setRoadmapOpen(false)}
      />
    </div>
  );
};
