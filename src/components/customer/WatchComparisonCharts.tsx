import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ReferenceLine,
  Cell,
} from 'recharts';
import {
  Activity,
  BatteryCharging,
  Droplets,
  Gauge,
  Award,
  ShieldCheck,
  Zap,
  Sliders,
  Sparkles,
  Maximize2,
  CheckCircle2,
  Info,
  Layers,
  ArrowRightLeft,
  Crown,
  Compass,
  Scale,
} from 'lucide-react';
import { Watch, ProofRecord, VerificationRecord } from '../../types';
import { extractWatchTelemetry, buildHorologicalRadarData } from '../../utils/watchTelemetry';

interface WatchComparisonChartsProps {
  watch1: Watch;
  watch2: Watch;
  proof1?: ProofRecord;
  proof2?: ProofRecord;
  verif1?: VerificationRecord;
  verif2?: VerificationRecord;
  isHeritage?: boolean;
  onSwapWatches?: () => void;
  availableWatches?: Watch[];
  onSelectWatch1?: (id: string) => void;
  onSelectWatch2?: (id: string) => void;
}

type ChartCategory = 'all' | 'accuracy' | 'power_depth' | 'radar' | 'dimensions';

export const WatchComparisonCharts: React.FC<WatchComparisonChartsProps> = ({
  watch1,
  watch2,
  proof1,
  proof2,
  verif1,
  verif2,
  isHeritage = false,
  onSwapWatches,
  availableWatches,
  onSelectWatch1,
  onSelectWatch2,
}) => {
  const [activeCategory, setActiveCategory] = useState<ChartCategory>('all');
  const [unitMode, setUnitMode] = useState<'standard' | 'metric'>('standard');

  // Compute telemetry metrics for both watches
  const tel1 = useMemo(() => extractWatchTelemetry(watch1, proof1, verif1), [watch1, proof1, verif1]);
  const tel2 = useMemo(() => extractWatchTelemetry(watch2, proof2, verif2), [watch2, proof2, verif2]);

  // Color variables following luxury horological design standards
  const goldColor = isHeritage ? '#C9A050' : '#D4AF37';
  const goldGradientFill = isHeritage ? '#E2C479' : '#F5D061';
  const blueColor = '#38BDF8'; // High-contrast platinum cyan for Watch 2
  const blueGradientFill = '#93C5FD';
  const darkBg = isHeritage ? '#05110B' : '#07080B';
  const cardBg = isHeritage ? '#091D13' : '#0D0F18';
  const gridStroke = 'rgba(212, 175, 55, 0.12)';

  const name1 = `${watch1.brand} ${watch1.model}`;
  const name2 = `${watch2.brand} ${watch2.model}`;

  // =========================================================================
  // 1. PRIMARY SPECIFICATIONS DATA: Movement Accuracy, Power Reserve, Water Resistance
  // =========================================================================
  const primarySpecsData = useMemo(() => {
    return [
      {
        spec: 'Power Reserve',
        unit: 'Hours',
        category: 'Autonomy',
        [name1]: tel1.powerReserveHours,
        [name2]: tel2.powerReserveHours,
        benchmark: 'Weekend Reserve (70h)',
        description: 'Hours of continuous autonomous operation when fully wound',
      },
      {
        spec: 'Water Resistance',
        unit: 'Meters',
        category: 'Pressure',
        [name1]: tel1.waterResistanceMeters,
        [name2]: tel2.waterResistanceMeters,
        benchmark: 'ISO 6425 Diving (200m)',
        description: 'Static hydro-pressure test depth rating',
      },
      {
        spec: 'Rate Precision Score',
        unit: 'Score (100 Max)',
        category: 'Precision',
        [name1]: tel1.accuracyScore,
        [name2]: tel2.accuracyScore,
        benchmark: 'Chronometer Grade (95+)',
        description: 'Calculated timing stability relative to zero daily deviation',
      },
    ];
  }, [tel1, tel2, name1, name2]);

  // =========================================================================
  // 2. MOVEMENT ACCURACY & TIMEGRAPHER BENCH DATA
  // =========================================================================
  const accuracyData = useMemo(() => {
    return [
      {
        metric: 'Daily Deviation',
        unit: 'sec / day',
        [name1]: tel1.rateDeviationSecDay,
        [name2]: tel2.rateDeviationSecDay,
        toleranceMin: -4,
        toleranceMax: 6,
        optimalTarget: 0,
        note: 'COSC Chronometer Window: -4 to +6 s/d',
      },
      {
        metric: 'Balance Amplitude',
        unit: 'Degrees (°)',
        [name1]: tel1.amplitudeDeg,
        [name2]: tel2.amplitudeDeg,
        optimalTarget: 290,
        note: 'Healthy escapement swing: 270° - 315°',
      },
      {
        metric: 'Beat Error',
        unit: 'Milliseconds (ms)',
        [name1]: +(tel1.beatErrorMs * 100).toFixed(0), // scaled for display
        [name2]: +(tel2.beatErrorMs * 100).toFixed(0),
        raw1: tel1.beatErrorMs,
        raw2: tel2.beatErrorMs,
        optimalTarget: 10,
        note: 'Oscillator impulse symmetry (< 0.6 ms is master level)',
      },
    ];
  }, [tel1, tel2, name1, name2]);

  // =========================================================================
  // 3. HOROLOGICAL RADAR DATA (6 Normalized Performance Vectors)
  // =========================================================================
  const radarData = useMemo(() => {
    return buildHorologicalRadarData(tel1, tel2, name1, name2).radarData;
  }, [tel1, tel2, name1, name2]);

  // =========================================================================
  // 4. DIMENSIONAL & MASS COMPARISON
  // =========================================================================
  const dimensionsData = useMemo(() => {
    return [
      {
        dimension: 'Case Diameter',
        unit: 'mm',
        [name1]: tel1.caseDiameterMm,
        [name2]: tel2.caseDiameterMm,
      },
      {
        dimension: 'Case Thickness',
        unit: 'mm',
        [name1]: tel1.caseThicknessMm,
        [name2]: tel2.caseThicknessMm,
      },
      {
        dimension: 'Gross Weight',
        unit: 'grams',
        [name1]: tel1.weightGrams,
        [name2]: tel2.weightGrams,
      },
    ];
  }, [tel1, tel2, name1, name2]);

  // Custom Recharts Tooltip with Dark Luxury Aesthetic
  const CustomLuxuryTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    return (
      <div className="bg-[#070912]/95 border border-[#D4AF37]/50 rounded-xl p-3.5 shadow-2xl backdrop-blur-xl min-w-[220px] text-xs font-sans text-white">
        <div className="font-serif font-bold text-sm text-[#FAF7EE] border-b border-[#D4AF37]/20 pb-1.5 mb-2 flex items-center justify-between">
          <span>{label}</span>
          <span className="text-[9px] font-mono-code uppercase px-1.5 py-0.5 rounded bg-black/60 border border-[#D4AF37]/30 text-[#D4AF37]">
            TMQC Telemetry
          </span>
        </div>

        <div className="space-y-2">
          {payload.map((entry: any, index: number) => {
            const isWatch1 = index === 0;
            const color = isWatch1 ? goldColor : blueColor;
            return (
              <div key={`item-${index}`} className="flex items-center justify-between gap-3 font-mono-code text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span className="truncate text-[#C8C4B7]">{entry.name}:</span>
                </div>
                <span className="font-bold text-white shrink-0">
                  {entry.value !== undefined ? entry.value : 'N/A'}{' '}
                  {entry.unit ? entry.unit : ''}
                </span>
              </div>
            );
          })}
        </div>

        {/* Delta / Advantage Calculation */}
        {payload.length >= 2 && typeof payload[0].value === 'number' && typeof payload[1].value === 'number' && (
          <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] text-[#A69B82] font-mono-code flex items-center justify-between">
            <span>Variance Delta:</span>
            <span
              className={`font-bold ${
                payload[0].value >= payload[1].value ? 'text-[#D4AF37]' : 'text-sky-400'
              }`}
            >
              {Math.abs(payload[0].value - payload[1].value).toFixed(1)} unit diff
            </span>
          </div>
        )}
      </div>
    );
  };

  // Custom Radar Tooltip
  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const dataPoint = payload[0]?.payload;
    if (!dataPoint) return null;

    return (
      <div className="bg-[#070912]/95 border border-[#D4AF37]/50 rounded-xl p-3 shadow-2xl backdrop-blur-xl min-w-[200px] text-xs font-sans text-white">
        <div className="font-serif font-bold text-xs text-[#FAF7EE] border-b border-[#D4AF37]/20 pb-1 mb-2">
          {dataPoint.dimension} (Score / 100)
        </div>
        <div className="space-y-1.5 font-mono-code text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-[#D4AF37] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37]" /> {watch1.brand}:
            </span>
            <span className="font-bold text-white">{dataPoint.watch1Value} / 100</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sky-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> {watch2.brand}:
            </span>
            <span className="font-bold text-white">{dataPoint.watch2Value} / 100</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      {/* =========================================================================
          TOP STATS SUMMARY CARDS: Accuracy, Power Reserve, Water Resistance
      ========================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* CARD 1: Movement Accuracy */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
            isHeritage
              ? 'bg-[#091D13] border-[#C9A050]/30 shadow-[0_8px_30px_rgba(9,29,19,0.5)]'
              : 'bg-[#0B0D16] border-[#D4AF37]/25 shadow-[0_8px_30px_rgba(7,9,18,0.5)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                <Gauge className="w-4 h-4" />
              </div>
              <span className="text-[11px] uppercase tracking-wider font-mono-code text-[#A69B82] font-semibold">
                Daily Rate Accuracy
              </span>
            </div>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-600/40 text-emerald-400 font-mono-code font-bold">
              Timegrapher
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 font-mono-code">
            <div>
              <span className="text-[9px] text-[#8C877B] block truncate">{watch1.brand}</span>
              <span className="text-base font-bold text-[#D4AF37]">
                {tel1.rateDeviationSecDay > 0 ? `+${tel1.rateDeviationSecDay}` : tel1.rateDeviationSecDay} s/d
              </span>
              <span className="text-[9px] text-emerald-400/90 block">
                {tel1.coscCompliant ? 'COSC Grade ✓' : 'Standard'}
              </span>
            </div>
            <div className="border-l border-white/10 pl-2">
              <span className="text-[9px] text-[#8C877B] block truncate">{watch2.brand}</span>
              <span className="text-base font-bold text-sky-400">
                {tel2.rateDeviationSecDay > 0 ? `+${tel2.rateDeviationSecDay}` : tel2.rateDeviationSecDay} s/d
              </span>
              <span className="text-[9px] text-emerald-400/90 block">
                {tel2.coscCompliant ? 'COSC Grade ✓' : 'Standard'}
              </span>
            </div>
          </div>
        </div>

        {/* CARD 2: Power Reserve */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
            isHeritage
              ? 'bg-[#091D13] border-[#C9A050]/30 shadow-[0_8px_30px_rgba(9,29,19,0.5)]'
              : 'bg-[#0B0D16] border-[#D4AF37]/25 shadow-[0_8px_30px_rgba(7,9,18,0.5)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                <BatteryCharging className="w-4 h-4" />
              </div>
              <span className="text-[11px] uppercase tracking-wider font-mono-code text-[#A69B82] font-semibold">
                Power Reserve
              </span>
            </div>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] font-mono-code font-bold">
              Autonomy
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 font-mono-code">
            <div>
              <span className="text-[9px] text-[#8C877B] block truncate">{watch1.brand}</span>
              <span className="text-base font-bold text-[#D4AF37]">
                {tel1.powerReserveHours} Hours
              </span>
              <span className="text-[9px] text-[#9A9486] block">
                {tel1.powerReserveHours >= 70 ? 'Weekend-Proof' : 'Daily Reserve'}
              </span>
            </div>
            <div className="border-l border-white/10 pl-2">
              <span className="text-[9px] text-[#8C877B] block truncate">{watch2.brand}</span>
              <span className="text-base font-bold text-sky-400">
                {tel2.powerReserveHours} Hours
              </span>
              <span className="text-[9px] text-[#9A9486] block">
                {tel2.powerReserveHours >= 70 ? 'Weekend-Proof' : 'Daily Reserve'}
              </span>
            </div>
          </div>
        </div>

        {/* CARD 3: Water Resistance */}
        <div
          className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
            isHeritage
              ? 'bg-[#091D13] border-[#C9A050]/30 shadow-[0_8px_30px_rgba(9,29,19,0.5)]'
              : 'bg-[#0B0D16] border-[#D4AF37]/25 shadow-[0_8px_30px_rgba(7,9,18,0.5)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-400">
                <Droplets className="w-4 h-4" />
              </div>
              <span className="text-[11px] uppercase tracking-wider font-mono-code text-[#A69B82] font-semibold">
                Water Resistance
              </span>
            </div>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-sky-950/80 border border-sky-600/40 text-sky-300 font-mono-code font-bold">
              Pressure Depth
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 font-mono-code">
            <div>
              <span className="text-[9px] text-[#8C877B] block truncate">{watch1.brand}</span>
              <span className="text-base font-bold text-[#D4AF37]">
                {tel1.waterResistanceMeters}m ({tel1.waterResistanceAtm} ATM)
              </span>
              <span className="text-[9px] text-[#9A9486] block">
                {tel1.isoDiverCertified ? 'Scuba Certified' : 'Aquatic Safe'}
              </span>
            </div>
            <div className="border-l border-white/10 pl-2">
              <span className="text-[9px] text-[#8C877B] block truncate">{watch2.brand}</span>
              <span className="text-base font-bold text-sky-400">
                {tel2.waterResistanceMeters}m ({tel2.waterResistanceAtm} ATM)
              </span>
              <span className="text-[9px] text-[#9A9486] block">
                {tel2.isoDiverCertified ? 'Scuba Certified' : 'Aquatic Safe'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          CONTROLS BAR: CATEGORY FILTER TABS & HOROLOGICAL LEGEND
      ========================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-[#D4AF37]/20">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: 'all', label: 'All Telemetry Plots' },
            { id: 'radar', label: 'Horological Radar' },
            { id: 'accuracy', label: 'Rate & Timegrapher' },
            { id: 'power_depth', label: 'Power & Depth' },
            { id: 'dimensions', label: 'Dimensions & Mass' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id as ChartCategory)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-code transition cursor-pointer ${
                activeCategory === tab.id
                  ? isHeritage
                    ? 'bg-[#C9A050] text-[#071912] font-bold shadow-md'
                    : 'bg-[#D4AF37] text-black font-bold shadow-md'
                  : 'text-[#8A8D9A] hover:text-white bg-white/5 border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-mono-code">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#D4AF37] shadow-sm shadow-[#D4AF37]/50" />
            <span className="text-[#FAF7EE] font-semibold">{watch1.brand} {watch1.model}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-sky-400 shadow-sm shadow-sky-400/50" />
            <span className="text-[#FAF7EE] font-semibold">{watch2.brand} {watch2.model}</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          CHART SECTION 1: PRIMARY TECHNICAL SPECIFICATIONS BAR PLOT
          (Power Reserve Hours, Water Resistance Meters, Rate Stability Score)
      ========================================================================== */}
      {(activeCategory === 'all' || activeCategory === 'power_depth') && (
        <div
          className={`p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
            isHeritage ? 'bg-[#06160E] border-[#C9A050]/25' : 'bg-[#090B12] border-[#D4AF37]/20'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest font-mono-code text-[#D4AF37] font-bold flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" />
                  RECHARTS TELEMETRY COMPARATOR
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-white/10 text-white font-mono-code">
                  Side-by-Side Values
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-luxury text-white mt-1">
                Power Reserve (Hours) & Water Resistance (Meters)
              </h3>
            </div>
            <div className="text-xs text-[#8C877B] font-mono-code">
              Scale: Direct engineering units (Hours / Meters / Score)
            </div>
          </div>

          <div className="h-72 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={primarySpecsData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                barGap={8}
                barCategoryGap="25%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="spec"
                  stroke="#8C877B"
                  fontSize={12}
                  tickLine={false}
                  dy={8}
                  fontFamily="Space Mono, monospace"
                />
                <YAxis
                  stroke="#8C877B"
                  fontSize={11}
                  tickLine={false}
                  dx={-6}
                  fontFamily="Space Mono, monospace"
                />
                <Tooltip content={<CustomLuxuryTooltip />} />
                <Legend
                  wrapperStyle={{ paddingTop: '16px', fontFamily: 'Space Mono, monospace', fontSize: '11px' }}
                />
                <Bar
                  dataKey={name1}
                  fill={goldColor}
                  radius={[6, 6, 0, 0]}
                  name={`${watch1.brand} ${watch1.model}`}
                />
                <Bar
                  dataKey={name2}
                  fill={blueColor}
                  radius={[6, 6, 0, 0]}
                  name={`${watch2.brand} ${watch2.model}`}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Contextual Technical Notes */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-white/5 text-xs font-mono-code">
            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-start gap-2 text-[#A69B82]">
              <Info className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white font-semibold">Power Reserve Analysis: </strong>
                {tel1.powerReserveHours > tel2.powerReserveHours
                  ? `${watch1.brand} delivers +${tel1.powerReserveHours - tel2.powerReserveHours} hrs longer reserve autonomy.`
                  : tel2.powerReserveHours > tel1.powerReserveHours
                  ? `${watch2.brand} delivers +${tel2.powerReserveHours - tel1.powerReserveHours} hrs longer reserve autonomy.`
                  : 'Both timepieces deliver identical autonomous power reserve duration.'}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-start gap-2 text-[#A69B82]">
              <Droplets className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white font-semibold">Hydro-Pressure Rating: </strong>
                {tel1.waterResistanceMeters > tel2.waterResistanceMeters
                  ? `${watch1.brand} is rated for +${tel1.waterResistanceMeters - tel2.waterResistanceMeters}m deeper aquatic exploration.`
                  : tel2.waterResistanceMeters > tel1.waterResistanceMeters
                  ? `${watch2.brand} is rated for +${tel2.waterResistanceMeters - tel1.waterResistanceMeters}m deeper aquatic exploration.`
                  : `Both timepieces share identical ${tel1.waterResistanceMeters}m depth ratings.`}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CHART SECTION 2: MOVEMENT ACCURACY & TIMEGRAPHER BENCH (Seconds/Day, Amplitude, Beat Error)
      ========================================================================== */}
      {(activeCategory === 'all' || activeCategory === 'accuracy') && (
        <div
          className={`p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
            isHeritage ? 'bg-[#06160E] border-[#C9A050]/25' : 'bg-[#090B12] border-[#D4AF37]/20'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest font-mono-code text-[#D4AF37] font-bold flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5" />
                  TIMEGRAPHER ACOUSTIC OSCILLATION
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-600/40 text-emerald-400 font-mono-code font-bold">
                  Swiss Standards
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-luxury text-white mt-1">
                Movement Rate Deviation & Escapement Amplitude
              </h3>
            </div>
            <div className="text-xs text-[#8C877B] font-mono-code flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>COSC Tolerances: -4 to +6 s/d</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Bar comparison of Rate Deviation and Amplitude */}
            <div className="lg:col-span-2 h-72 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={accuracyData}
                  margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                  barGap={8}
                  barCategoryGap="28%"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="metric"
                    stroke="#8C877B"
                    fontSize={11}
                    tickLine={false}
                    dy={8}
                    fontFamily="Space Mono, monospace"
                  />
                  <YAxis
                    stroke="#8C877B"
                    fontSize={11}
                    tickLine={false}
                    dx={-6}
                    fontFamily="Space Mono, monospace"
                  />
                  <Tooltip content={<CustomLuxuryTooltip />} />
                  <Legend
                    wrapperStyle={{ paddingTop: '16px', fontFamily: 'Space Mono, monospace', fontSize: '11px' }}
                  />
                  <Bar
                    dataKey={name1}
                    fill={goldColor}
                    radius={[6, 6, 0, 0]}
                    name={`${watch1.brand} ${watch1.model}`}
                  />
                  <Bar
                    dataKey={name2}
                    fill={blueColor}
                    radius={[6, 6, 0, 0]}
                    name={`${watch2.brand} ${watch2.model}`}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Right Col: Caliber & Certification Cards */}
            <div className="flex flex-col justify-between gap-3 p-4 rounded-xl bg-black/40 border border-white/5">
              <div className="space-y-3 font-mono-code text-xs">
                <div className="text-[10px] uppercase tracking-wider text-[#A69B82] font-bold border-b border-white/10 pb-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Chronometric Certification
                </div>

                <div className="p-3 rounded-lg bg-white/[0.03] border border-[#D4AF37]/30">
                  <div className="flex items-center justify-between text-[#D4AF37] font-bold text-xs mb-1">
                    <span>{watch1.brand} {watch1.model}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#D4AF37]/15">
                      {tel1.movementType}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#E5E5E7] mb-1">{tel1.caliberDescription}</div>
                  <div className="text-[10px] text-[#A69B82] flex items-center justify-between">
                    <span>Rate: {tel1.rateDeviationSecDay > 0 ? `+${tel1.rateDeviationSecDay}` : tel1.rateDeviationSecDay} s/d</span>
                    <span>Amplitude: {tel1.amplitudeDeg}°</span>
                    <span>Beat Err: {tel1.beatErrorMs}ms</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-white/[0.03] border border-sky-400/30">
                  <div className="flex items-center justify-between text-sky-400 font-bold text-xs mb-1">
                    <span>{watch2.brand} {watch2.model}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-400/15">
                      {tel2.movementType}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#E5E5E7] mb-1">{tel2.caliberDescription}</div>
                  <div className="text-[10px] text-[#A69B82] flex items-center justify-between">
                    <span>Rate: {tel2.rateDeviationSecDay > 0 ? `+${tel2.rateDeviationSecDay}` : tel2.rateDeviationSecDay} s/d</span>
                    <span>Amplitude: {tel2.amplitudeDeg}°</span>
                    <span>Beat Err: {tel2.beatErrorMs}ms</span>
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-[10px] text-emerald-300 font-mono-code flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Both movements inspected on IoT Timegrapher at Geneva & Zurich QC stations.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CHART SECTION 3: MULTI-AXIS HOROLOGICAL RADAR SPIDER CHART
          (Precision, Autonomy, Depth, Slimness, Cadence, Forensics)
      ========================================================================== */}
      {(activeCategory === 'all' || activeCategory === 'radar') && (
        <div
          className={`p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
            isHeritage ? 'bg-[#06160E] border-[#C9A050]/25' : 'bg-[#090B12] border-[#D4AF37]/20'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest font-mono-code text-[#D4AF37] font-bold flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" />
                  MULTIDIMENSIONAL BENCHMARK
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-white/10 text-white font-mono-code">
                  6 Performance Vectors
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-luxury text-white mt-1">
                Comparative Horological Balance Radar
              </h3>
            </div>
            <div className="text-xs text-[#8C877B] font-mono-code">
              Normalized relative performance index (0 to 100)
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* The Radar Chart */}
            <div className="lg:col-span-8 h-80 sm:h-96 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="75%">
                  <PolarGrid stroke={gridStroke} />
                  <PolarAngleAxis
                    dataKey="dimension"
                    stroke="#A69B82"
                    fontSize={11}
                    fontFamily="Space Mono, monospace"
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    stroke="#666"
                    fontSize={9}
                    fontFamily="Space Mono, monospace"
                  />
                  <Tooltip content={<CustomRadarTooltip />} />
                  <Radar
                    name={`${watch1.brand} ${watch1.model}`}
                    dataKey="watch1Value"
                    stroke={goldColor}
                    fill={goldColor}
                    fillOpacity={0.4}
                    strokeWidth={2}
                  />
                  <Radar
                    name={`${watch2.brand} ${watch2.model}`}
                    dataKey="watch2Value"
                    stroke={blueColor}
                    fill={blueColor}
                    fillOpacity={0.35}
                    strokeWidth={2}
                  />
                  <Legend
                    wrapperStyle={{ paddingTop: '8px', fontFamily: 'Space Mono, monospace', fontSize: '11px' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Radar Insights & Dimension Breakdown */}
            <div className="lg:col-span-4 flex flex-col gap-2.5 font-mono-code text-xs">
              <div className="text-[10px] uppercase tracking-wider text-[#A69B82] font-bold border-b border-white/10 pb-1.5">
                Vector Performance Breakdown
              </div>

              {radarData.map((d) => {
                const diff = d.watch1Value - d.watch2Value;
                const winner = diff > 0 ? 1 : diff < 0 ? 2 : 0;
                return (
                  <div
                    key={d.dimension}
                    className="p-2 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between text-[11px]"
                  >
                    <div>
                      <span className="text-white block font-medium">{d.dimension}</span>
                      <span className="text-[9px] text-[#8C877B]">
                        {d.shortLabel}: {d.watch1Value} vs {d.watch2Value}
                      </span>
                    </div>

                    <div className="text-right">
                      {winner === 1 ? (
                        <span className="text-[10px] font-bold text-[#D4AF37] px-2 py-0.5 rounded bg-[#D4AF37]/15">
                          {watch1.brand} +{diff}
                        </span>
                      ) : winner === 2 ? (
                        <span className="text-[10px] font-bold text-sky-400 px-2 py-0.5 rounded bg-sky-400/15">
                          {watch2.brand} +{Math.abs(diff)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#A69B82] px-2 py-0.5 rounded bg-white/5">
                          Tied
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CHART SECTION 4: CASE GEOMETRY & ERGONOMIC MASS (Diameter, Thickness, Weight)
      ========================================================================== */}
      {(activeCategory === 'all' || activeCategory === 'dimensions') && (
        <div
          className={`p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
            isHeritage ? 'bg-[#06160E] border-[#C9A050]/25' : 'bg-[#090B12] border-[#D4AF37]/20'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest font-mono-code text-[#D4AF37] font-bold flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" />
                  CASE ARCHITECTURE & MASS
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-white/10 text-white font-mono-code">
                  Physical Wrist Profile
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-luxury text-white mt-1">
                Diameter (mm), Thickness (mm), & Gross Weight (g)
              </h3>
            </div>
            <div className="text-xs text-[#8C877B] font-mono-code">
              Calibrated by IoT Station digital scales
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dimensionsData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                barGap={8}
                barCategoryGap="28%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="dimension"
                  stroke="#8C877B"
                  fontSize={12}
                  tickLine={false}
                  dy={8}
                  fontFamily="Space Mono, monospace"
                />
                <YAxis
                  stroke="#8C877B"
                  fontSize={11}
                  tickLine={false}
                  dx={-6}
                  fontFamily="Space Mono, monospace"
                />
                <Tooltip content={<CustomLuxuryTooltip />} />
                <Legend
                  wrapperStyle={{ paddingTop: '16px', fontFamily: 'Space Mono, monospace', fontSize: '11px' }}
                />
                <Bar
                  dataKey={name1}
                  fill={goldColor}
                  radius={[6, 6, 0, 0]}
                  name={`${watch1.brand} ${watch1.model}`}
                />
                <Bar
                  dataKey={name2}
                  fill={blueColor}
                  radius={[6, 6, 0, 0]}
                  name={`${watch2.brand} ${watch2.model}`}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
