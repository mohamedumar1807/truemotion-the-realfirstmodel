import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Scan,
  Maximize2,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Upload,
  Check,
  X,
  FileText,
  AlertCircle,
  HelpCircle,
  Cpu,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AIConsistencyResult, Watch } from '../../types';
import { AIEngineRoadmapModal } from '../common/AIEngineRoadmapModal';

interface StageDefinition {
  number: number;
  title: string;
  category: string;
  instructions: string;
  focusElements: string[];
  defaultConfidence: number;
  mockOcr?: string;
  sampleImg: string;
}

const STAGES: StageDefinition[] = [
  {
    number: 1,
    title: 'Dial & Typography',
    category: 'Stage 1 — Dial',
    instructions: 'Center the dial under 4K macro ring light. Align 12 o’clock marker with top crosshair.',
    focusElements: ['Logo & coronet font serif', 'Hour markers & lume consistency', 'Date window magnification (2.5x)', 'Swiss Made font kerning'],
    defaultConfidence: 98,
    sampleImg: 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
  },
  {
    number: 2,
    title: 'Case Geometry & Finishing',
    category: 'Stage 2 — Case',
    instructions: 'Capture lateral profile and lug chamfers. Check satin grain direction and bevel sharpness.',
    focusElements: ['Lug chamfer angle & mirror bevel', 'Flank satin brush uniformity', 'Lug-to-case junction integrity', 'Scratches/micro-dents detection'],
    defaultConfidence: 96,
    sampleImg: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
  },
  {
    number: 3,
    title: 'Crown & Pushers',
    category: 'Stage 3 — Crown / Pushers',
    instructions: 'Align crown relief logo flat to sensor plane. Inspect thread grooves and gasket seal.',
    focusElements: ['Logo engraving relief & depth', 'Crown position & stem alignment', 'Fluting teeth count & sharpness', 'O-ring gasket seating'],
    defaultConfidence: 99,
    sampleImg: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800&auto=format&fit=crop&q=80',
  },
  {
    number: 4,
    title: 'Bezel Assembly',
    category: 'Stage 4 — Bezel',
    instructions: 'Position rotating/fixed bezel under oblique illumination to inspect font inlays.',
    focusElements: ['Ceramic/platinum PVD deposition', 'Triangle & pearl index centering', 'Knurled edge teeth machining', 'Alignment with minute chapter'],
    defaultConfidence: 97,
    sampleImg: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
  },
  {
    number: 5,
    title: 'Case Back & Hallmarks',
    category: 'Stage 5 — Case Back',
    instructions: 'Capture case back markings, fluted teeth perimeter, or exhibition sapphire display.',
    focusElements: ['Fluted perimeter teeth pattern', 'Hallmark engravings & metal purity', 'Caseback opening tool marks check', 'Movement architecture (if visible)'],
    defaultConfidence: 95,
    sampleImg: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80',
  },
  {
    number: 6,
    title: 'Bracelet & Clasp Mechanics',
    category: 'Stage 6 — Bracelet / Strap',
    instructions: 'Inspect end link tolerance, screw pins, clasp deployant action, and coronet/logo stamp.',
    focusElements: ['Solid end links flush fitment', 'Screw pin head centering', 'Milled clasp safety lock action', 'Clasp codes & micro-adjustment teeth'],
    defaultConfidence: 97,
    sampleImg: 'https://images.unsplash.com/photo-1547996160-71dfabb1a9b1?w=800&auto=format&fit=crop&q=80',
  },
  {
    number: 7,
    title: 'Serial & Reference OCR',
    category: 'Stage 7 — Serial / Reference',
    instructions: 'Macro OCR zoom on laser-etched rehaut at 6 o’clock or between lugs. Extract character sequence.',
    focusElements: ['High-contrast OCR character isolation', 'Font thickness & laser depth test', 'Direct comparison with seller papers', 'Serial database anomaly flag'],
    defaultConfidence: 100,
    mockOcr: '7M9283K1',
    sampleImg: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
  },
];

