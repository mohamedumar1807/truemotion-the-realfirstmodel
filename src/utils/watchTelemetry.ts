import { Watch, ProofRecord, VerificationRecord } from '../types';

export interface WatchTelemetry {
  rateDeviationSecDay: number; // Signed e.g. +2.0 or -1.5 s/d
  absRateDeviation: number; // Absolute deviation e.g. 2.0 s/d (lower is better)
  accuracyScore: number; // 0-100 score (100 is 0 s/d, >= 90 within COSC)
  powerReserveHours: number; // Total hours (e.g. 41, 70, 45, etc.)
  waterResistanceMeters: number; // Total depth meters (e.g. 50, 100, 200, 300)
  waterResistanceAtm: number; // ATM (meters / 10)
  caseDiameterMm: number; // e.g. 38, 40, 42
  caseThicknessMm: number; // e.g. 9.5, 11.2, 13.4
  weightGrams: number; // e.g. 136.2, 142.8
  amplitudeDeg: number; // degrees e.g. 295
  beatErrorMs: number; // milliseconds e.g. 0.1
  vph: number; // vibrations per hour e.g. 21600, 28800
  aiInspectionScore: number; // 0-100 consistency score
  coscCompliant: boolean; // whether within -4 to +6 s/d
  metasCompliant: boolean; // whether within 0 to +5 s/d
  isoDiverCertified: boolean; // whether >= 200m
  movementType: 'Automatic' | 'Mechanical' | 'Quartz';
  caliberDescription: string;
}

/**
 * Extracts and computes normalized numerical horological telemetry for any Watch
 */
