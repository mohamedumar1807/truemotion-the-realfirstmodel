import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  ShieldCheck,
  Calendar,
  Layers,
  Sparkles,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  BarChart2,
  Clock,
} from 'lucide-react';
import { Watch } from '../../types';
import { getWatchPriceHistory, MonthlyPricePoint } from '../../utils/watchPriceHistory';

interface WatchPriceTrendChartProps {
  watch: Watch;
  isHeritage?: boolean;
  className?: string;
  compact?: boolean;
}

type TimeframeOption = '12M' | '6M' | '3M';
type ViewModeOption = 'trend' | 'range' | 'volume';

export const WatchPriceTrendChart: React.FC<WatchPriceTrendChartProps> = ({
  watch,
  isHeritage = false,
  className = '',
  compact = false,
}) => {
  const [timeframe, setTimeframe] = useState<TimeframeOption>('12M');
  const [viewMode, setViewMode] = useState<ViewModeOption>('trend');
  const [hoveredPoint, setHoveredPoint] = useState<MonthlyPricePoint | null>(null);

  // Compute 12-month data
  const summary = useMemo(() => getWatchPriceHistory(watch), [watch]);

  // Filter based on selected timeframe
  const filteredData = useMemo(() => {
    switch (timeframe) {
      case '3M':
        return summary.monthlyData.slice(-3);
      case '6M':
        return summary.monthlyData.slice(-6);
      case '12M':
      default:
        return summary.monthlyData;
    }
  }, [summary.monthlyData, timeframe]);

  // Dynamic colors matching royal horological guidelines
  const primaryGold = isHeritage ? '#C9A050' : '#D4AF37';
  const lightGold = isHeritage ? '#E2C479' : '#F5D061';
  const darkCardBg = isHeritage ? '#06160F' : '#080A10';
  const gridLineColor = 'rgba(212, 175, 55, 0.08)';

  // Determine trend color
  const isUpTrend = summary.trendDirection === 'up';
  const trendAccentColor = isUpTrend ? '#10B981' : summary.trendDirection === 'down' ? '#EF4444' : '#D4AF37';
  const trendBgColor = isUpTrend
    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
    : summary.trendDirection === 'down'
    ? 'bg-rose-950/40 text-rose-300 border-rose-500/30'
    : 'bg-[#18150D] text-[#D4AF37] border-[#D4AF37]/30';

  // Compute min/max for chart Y-axis domain
  const yDomain = useMemo(() => {
    const allPrices = filteredData.flatMap((d) => [d.lowPrice, d.highPrice, d.avgPrice, summary.currentPrice]);
    const min = Math.min(...allPrices);
    const max = Math.max(...allPrices);
    const padding = (max - min) * 0.12 || min * 0.05;
    return [Math.max(0, Math.floor(min - padding)), Math.ceil(max + padding)];
  }, [filteredData, summary.currentPrice]);

  return (
    <div
      className={`rounded-2xl border transition-all duration-500 overflow-hidden ${
        isHeritage
          ? 'bg-gradient-to-b from-[#061912] via-[#040E0A] to-[#020805] border-[#C9A050]/30 shadow-[0_8px_32px_rgba(0,0,0,0.85)]'
          : 'bg-gradient-to-b from-[#0A0C14] via-[#07080B] to-[#040507] border-[#D4AF37]/25 shadow-[0_8px_32px_rgba(0,0,0,0.95)]'
      } ${className}`}
    >
      {/* 1. Header & Telemetry Badges */}
      <div className="p-4 sm:p-5 border-b border-[#D4AF37]/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.22em] font-mono-code font-bold text-gold-gradient flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#D4AF37]" />
                12-MONTH HISTORICAL VALUATION
              </span>
              <span className="text-[9px] px-2 py-0.5 rounded-full font-mono-code border bg-black/50 text-[#A69B82] border-white/10">
                Ref: {watch.reference}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-luxury font-bold text-white tracking-wide mt-1 flex items-baseline gap-2">
              <span>{watch.brand} {watch.model}</span>
              <span className="text-xs font-mono-code font-normal text-[#8A8577]">Market Analytics</span>
            </h3>
          </div>

          {/* Timeframe & Mode Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center p-0.5 rounded-lg bg-black/60 border border-white/10 text-[10px] font-mono-code">
              <button
                type="button"
                onClick={() => setViewMode('trend')}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  viewMode === 'trend'
                    ? 'bg-[#D4AF37] text-black font-bold shadow-sm'
                    : 'text-[#9E9B90] hover:text-white'
                }`}
                title="Historical Average Curve"
              >
                Trend
              </button>
              <button
                type="button"
                onClick={() => setViewMode('range')}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  viewMode === 'range'
                    ? 'bg-[#D4AF37] text-black font-bold shadow-sm'
                    : 'text-[#9E9B90] hover:text-white'
                }`}
                title="Spread Range (High / Low)"
              >
                Spread
              </button>
              <button
                type="button"
                onClick={() => setViewMode('volume')}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  viewMode === 'volume'
                    ? 'bg-[#D4AF37] text-black font-bold shadow-sm'
                    : 'text-[#9E9B90] hover:text-white'
                }`}
                title="Monthly Verified Trades Volume"
              >
                Volume
              </button>
            </div>

            {/* Timeframe Filter Buttons */}
            <div className="flex items-center p-0.5 rounded-lg bg-black/60 border border-white/10 text-[10px] font-mono-code">
              {(['3M', '6M', '12M'] as TimeframeOption[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                    timeframe === tf
                      ? 'bg-white/20 text-[#FAF7EE] font-bold border border-white/20'
                      : 'text-[#8E8B80] hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Key Horological Telemetry Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-4">
          {/* Current Listed Price */}
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8E8B80] block">
              Current Listed Ask
            </span>
            <div className="text-base sm:text-lg font-bold font-mono-code text-gold-gradient">
              ${summary.currentPrice.toLocaleString()}
            </div>
            <div className="text-[10px] text-[#A69B82] font-mono-code flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse" />
              Verified In Escrow
            </div>
          </div>

          {/* 12-Month Appreciation / Trajectory */}
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8E8B80] block">
              12M Price Change
            </span>
            <div className="flex items-center gap-1.5 text-base sm:text-lg font-bold font-mono-code">
              <span className={isUpTrend ? 'text-emerald-400' : 'text-rose-400'}>
                {summary.priceChangeAmount >= 0 ? '+' : ''}${Math.abs(summary.priceChangeAmount).toLocaleString()}
              </span>
            </div>
            <span className={`inline-flex items-center gap-0.5 text-[9.5px] px-1.5 py-0.5 rounded font-mono-code font-bold border ${trendBgColor}`}>
              {isUpTrend ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {summary.priceChangePercent >= 0 ? '+' : ''}{summary.priceChangePercent}% YoY
            </span>
          </div>

          {/* 12-Month Range (High & Low) */}
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8E8B80] block">
              12M Range (Low - High)
            </span>
            <div className="text-xs sm:text-sm font-bold font-mono-code text-white">
              ${summary.twelveMonthLow.toLocaleString()} - ${summary.twelveMonthHigh.toLocaleString()}
            </div>
            <div className="text-[10px] font-mono-code text-[#8A8577]">
              Avg: ${summary.twelveMonthAvg.toLocaleString()}
            </div>
          </div>

          {/* Market Valuation Confidence */}
          <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono-code text-[#8E8B80] block">
              Valuation Confidence
            </span>
            <div className="text-base sm:text-lg font-bold font-mono-code text-[#10B981] flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              {summary.valuationConfidenceScore}%
            </div>
            <div className="text-[10px] text-[#A69B82] font-mono-code">
              {summary.totalVolumeTracked} Verified Sales
            </div>
          </div>
        </div>
      </div>

      {/* 3. Recharts Main Canvas */}
      <div className="p-4 sm:p-5 relative">
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {viewMode === 'volume' ? (
              <BarChart data={filteredData} margin={{ top: 15, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="volumeBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={primaryGold} stopOpacity={0.85} />
                    <stop offset="100%" stopColor={primaryGold} stopOpacity={0.15} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#6E6B60"
                  fontSize={10}
                  fontFamily="monospace"
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(212, 175, 55, 0.2)' }}
                />
                <YAxis
                  stroke="#6E6B60"
                  fontSize={10}
                  fontFamily="monospace"
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const data = payload[0].payload as MonthlyPricePoint;
                    return (
                      <div className="p-3 rounded-xl bg-[#090B12]/95 border border-[#D4AF37]/40 backdrop-blur-md shadow-2xl text-xs space-y-1.5 font-mono-code min-w-[190px]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-1">
                          <span className="text-white font-bold">{data.fullDate}</span>
                          <span className="text-[9px] text-[#D4AF37] px-1.5 py-0.5 rounded bg-[#D4AF37]/10">
                            Volume
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-white pt-1">
                          <span className="text-[#8E8B80]">Total Trades:</span>
                          <span className="font-bold text-gold-gradient">{data.volume} verified</span>
                        </div>
                        <div className="flex justify-between items-center text-[#10B981]">
                          <span className="text-[#8E8B80]">TMQC Certified:</span>
                          <span className="font-bold">{data.tmqcVerifiedCount} inspects</span>
                        </div>
                        <div className="flex justify-between items-center text-[#8E8B80] pt-1 border-t border-white/5">
                          <span>Avg Price:</span>
                          <span className="text-white font-bold">${data.avgPrice.toLocaleString()}</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="volume" radius={[4, 4, 0, 0]} fill="url(#volumeBarGrad)">
                  {filteredData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === filteredData.length - 1 ? primaryGold : 'url(#volumeBarGrad)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            ) : viewMode === 'range' ? (
              <AreaChart data={filteredData} margin={{ top: 15, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="rangeSpreadGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="avgCurveGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={primaryGold} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={primaryGold} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#6E6B60"
                  fontSize={10}
                  fontFamily="monospace"
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(212, 175, 55, 0.2)' }}
                />
                <YAxis
                  domain={yDomain}
                  stroke="#6E6B60"
                  fontSize={10}
                  fontFamily="monospace"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(1)}k`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const data = payload[0].payload as MonthlyPricePoint;
                    return (
                      <div className="p-3.5 rounded-xl bg-[#090B12]/95 border border-[#D4AF37]/40 backdrop-blur-md shadow-2xl text-xs space-y-1.5 font-mono-code min-w-[210px]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                          <span className="text-white font-bold">{data.fullDate}</span>
                          <span className="text-[9px] text-[#E2C479] px-1.5 py-0.5 rounded bg-black border border-[#D4AF37]/30">
                            Spread Range
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-white">
                          <span className="text-[#8E8B80]">Monthly Peak:</span>
                          <span className="text-emerald-400 font-bold">${data.highPrice.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-white">
                          <span className="text-[#8E8B80]">Median Sale:</span>
                          <span className="text-gold-gradient font-bold">${data.avgPrice.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-white">
                          <span className="text-[#8E8B80]">Monthly Floor:</span>
                          <span className="text-[#9E9B90] font-bold">${data.lowPrice.toLocaleString()}</span>
                        </div>
                        <div className="pt-1.5 border-t border-white/10 flex justify-between text-[10px] text-[#A69B82]">
                          <span>Trades: {data.volume} sales</span>
                          <span className="text-emerald-400 font-semibold">{data.changePercentFromPrev ? `${data.changePercentFromPrev > 0 ? '+' : ''}${data.changePercentFromPrev}%` : 'Baseline'}</span>
                        </div>
                      </div>
                    );
                  }}
                />
                <ReferenceLine
                  y={summary.currentPrice}
                  stroke={primaryGold}
                  strokeDasharray="4 4"
                  label={{
                    value: `Ask: $${summary.currentPrice.toLocaleString()}`,
                    fill: primaryGold,
                    fontSize: 10,
                    fontFamily: 'monospace',
                    position: 'top',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="highPrice"
                  stroke="#10B981"
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#rangeSpreadGrad)"
                  name="High Sale"
                />
                <Area
                  type="monotone"
                  dataKey="lowPrice"
                  stroke="#6B7280"
                  strokeWidth={1}
                  fillOpacity={0}
                  fill="transparent"
                  name="Low Sale"
                />
                <Area
                  type="monotone"
                  dataKey="avgPrice"
                  stroke={primaryGold}
                  strokeWidth={2.5}
                  fill="url(#avgCurveGrad)"
                  name="Average Price"
                  dot={{ r: 3, fill: primaryGold, stroke: '#07080B', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: lightGold, stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            ) : (
              /* Standard High-Fidelity 12-Month Area Trend */
              <AreaChart data={filteredData} margin={{ top: 15, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={primaryGold} stopOpacity={0.45} />
                    <stop offset="60%" stopColor={primaryGold} stopOpacity={0.12} />
                    <stop offset="100%" stopColor={primaryGold} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridLineColor} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#6E6B60"
                  fontSize={10}
                  fontFamily="monospace"
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(212, 175, 55, 0.2)' }}
                />
                <YAxis
                  domain={yDomain}
                  stroke="#6E6B60"
                  fontSize={10}
                  fontFamily="monospace"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(1)}k`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const data = payload[0].payload as MonthlyPricePoint;
                    const deltaFromCurrent = data.avgPrice - summary.currentPrice;
                    return (
                      <div className="p-3.5 rounded-xl bg-[#090B12]/95 border border-[#D4AF37]/45 backdrop-blur-md shadow-2xl text-xs space-y-1.5 font-mono-code min-w-[215px]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                          <span className="text-white font-bold">{data.fullDate}</span>
                          <span className="text-[9px] text-[#D4AF37] px-2 py-0.5 rounded-full bg-[#18150D] border border-[#D4AF37]/30">
                            TMQC Ledger
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-white">
                          <span className="text-[#8E8B80]">Market Avg:</span>
                          <span className="text-base font-bold text-gold-gradient">${data.avgPrice.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-[#9E9B90] text-[11px]">
                          <span>Monthly Range:</span>
                          <span>${data.lowPrice.toLocaleString()} - ${data.highPrice.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px] text-[#A69B82]">
                          <span>Verified Trades:</span>
                          <span className="text-white font-semibold">{data.volume} transactions</span>
                        </div>
                        <div className="pt-1.5 border-t border-white/10 flex justify-between items-center text-[10px]">
                          <span className="text-[#8E8B80]">vs Current Ask:</span>
                          <span className={deltaFromCurrent >= 0 ? 'text-emerald-400 font-bold' : 'text-[#D4AF37] font-bold'}>
                            {deltaFromCurrent >= 0 ? '+' : ''}${deltaFromCurrent.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
                <ReferenceLine
                  y={summary.currentPrice}
                  stroke={primaryGold}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: `Listed Ask: $${summary.currentPrice.toLocaleString()}`,
                    fill: primaryGold,
                    fontSize: 10,
                    fontFamily: 'monospace',
                    position: 'top',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="avgPrice"
                  stroke={primaryGold}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#priceTrendGrad)"
                  dot={{ r: 3.5, fill: primaryGold, stroke: '#07080B', strokeWidth: 2 }}
                  activeDot={{ r: 6.5, fill: '#FFFFFF', stroke: primaryGold, strokeWidth: 2.5 }}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Dynamic Reference Callout footer */}
        <div className="mt-3 pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono-code text-[#8E8B80]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-[1.5px] bg-[#D4AF37] inline-block" />
            <span>Dashed line denotes verified seller listing price</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#D4AF37]">
              Fair Market Valuation: ${summary.fairMarketRange.min.toLocaleString()} – ${summary.fairMarketRange.max.toLocaleString()}
            </span>
            <span className="hidden sm:inline opacity-40">•</span>
            <span className="text-[#10B981] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              TMQC Verified Trade Ledger
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
