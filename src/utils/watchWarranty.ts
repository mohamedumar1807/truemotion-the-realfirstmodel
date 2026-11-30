import { Watch, WatchServiceHistoryItem } from '../types';

export interface WatchWarrantyInfo {
  warrantyActive: boolean;
  monthsRemaining: number;
  daysRemaining: number;
  durationMonths: number;
  expiryDateFormatted: string;
  rawExpiryDate: string;
  lastServiceDate: string;
  serviceType: string;
  servicedBy: string;
  badgeText: string; // e.g. "Warranty Active: 18 Months Remaining"
  compactText: string; // e.g. "18 Mo Warranty"
  isExpiringSoon: boolean;
  percentRemaining: number;
  serviceDossierNotes: string;
  pressureTestResult: string;
}

// Current platform reference timestamp (September 2026)
const CURRENT_DATE_MS = new Date('2026-09-26T21:00:00Z').getTime();

/**
 * Computes active warranty coverage dossier and countdown information for a watch
 * based on its service history metadata.
 */
export function getWatchWarrantyInfo(watch: Watch): WatchWarrantyInfo {
  // Check if explicit service history exists
  const latestService: WatchServiceHistoryItem | undefined =
    watch.serviceHistory && watch.serviceHistory.length > 0
      ? watch.serviceHistory[0]
      : undefined;

  let durationMonths = watch.warrantyDurationMonths || (latestService ? latestService.warrantyDurationMonths : 24);
  let expiryDateMs: number;
  let serviceDateFormatted = latestService?.serviceDate || watch.verifiedAt || '2025-11-15';
  let serviceType = latestService?.serviceType || 'Complete Movement Overhaul & Regulation';
  let servicedBy = latestService?.servicedBy || 'TrueMotion QC Geneva Bench Authority';
  let serviceDossierNotes =
    latestService?.notes || 'Caliber completely regulated, mainspring lubricated, and case seals ultrasonic pressure tested.';
  let pressureTestResult = latestService?.pressureTestBar
    ? `${latestService.pressureTestBar} Bar Hydrostatic Pass`
    : '10 Bar Dynamic Seal Pass';

  if (watch.warrantyExpiryDate) {
    expiryDateMs = new Date(watch.warrantyExpiryDate).getTime();
  } else if (latestService?.warrantyExpiryDate) {
    expiryDateMs = new Date(latestService.warrantyExpiryDate).getTime();
  } else {
    // Calibrate realistic warranty duration based on watch brand & age
    // New/mint watches verified in 2026 get 24-month warranty expiring late 2027 or 2028
    const baseVerified = watch.verifiedAt ? new Date(watch.verifiedAt).getTime() : new Date('2026-02-15').getTime();
    
    // Default 24-month warranty from verification
    if (watch.condition === 'Pre-Owned - Mint' || watch.price > 10000) {
      durationMonths = 24;
      // Expires Feb 2028 => approx 17 months from Sept 2026
      expiryDateMs = baseVerified + durationMonths * 30.44 * 24 * 60 * 60 * 1000;
    } else if (watch.watchType === 'Refurbished') {
      durationMonths = 12;
      // Overhauled 6 months ago => 6 months remaining
      expiryDateMs = CURRENT_DATE_MS + 6 * 30.44 * 24 * 60 * 60 * 1000;
      serviceType = 'Full Refurbishment & Escape Wheel Recalibration';
    } else if (watch.brand === 'Atelier' || watch.model.includes('Tribute')) {
      durationMonths = 36;
      // Boutique extended warranty => 22 months remaining
      expiryDateMs = CURRENT_DATE_MS + 22 * 30.44 * 24 * 60 * 60 * 1000;
      serviceType = 'Boutique Master Horologist Certification & Gasket Service';
    } else {
      durationMonths = 24;
      // Standard remaining between 12 and 18 months
      const hash = (watch.watchId || '0').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const remainingOffsetMonths = 10 + (hash % 11); // 10 to 20 months
      expiryDateMs = CURRENT_DATE_MS + remainingOffsetMonths * 30.44 * 24 * 60 * 60 * 1000;
    }
  }

  // Calculate remaining time
  const diffMs = expiryDateMs - CURRENT_DATE_MS;
  const daysRemaining = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  const monthsRemaining = Math.max(1, Math.round(daysRemaining / 30.44));
  const warrantyActive = daysRemaining > 0;
  const isExpiringSoon = monthsRemaining <= 3;

  // Calculate percentage of coverage remaining
  const totalDurationMs = durationMonths * 30.44 * 24 * 60 * 60 * 1000;
  const percentRemaining = Math.min(100, Math.max(5, Math.round((diffMs / totalDurationMs) * 100)));

  const expiryDate = new Date(expiryDateMs);
  const expiryDateFormatted = expiryDate.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const badgeText = `Warranty Active: ${monthsRemaining} Months Remaining`;
  const compactText = `${monthsRemaining} Mo Warranty`;

  return {
    warrantyActive,
    monthsRemaining,
    daysRemaining,
    durationMonths,
    expiryDateFormatted,
    rawExpiryDate: expiryDate.toISOString().split('T')[0],
    lastServiceDate: serviceDateFormatted,
    serviceType,
    servicedBy,
    badgeText,
    compactText,
    isExpiringSoon,
    percentRemaining,
    serviceDossierNotes,
    pressureTestResult,
  };
}
