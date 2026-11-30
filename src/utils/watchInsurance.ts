import { Watch, InsuranceCoverageTier, WatchInsuranceQuote, WatchInsurancePolicy } from '../types';

export interface CoverageTierDetail {
  id: InsuranceCoverageTier;
  name: string;
  tagline: string;
  badge: string;
  baseAnnualRatePercent: number; // e.g., 1.25%
  underwriter: string;
  underwriterSyndicate: string;
  inclusions: string[];
  recommendedFor: string;
  agreedValueProtection: boolean;
  worldwideCoverage: boolean;
  zeroDepreciation: boolean;
}

export const INSURANCE_TIERS: Record<InsuranceCoverageTier, CoverageTierDetail> = {
  atelier_standard: {
    id: 'atelier_standard',
    name: 'Atelier Essential Shield',
    tagline: 'Standard Transit & Theft Safeguard',
    badge: 'Standard Coverage',
    baseAnnualRatePercent: 1.25,
    underwriter: "Lloyd's of London",
    underwriterSyndicate: 'Syndicate #1688 Specie & Fine Jewelry',
    recommendedFor: 'Timepieces under $10,000 & casual daily wearers',
    agreedValueProtection: true,
    worldwideCoverage: true,
    zeroDepreciation: true,
    inclusions: [
      'Theft, Robbery & Burglary with Worldwide Police Report',
      'Loss in Transit by Armored Courier or Registered Mail',
      'Mysterious Disappearance (Worldwide)',
      'Zero Market Depreciation Guarantee',
      'Dedicated Horological Claims Adjuster',
    ],
  },
  comprehensive_all_risk: {
    id: 'comprehensive_all_risk',
    name: 'Haute Horlogerie All-Risk',
    tagline: 'Full Accidental Damage & Component Ingress',
    badge: 'Most Popular',
    baseAnnualRatePercent: 1.65,
    underwriter: 'Chubb Sovereign Private Collections',
    underwriterSyndicate: 'Master Horological Fine Arts Division',
    recommendedFor: 'Luxury iconic sports & dress models ($5k - $50k)',
    agreedValueProtection: true,
    worldwideCoverage: true,
    zeroDepreciation: true,
    inclusions: [
      'All Atelier Essential Inclusions',
      'Accidental Impact, Droppage & Bezel Fracture',
      'Sapphire Crystal Shatter & Dial Debris Overhaul',
      'Hydrostatic Water Ingress & Crown Gasket Breach',
      'Worldwide Travel Coverage with No Travel Notification',
      'Original Manufacturer (OEM) Authorized Atelier Repair',
    ],
  },
  connoisseur_vault: {
    id: 'connoisseur_vault',
    name: 'Connoisseur Vault & Inflation Shield',
    tagline: '150% Agreed Value & Overhaul Protection',
    badge: 'VIP High-Net-Worth',
    baseAnnualRatePercent: 2.10,
    underwriter: 'Swiss Re & Lloyd’s Private Client Syndicate',
    underwriterSyndicate: 'Geneva Archival Vault Underwriters #004',
    recommendedFor: 'High-complication, rare vintage, & holy trinity timepieces',
    agreedValueProtection: true,
    worldwideCoverage: true,
    zeroDepreciation: true,
    inclusions: [
      'All Haute Horlogerie All-Risk Inclusions',
      '150% Market Inflation Surge Buffer (Pays up to 1.5x Appraised Value)',
      'Natural Disaster, Fire, & Armored Safe Vault Coverage',
      'Mechanical Caliber Seizure / Mainspring Breakdown Rider',
      'Preservation of Original Patina / Dial Restoration Guarantee',
      'Immediate Concierge Cash Payout or Same-Reference Replacement',
    ],
  },
};

export const DEDUCTIBLE_OPTIONS = [
  { value: 0, label: '$0 Deductible (Zero Out-of-Pocket)', discountPercent: 0 },
  { value: 250, label: '$250 Deductible', discountPercent: 6 },
  { value: 500, label: '$500 Deductible', discountPercent: 12 },
  { value: 1000, label: '$1,000 Deductible (Low Premium)', discountPercent: 20 },
];

/**
 * Calculates insurance quote for a given watch, selected tier, and deductible
 */