export function extractWatchTelemetry(
  watch: Watch,
  proof?: ProofRecord,
  verif?: VerificationRecord
): WatchTelemetry {
  const isAuto = watch.movement === 'Automatic';
  const isQuartz = watch.movement === 'Quartz';
  const isMech = watch.movement === 'Mechanical';

  // 1. Movement Accuracy (Seconds per day)
  let rateDeviationSecDay = 2.0;
  if (proof?.timegrapherRate) {
    const parsed = parseFloat(proof.timegrapherRate.replace(/[^\d.-]/g, ''));
    if (!isNaN(parsed)) {
      rateDeviationSecDay = parsed;
    }
  } else if (isQuartz) {
    // Quartz monthly ±15s equals ~0.4s/d
    rateDeviationSecDay = 0.4;
  } else if (watch.brand === 'Atelier') {
    rateDeviationSecDay = 1.2;
  } else if (watch.brand === 'Seafarer') {
    rateDeviationSecDay = 2.5;
  } else if (watch.brand === 'Horizon') {
    rateDeviationSecDay = 3.2;
  } else if (isMech) {
    rateDeviationSecDay = 3.5;
  } else {
    rateDeviationSecDay = 4.0;
  }

  const absRateDeviation = Math.abs(rateDeviationSecDay);
  // Accuracy Score: 100 for 0 deviation, dropping gracefully to 70 at 10s/d
  const accuracyScore = Math.max(60, Math.min(100, Math.round(100 - absRateDeviation * 3.5)));
  const coscCompliant = rateDeviationSecDay >= -4 && rateDeviationSecDay <= 6;
  const metasCompliant = rateDeviationSecDay >= 0 && rateDeviationSecDay <= 5;

  // 2. Power Reserve (Hours)
  let powerReserveHours = 41;
  const desc = (watch.description || '').toLowerCase();
  const model = watch.model.toLowerCase();

  if (desc.includes('70-hour') || desc.includes('70 hour') || desc.includes('72-hour')) {
    powerReserveHours = 70;
  } else if (desc.includes('45-hour') || desc.includes('45 hour')) {
    powerReserveHours = 45;
  } else if (desc.includes('48-hour') || desc.includes('48 hour')) {
    powerReserveHours = 48;
  } else if (desc.includes('38-hour') || desc.includes('38 hour')) {
    powerReserveHours = 38;
  } else if (isQuartz) {
    // For horological visualization, quartz battery lasts 3 years (approx 26,000h).
    // In comparison charts we normalize continuous operational autonomy to 72h benchmark for standard auto comparison
    powerReserveHours = 72;
  } else if (watch.brand === 'Atelier') {
    powerReserveHours = 42;
  } else if (watch.brand === 'Seafarer') {
    powerReserveHours = 38;
  } else if (watch.brand === 'Marine Heritage' || isMech) {
    powerReserveHours = 45;
  } else {
    powerReserveHours = 41;
  }

  // 3. Water Resistance (Meters)
  let waterResistanceMeters = 100;
  if (desc.includes('300m') || model.includes('300') || desc.includes('30 atm')) {
    waterResistanceMeters = 300;
  } else if (desc.includes('200m') || model.includes('200') || model.includes('diver') || model.includes('tribute') || desc.includes('20 atm')) {
    waterResistanceMeters = 200;
  } else if (desc.includes('100m') || model.includes('field') || model.includes('pilot') || desc.includes('10 atm')) {
    waterResistanceMeters = 100;
  } else if (desc.includes('50m') || desc.includes('5 atm') || model.includes('classic') || isQuartz) {
    waterResistanceMeters = 50;
  } else if (desc.includes('30m') || model.includes('sector') || model.includes('heritage')) {
    waterResistanceMeters = 50;
  } else {
    waterResistanceMeters = 100;
  }
  const waterResistanceAtm = Math.round(waterResistanceMeters / 10);
  const isoDiverCertified = waterResistanceMeters >= 200;

  // 4. Case Dimensions
  let caseDiameterMm = 40;
  const parsedSize = parseFloat(watch.caseSize.replace(/[^\d.]/g, ''));
  if (!isNaN(parsedSize) && parsedSize > 25 && parsedSize < 55) {
    caseDiameterMm = parsedSize;
  }

  // Thickness heuristics
  let caseThicknessMm = 11.5;
  if (isQuartz && (model.includes('steel') || model.includes('minimalist'))) {
    caseThicknessMm = 7.8;
  } else if (isQuartz) {
    caseThicknessMm = 9.8;
  } else if (waterResistanceMeters >= 300) {
    caseThicknessMm = 13.8;
  } else if (waterResistanceMeters >= 200) {
    caseThicknessMm = 12.6;
  } else if (isMech) {
    caseThicknessMm = 10.2;
  } else if (watch.brand === 'Atelier') {
    caseThicknessMm = 10.5;
  } else {
    caseThicknessMm = 11.8;
  }

  // 5. Weight (Grams)
  let weightGrams = 140;
  if (proof?.grossWeight) {
    const pw = parseFloat(proof.grossWeight.replace(/[^\d.]/g, ''));
    if (!isNaN(pw)) weightGrams = pw;
  } else if (isQuartz) {
    weightGrams = 112.5;
  } else if (waterResistanceMeters >= 200) {
    weightGrams = 158.4;
  } else {
    weightGrams = 142.8;
  }

  // 6. Timegrapher Amplitude & Beat Error
  let amplitudeDeg = isQuartz ? 0 : 295;
  if (proof?.timegrapherAmplitude) {
    const pa = parseFloat(proof.timegrapherAmplitude.replace(/[^\d.]/g, ''));
    if (!isNaN(pa)) amplitudeDeg = pa;
  } else if (isMech) {
    amplitudeDeg = 290;
  }

  let beatErrorMs = isQuartz ? 0 : 0.1;
  if (proof?.timegrapherBeatError) {
    const pb = parseFloat(proof.timegrapherBeatError.replace(/[^\d.]/g, ''));
    if (!isNaN(pb)) beatErrorMs = pb;
  }

  // 7. Vibrations Per Hour (VPH)
  let vph = 21600;
  if (isQuartz) {
    vph = 32768; // Hz
  } else if (watch.brand === 'Atelier' || desc.includes('high-beat') || desc.includes('28,800')) {
    vph = 28800;
  } else {
    vph = 21600;
  }

  // 8. AI Inspection Score
  let aiInspectionScore = 98.2;
  if (verif?.stages && verif.stages.length > 0) {
    const total = verif.stages.reduce((acc, s) => acc + (s.score || 95), 0);
    aiInspectionScore = +(total / verif.stages.length).toFixed(1);
  } else if (watch.watchType === 'TMQC Verified Authentic') {
    aiInspectionScore = 98.8;
  } else if (watch.watchType === 'TMQC Verified Independent') {
    aiInspectionScore = 97.4;
  } else {
    aiInspectionScore = 96.0;
  }

  // 9. Caliber Description
  const caliberDescription = isAuto
    ? watch.brand === 'Horizon'
      ? 'Seiko NH35 Date Caliber (24 Jewels, 21,600 vph)'
      : watch.brand === 'Seafarer'
      ? 'Sellita SW200-1 Premium (26 Jewels, 28,800 vph)'
      : watch.brand === 'Atelier'
      ? 'Miyota 9039 High-Beat Slim (24 Jewels, 28,800 vph)'
      : 'Precision Automatic Caliber (24 Jewels)'
    : isQuartz
    ? 'High-Precision Tuning Fork Quartz (32,768 Hz)'
    : 'Decorated Manual-Wind Caliber (17 Jewels, 21,600 vph)';

  return {
    rateDeviationSecDay,
    absRateDeviation,
    accuracyScore,
    powerReserveHours,
    waterResistanceMeters,
    waterResistanceAtm,
    caseDiameterMm,
    caseThicknessMm,
    weightGrams,
    amplitudeDeg,
    beatErrorMs,
    vph,
    aiInspectionScore,
    coscCompliant,
    metasCompliant,
    isoDiverCertified,
    movementType: watch.movement,
    caliberDescription,
  };
}