interface AdminAICameraScannerProps {
  initialWatchId?: string;
  onComplete?: () => void;
}

export const AdminAICameraScanner: React.FC<AdminAICameraScannerProps> = ({ initialWatchId, onComplete }) => {
  const {
    watches,
    approveVerification,
    rejectVerification,
    requestAdditionalEvidence,
    markNeedsManualReview,
  } = useApp();

  // Watch pending verification
  const pendingWatches = watches.filter(
    (w) => w.status === 'Verification Requested' || w.status === 'Under Verification' || w.status === 'Draft' || w.status === 'Additional Evidence Required'
  );

  const [selectedWatchId, setSelectedWatchId] = useState<string>(
    initialWatchId || pendingWatches[0]?.watchId || watches[0]?.watchId
  );

  const selectedWatch = watches.find((w) => w.watchId === selectedWatchId) || watches[0];

  const [currentStageIdx, setCurrentStageIdx] = useState<number>(0);
  const currentStage = STAGES[currentStageIdx];

  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Stage captures & analysis
  const [stageImages, setStageImages] = useState<Record<number, string>>({});
  const [stageAnalysis, setStageAnalysis] = useState<
    Record<
      number,
      {
        analyzed: boolean;
        confidence: number;
        status: 'Passed' | 'Flagged' | 'Needs Review';
        ocrText?: string;
        details: string;
      }
    >
  >({});
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [reviewNotes, setReviewNotes] = useState<string>('');
  const [roadmapOpen, setRoadmapOpen] = useState<boolean>(false);

  // Start webcam if supported and requested
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setCameraActive(true);
        }
      } else {
        setCameraError('Camera API not accessible in this environment. Using high-res macro feed.');
      }
    } catch (err: any) {
      setCameraError('Camera permission not granted or device unavailable. Switched to high-res macro feed.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Perform AI Inspection for current stage
  const runStageAI = (customImage?: string) => {
    setIsScanning(true);
    const imgToUse = customImage || currentStage.sampleImg;

    setTimeout(() => {
      const stageNum = currentStage.number;
      const isOcr = stageNum === 7;
      const ocrVal = isOcr ? selectedWatch.serial : undefined;

      setStageImages((prev) => ({ ...prev, [stageNum]: imgToUse }));
      setStageAnalysis((prev) => ({
        ...prev,
        [stageNum]: {
          analyzed: true,
          confidence: currentStage.defaultConfidence,
          status: 'Passed',
          ocrText: ocrVal,
          details: isOcr
            ? `OCR extracted serial "${ocrVal}". Matched submitted documentation (100% confidence).`
            : `Computer vision model validated ${currentStage.title} geometry, micro-finishing, and symmetry.`,
        },
      }));
      setIsScanning(false);
    }, 1200);
  };

  // Upload an image for the current stage
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        runStageAI(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Compute Overall AI Result
  const completedStagesCount = Object.keys(stageAnalysis).length;
  const allStagesCompleted = completedStagesCount >= 7;

  const overallConsistency: AIConsistencyResult =
    completedStagesCount === 0
      ? 'MANUAL REVIEW REQUIRED'
      : completedStagesCount < 7
      ? 'ADDITIONAL EVIDENCE REQUIRED'
      : 'HIGH CONSISTENCY';

  return (
    <div className="bg-gradient-to-b from-[#0F111A] via-[#090A10] to-[#07080C] border border-[#D4AF37]/35 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(212,175,55,0.12)] overflow-hidden flex flex-col max-w-6xl mx-auto">
      {/* Top Banner with Prototype AI Notice */}
      <div className="bg-gradient-to-r from-[#18140B] via-[#0C0E14] to-[#18140B] px-6 py-4 border-b border-[#D4AF37]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#241C0E] to-[#0A0B10] text-[#E6CA65] border border-[#D4AF37]/45 flex items-center justify-center shadow-sm">
            <Scan className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-luxury text-white flex items-center gap-2 tracking-wide">
              <span>AI Optical Inspection Engine</span>
              <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/40 font-mono-code font-bold">
                STAGE {currentStage.number} / 7
              </span>
            </h3>
            <p className="text-[11px] text-[#A69B82]">
              Guided 7-Stage Optical Capture & Horological Decision Support
            </p>
          </div>
        </div>

        {/* Prototype disclaimer & Roadmap button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRoadmapOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-[#D4AF37]/35 text-[#E8D28A] text-[10px] font-mono-code transition cursor-pointer"
          >
            <Cpu className="w-3 h-3 text-[#D4AF37]" />
            <span>AI ENGINE ARCHITECTURE</span>
          </button>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18150D] border border-[#D4AF37]/35 text-[#E8D28A] text-[10px] font-mono-code">
            <AlertTriangle className="w-3 h-3 text-[#D4AF37] shrink-0" />
            <span>OPTICAL CONSISTENCY SIMULATION</span>
          </div>
        </div>
      </div>

      {/* Target Watch Selector Bar */}
      <div className="bg-[#090A10] px-6 py-3 border-b border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[#8C887B] uppercase text-[10px] tracking-wider font-mono-code">Target Timepiece:</span>
          <select
            value={selectedWatchId}
            onChange={(e) => {
              setSelectedWatchId(e.target.value);
              setStageAnalysis({});
              setStageImages({});
              setCurrentStageIdx(0);
            }}
            className="bg-[#11131E] text-[#E8D28A] border border-[#C5A059]/35 rounded-xl px-3 py-1.5 font-mono-code text-xs focus:outline-none focus:border-[#D4AF37] cursor-pointer"
          >
            {watches.map((w) => (
              <option key={w.watchId} value={w.watchId} className="bg-[#0D0F17] text-white">
                {w.tmqcWatchId} — {w.brand} {w.model} ({w.status})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 text-[#8C887B] text-xs">
          <span>
            Serial: <strong className="font-mono-code text-white">{selectedWatch.serial}</strong>
          </span>
          <span className="text-[#C5A059]/40">•</span>
          <span>
            Type: <strong className="text-gold-gradient font-bold">{selectedWatch.watchType}</strong>
          </span>
          <span className="text-[#C5A059]/40">•</span>
          <span>
            Status: <strong className="text-white font-mono-code">{selectedWatch.status}</strong>
          </span>
        </div>
      </div>

      {/* Main Inspection Grid */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: 7 Stage Navigation Stepper (col-span-4) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#8C887B] uppercase tracking-widest font-mono-code">
            <span>Inspection Stages</span>
            <span className="text-gold-gradient font-bold">{completedStagesCount}/7 Captured</span>
          </div>

          <div className="space-y-2">
            {STAGES.map((stg, idx) => {
              const res = stageAnalysis[stg.number];
              const isCurrent = idx === currentStageIdx;

              return (
                <button
                  key={stg.number}
                  onClick={() => setCurrentStageIdx(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#1E190D] to-[#12141F] border-[#D4AF37] text-white shadow-md'
                      : res
                      ? 'bg-royal-card border-[#C5A059]/25 text-[#D8D4CA] hover:border-[#D4AF37]/50'
                      : 'bg-[#090A10]/60 border-[#C5A059]/10 text-[#77746D] hover:border-[#C5A059]/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono-code font-bold ${
                        res
                          ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89246] text-black'
                          : isCurrent
                          ? 'bg-white text-black'
                          : 'bg-[#181A26] text-[#8C887B]'
                      }`}
                    >
                      {res ? <Check className="w-3.5 h-3.5" /> : stg.number}
                    </div>
                    <div>
                      <div className="text-xs font-serif font-medium">{stg.title}</div>
                      <div className="text-[10px] text-[#8C887B] uppercase tracking-wider">{stg.category}</div>
                    </div>
                  </div>

                  {res && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#18150D] text-[#D4AF37] border border-[#D4AF37]/40 font-mono-code font-bold">
                      {res.confidence}% Match
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Trigger: Auto-Capture All Stages for Instant Demo */}
          <div className="pt-2">
            <button
              onClick={() => {
                const simulatedAnalysis: typeof stageAnalysis = {};
                const simulatedImages: typeof stageImages = {};
                STAGES.forEach((stg) => {
                  simulatedImages[stg.number] = stg.sampleImg;
                  simulatedAnalysis[stg.number] = {
                    analyzed: true,
                    confidence: stg.defaultConfidence,
                    status: 'Passed',
                    ocrText: stg.number === 7 ? selectedWatch.serial : undefined,
                    details:
                      stg.number === 7
                        ? `OCR serial extraction: ${selectedWatch.serial} verified against warranty records.`
                        : `Micro-spectral consistency verified across ${stg.focusElements.slice(0, 2).join(' and ')}.`,
                  };
                });
                setStageImages(simulatedImages);
                setStageAnalysis(simulatedAnalysis);
              }}
              className="w-full py-2 px-3 rounded-lg bg-[#141414] hover:bg-[#1c1c1c] text-[#d6b876] text-xs font-medium flex items-center justify-center gap-1.5 transition border border-[#2a2a2a]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Simulate All 7 Inspection Stages</span>
            </button>
          </div>
        </div>

        {/* Center & Right: Stage Viewport & Live Scanner (col-span-8) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Active Stage Header & Focus Points */}
          <div className="bg-[#0a0a0a] p-4 rounded-xl border border-[#222222] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] text-[#C5A059] font-mono-code uppercase tracking-widest">
                {currentStage.category}
              </div>
              <h4 className="text-base font-serif italic text-[#ffffff]">
                {currentStage.title}
              </h4>
              <p className="text-xs text-[#777777] mt-0.5">{currentStage.instructions}</p>
            </div>

            <div className="flex items-center gap-2">
              {currentStageIdx > 0 && (
                <button
                  onClick={() => setCurrentStageIdx(currentStageIdx - 1)}
                  className="p-2 rounded-lg bg-[#141414] text-[#888888] hover:text-white border border-[#222222] transition"
                  title="Previous Stage"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              {currentStageIdx < STAGES.length - 1 && (
                <button
                  onClick={() => setCurrentStageIdx(currentStageIdx + 1)}
                  className="p-2 rounded-lg bg-[#141414] text-[#888888] hover:text-white border border-[#222222] transition"
                  title="Next Stage"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Camera / Image Viewport Container with Sophisticated Dark reticle */}
          <div className="relative rounded-2xl bg-[#080808] border border-[#222222] overflow-hidden aspect-video flex items-center justify-center group shadow-2xl sophisticated-dot-pattern">
            {/* Live Camera Feed or Static High-Res Capture */}
            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={stageImages[currentStage.number] || currentStage.sampleImg}
                alt={currentStage.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            )}

            {/* Simulated 4K Macro HUD label from theme */}
            <div className="absolute top-3 left-3 p-1.5 bg-black/80 backdrop-blur-sm border border-[#222222] rounded text-[9px] uppercase font-mono text-[#888888]">
              Camera: 4K Macro-01 • Stage {currentStage.number}/7
            </div>

            {/* Radar Scanning Line Effect when analyzing */}
            {isScanning && (
              <div className="absolute inset-0 bg-[#C5A059]/10 pointer-events-none flex flex-col items-center justify-center">
                <div className="w-full h-[1px] bg-[#C5A059] shadow-lg shadow-[#C5A059] animate-pulse absolute top-1/2 -translate-y-1/2" />
                <div className="px-4 py-2 rounded-full bg-black/90 border border-[#C5A059]/40 text-[#C5A059] text-xs font-mono-code flex items-center gap-2 shadow-2xl">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#C5A059]" />
                  <span>Processing Optical Consistency Engine...</span>
                </div>
              </div>
            )}

            {/* Precision Viewfinder Reticle & Crosshairs */}
            <div className="absolute inset-4 pointer-events-none border border-[#C5A059]/20 rounded-xl flex flex-col justify-between p-2">
              <div className="flex justify-between items-start text-[9px] font-mono-code text-[#C5A059]/70">
                <span>[OPTICAL-SENSOR-4K]</span>
                <span>APERTURE: F/2.8 • ISO 80</span>
              </div>
              <div className="flex justify-between items-end text-[9px] font-mono-code text-[#C5A059]/70">
                <span>CALIBRATED: NIST-TRACEABLE</span>
                <span>MICRON-TOLERANCE</span>
              </div>
            </div>

            {/* Center Focus Reticle with crosshairs from design theme */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-40 h-40 border-[0.5px] border-[#C5A059]/40 rounded-full flex items-center justify-center relative">
                <div className="absolute w-full h-[1px] bg-[#C5A059]/20 top-1/2"></div>
                <div className="absolute h-full w-[1px] bg-[#C5A059]/20 left-1/2"></div>
                <div className="w-3 h-3 border border-[#C5A059] rounded-full flex items-center justify-center">
                  <div className="w-1 h-1 bg-[#C5A059] rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Viewport Action Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 pointer-events-auto">
              <div className="flex items-center gap-2">
                {!cameraActive ? (
                  <button
                    onClick={startCamera}
                    className="px-3 py-1.5 rounded-lg bg-[#0f0f0f]/90 hover:bg-[#1a1a1a] text-[#cccccc] border border-[#2e2e2e] text-xs flex items-center gap-1.5 backdrop-blur transition"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Open Live Webcam</span>
                  </button>
                ) : (
                  <button
                    onClick={stopCamera}
                    className="px-3 py-1.5 rounded-lg bg-[#2a1010]/90 hover:bg-[#3a1515] text-[#f87171] border border-[#5a2020] text-xs flex items-center gap-1.5 backdrop-blur transition"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Stop Camera</span>
                  </button>
                )}

                <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-[#0f0f0f]/90 hover:bg-[#1a1a1a] text-[#cccccc] border border-[#2e2e2e] text-xs flex items-center gap-1.5 backdrop-blur transition">
                  <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Upload Photo</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              <button
                onClick={() => runStageAI()}
                disabled={isScanning}
                className="px-4 py-2 rounded-lg bg-[#C5A059] hover:bg-[#b8934b] text-black text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#C5A059]/20 transition disabled:opacity-50 uppercase tracking-wider"
              >
                <Scan className="w-4 h-4" />
                <span>Capture & Analyze Stage</span>
              </button>
            </div>
          </div>

          {/* Current Stage Elements Checked */}
          <div className="bg-[#0a0a0a] p-4 rounded-xl border border-[#222222] space-y-3">
            <h5 className="text-xs font-semibold text-[#aaaaaa] uppercase tracking-widest">
              Verification Checklist for {currentStage.title}
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {currentStage.focusElements.map((elem, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-lg bg-[#111111] border border-[#222222] flex items-center gap-2 text-[#cccccc]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                  <span className="text-[11px]">{elem}</span>
                </div>
              ))}
            </div>

            {/* OCR Extracted display for Stage 7 */}
            {currentStage.number === 7 && (
              <div className="p-3 rounded-lg bg-[#111111] border border-[#C5A059]/40 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[#777777] block text-[9px] uppercase tracking-widest">Rehaut / Case OCR Result</span>
                  <span className="font-mono-code font-bold text-[#C5A059] text-sm">
                    {stageAnalysis[7]?.ocrText || selectedWatch.serial}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-[#777777] block uppercase tracking-widest">Submitted Serial</span>
                  <span className="font-mono-code text-[#ffffff]">{selectedWatch.serial}</span>
                </div>
                <span className="px-2 py-1 rounded bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40 font-mono-code text-xs font-bold">
                  100% MATCH
                </span>
              </div>
            )}
          </div>

          {/* Section 10: AI Result & Admin Final Decision */}
          <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#C5A059]/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#222222]">
              <div>
                <span className="text-[9px] uppercase tracking-widest text-[#777777] font-mono-code block">
                  AI Consistency Check Outcome
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider font-mono-code ${
                      overallConsistency === 'HIGH CONSISTENCY'
                        ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40'
                        : overallConsistency === 'ADDITIONAL EVIDENCE REQUIRED'
                        ? 'bg-[#333333] text-[#d6b876] border border-[#555555]'
                        : 'bg-[#2a1010] text-[#f87171] border border-[#5a2020]'
                    }`}
                  >
                    {overallConsistency}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[9px] text-[#555555] uppercase tracking-wider block">Authority Protocol</span>
                <span className="text-xs text-[#aaaaaa] font-medium">
                  Horologist Makes Final Determination
                </span>
              </div>
            </div>

            <p className="text-xs text-[#888888] leading-relaxed italic bg-black/50 p-3 rounded border border-[#222222]">
              {overallConsistency === 'HIGH CONSISTENCY'
                ? '“Visual characteristics appear consistent with reference archives across all captured optical points. Coronet relief, rehaut engraving depth, and case bevel tolerances within ±0.02mm.”'
                : '“Additional inspection evidence or manual horologist scrutiny is required before completing review.”'}
            </p>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#777777] mb-1">
                Admin Reviewer Observations & Decision Memo:
              </label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Enter formal horologist observations (e.g., dial printing crisp, movement escapement verified, rehaut laser serial match confirmed)..."
                rows={2}
                className="w-full bg-[#111111] border border-[#222222] rounded-xl p-3 text-xs text-[#e0e0e0] placeholder-[#555555] focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            {/* Admin Final Actions */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => {
                  markNeedsManualReview(
                    selectedWatch.watchId,
                    reviewNotes || 'Physical bench inspection and disassembly required at Central Horological Atelier.'
                  );
                  if (onComplete) onComplete();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#181308] hover:bg-[#281F0E] text-[#E8D28A] border border-[#D4AF37]/40 text-xs font-semibold uppercase tracking-wider transition cursor-pointer min-h-[44px]"
              >
                Needs Manual Review
              </button>

              <button
                onClick={() => {
                  requestAdditionalEvidence(
                    selectedWatch.watchId,
                    reviewNotes || 'Inspector requested additional high-magnification caseback photography.'
                  );
                  if (onComplete) onComplete();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#141414] hover:bg-[#1e1e1e] text-[#cccccc] hover:text-white border border-[#2e2e2e] text-xs font-medium transition cursor-pointer min-h-[44px]"
              >
                Request Additional Evidence
              </button>

              <button
                onClick={() => {
                  rejectVerification(
                    selectedWatch.watchId,
                    reviewNotes || 'Visual inconsistency on dial serifs and ref marking.'
                  );
                  if (onComplete) onComplete();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#1f0a0a] hover:bg-[#2e0f0f] text-[#f87171] border border-[#4a1818] text-xs font-medium transition cursor-pointer min-h-[44px]"
              >
                Reject Verification
              </button>

              <button
                onClick={() => {
                  approveVerification(
                    selectedWatch.watchId,
                    reviewNotes || 'Passed all 7 inspection stages with high optical consistency.',
                    overallConsistency
                  );
                  if (onComplete) onComplete();
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B89246] hover:brightness-110 text-black text-xs font-bold transition shadow-lg shadow-[#D4AF37]/20 flex items-center gap-2 uppercase tracking-wider cursor-pointer min-h-[44px]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Approve Verification & Mint Passport</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <AIEngineRoadmapModal
        isOpen={roadmapOpen}
        onClose={() => setRoadmapOpen(false)}
      />
    </div>
  );
};