export function calculateInsuranceQuote(
  watch: Watch,
  tier: InsuranceCoverageTier = 'comprehensive_all_risk',
  deductible: number = 0
): WatchInsuranceQuote {
  const tierConfig = INSURANCE_TIERS[tier] || INSURANCE_TIERS.comprehensive_all_risk;
  const appraisedValue = Math.max(watch.price, 1000);

  // Calibrate base premium
  let annualRate = tierConfig.baseAnnualRatePercent / 100;

  // Deductible discount adjustment
  const deductibleOption = DEDUCTIBLE_OPTIONS.find((d) => d.value === deductible) || DEDUCTIBLE_OPTIONS[0];
  const discountMultiplier = 1 - deductibleOption.discountPercent / 100;

  // Vintage or high-value adjustment
  let vintageAdjustment = 1.0;
  if (watch.year && watch.year < 1990) {
    vintageAdjustment = 1.08; // slight collector premium for vintage parts scarcity
  }

  // Calculate annual & monthly premium
  const rawAnnual = appraisedValue * annualRate * discountMultiplier * vintageAdjustment;
  // Floor at $120/yr minimum
  const annualPremium = Math.max(Math.round(rawAnnual), 120);
  const monthlyPremium = Math.max(Math.round(annualPremium / 12), 10);

  const quoteId = `QUOTE-${watch.tmqcWatchId.replace('TMQC-W-', '')}-${tier.slice(0, 4).toUpperCase()}`;

  return {
    quoteId,
    watchId: watch.watchId,
    tmqcWatchId: watch.tmqcWatchId,
    appraisedValue,
    monthlyPremium,
    annualPremium,
    deductible,
    tier,
    tierName: tierConfig.name,
    underwriter: tierConfig.underwriter,
    underwriterSyndicate: tierConfig.underwriterSyndicate,
    coverageInclusions: tierConfig.inclusions,
    agreedValueProtection: tierConfig.agreedValueProtection,
    worldwideCoverage: tierConfig.worldwideCoverage,
    zeroDepreciation: tierConfig.zeroDepreciation,
  };
}

/**
 * Creates an active WatchInsurancePolicy binder
 */
export function bindInsurancePolicy(
  watch: Watch,
  tier: InsuranceCoverageTier,
  deductible: number,
  orderId?: string,
  customerName: string = 'Marcus Vance',
  customerId: string = 'cust-01'
): WatchInsurancePolicy {
  const quote = calculateInsuranceQuote(watch, tier, deductible);
  const seq = Math.floor(10000 + Math.random() * 90000);
  const policyNumber = `TMQC-POL-${watch.tmqcWatchId.replace('TMQC-W-', '')}-${seq}`;
  const policyId = `pol-${Date.now()}`;

  const today = new Date();
  const startDate = today.toISOString().split('T')[0];
  const nextYear = new Date(today);
  nextYear.setFullYear(today.getFullYear() + 1);
  const expiryDate = nextYear.toISOString().split('T')[0];

  const certificateHash = `0x${Array.from({ length: 40 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('')}`;

  return {
    policyId,
    policyNumber,
    watchId: watch.watchId,
    tmqcWatchId: watch.tmqcWatchId,
    orderId,
    customerId,
    customerName,
    tier,
    tierName: quote.tierName,
    underwriter: quote.underwriter,
    appraisedValue: quote.appraisedValue,
    annualPremium: quote.annualPremium,
    monthlyPremium: quote.monthlyPremium,
    deductible,
    status: 'Active',
    startDate,
    expiryDate,
    certificateHash,
    coverageInclusions: quote.coverageInclusions,
  };
}

/**
 * Initial synthetic demo insurance policies
 */
export const INITIAL_INSURANCE_POLICIES: WatchInsurancePolicy[] = [
  {
    policyId: 'pol-seed-01',
    policyNumber: 'TMQC-POL-2026-00184-78214',
    watchId: 'wtch-01',
    tmqcWatchId: 'TMQC-W-2026-00184',
    orderId: 'ord-1001',
    customerId: 'cust-01',
    customerName: 'Marcus Vance',
    tier: 'comprehensive_all_risk',
    tierName: 'Haute Horlogerie All-Risk',
    underwriter: 'Chubb Sovereign Private Collections',
    appraisedValue: 14500,
    annualPremium: 239,
    monthlyPremium: 20,
    deductible: 0,
    status: 'Active',
    startDate: '2026-01-15',
    expiryDate: '2027-01-15',
    certificateHash: '0x9f8b7a6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a',
    coverageInclusions: INSURANCE_TIERS.comprehensive_all_risk.inclusions,
  },
];