export interface RadarDataPoint {
  dimension: string;
  shortLabel: string;
  watch1Value: number; // 0-100
  watch2Value: number; // 0-100
  fullMark: number;
}

/**
 * Builds normalized 0-100 scores for comparative Radar Chart
 */
export function buildHorologicalRadarData(
  tel1: WatchTelemetry,
  tel2: WatchTelemetry,
  name1: string,
  name2: string
): {
  radarData: RadarDataPoint[];
  [key: string]: any;
} {
  // Normalize each dimension to 0-100 scale:
  // 1. Timing Precision: 100 - abs(rate)*4 (capped 50-100)
  const prec1 = Math.max(50, Math.min(100, Math.round(100 - tel1.absRateDeviation * 5)));
  const prec2 = Math.max(50, Math.min(100, Math.round(100 - tel2.absRateDeviation * 5)));

  // 2. Power Autonomy: (hours / 72) * 100 (capped at 100)
  const pwr1 = Math.min(100, Math.round((tel1.powerReserveHours / 72) * 100));
  const pwr2 = Math.min(100, Math.round((tel2.powerReserveHours / 72) * 100));

  // 3. Pressure Resistance: (meters / 300) * 100 (capped at 100)
  const pres1 = Math.min(100, Math.round((tel1.waterResistanceMeters / 300) * 100));
  const pres2 = Math.min(100, Math.round((tel2.waterResistanceMeters / 300) * 100));

  // 4. Wearability / Slimness: (15mm - thickness) / 7.2mm * 100
  const slim1 = Math.max(50, Math.min(100, Math.round(((15 - tel1.caseThicknessMm) / 7.2) * 100)));
  const slim2 = Math.max(50, Math.min(100, Math.round(((15 - tel2.caseThicknessMm) / 7.2) * 100)));

  // 5. Cadence / High-Beat: 28,800 is 95, 21,600 is 75, quartz is 100
  const cad1 = tel1.movementType === 'Quartz' ? 98 : tel1.vph >= 28800 ? 95 : 75;
  const cad2 = tel2.movementType === 'Quartz' ? 98 : tel2.vph >= 28800 ? 95 : 75;

  // 6. Forensic Integrity: from AI inspection score
  const fore1 = Math.round(tel1.aiInspectionScore);
  const fore2 = Math.round(tel2.aiInspectionScore);

  const radarData: RadarDataPoint[] = [
    { dimension: 'Timing Precision', shortLabel: 'Precision', watch1Value: prec1, watch2Value: prec2, fullMark: 100 },
    { dimension: 'Power Autonomy', shortLabel: 'Autonomy', watch1Value: pwr1, watch2Value: pwr2, fullMark: 100 },
    { dimension: 'Water Resistance', shortLabel: 'Depth Rating', watch1Value: pres1, watch2Value: pres2, fullMark: 100 },
    { dimension: 'Case Slimness', shortLabel: 'Ergonomics', watch1Value: slim1, watch2Value: slim2, fullMark: 100 },
    { dimension: 'Frequency Cadence', shortLabel: 'Cadence', watch1Value: cad1, watch2Value: cad2, fullMark: 100 },
    { dimension: 'Forensic Integrity', shortLabel: 'Forensics', watch1Value: fore1, watch2Value: fore2, fullMark: 100 },
  ];

  return { radarData };
}
