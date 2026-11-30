import { ProductTrustBadge, Seller, TrustBadgeType, Watch } from '../types';

export interface TrustBadgeDefinition {
  type: TrustBadgeType;
  shortLabel: string;
  meaning: string;
  eligibilityCondition: string;
  scope: 'Seller' | 'Product';
}

export const TRUST_BADGE_DEFINITIONS: Record<TrustBadgeType, TrustBadgeDefinition> = {
  'Seller Verified': {
    type: 'Seller Verified',
    shortLabel: 'Seller Verified',
    meaning:
      'The seller’s business registration, tax ID, and government identity were reviewed and approved by a human administrator. This verifies the seller, not individual products.',
    eligibilityCondition: 'Seller KYC documents submitted, OCR-checked, and approved by Verification Admin.',
    scope: 'Seller',
  },
  'Listing Verified': {
    type: 'Listing Verified',
    shortLabel: 'Listing Verified',
    meaning:
      'This specific listing’s specifications, pricing, brand claims, and required media were reviewed and approved by a human administrator.',
    eligibilityCondition: 'Admin approval of product listing metadata and completeness.',
    scope: 'Product',
  },
  'Evidence Matched': {
    type: 'Evidence Matched',
    shortLabel: 'Evidence Matched',
    meaning:
      'Original multi-angle photos, serial/packaging evidence, and continuous video match the product specifications declared in the listing.',
    eligibilityCondition: 'Multi-angle photos + video/serial evidence cross-checked with AI support and Admin sign-off.',
    scope: 'Product',
  },
  'Quality Inspected': {
    type: 'Quality Inspected',
    shortLabel: 'Quality Inspected',
    meaning:
      'Condition, wear, functional telemetry, or packaging integrity have been inspected against declared condition.',
    eligibilityCondition: 'Physical or optical condition inspection completed with no undisclosed defects.',
    scope: 'Product',
  },
  'Authenticity Verified': {
    type: 'Authenticity Verified',
    shortLabel: 'Authenticity Verified',
    meaning:
      'Brand hallmarks, serial engravings, and provenance documentation were verified by an authorized specialist. AI alone never grants this badge.',
    eligibilityCondition: 'Specialist Admin review of serial, hallmarks, and provenance papers.',
    scope: 'Product',
  },
  'Under Review': {
    type: 'Under Review',
    shortLabel: 'Under Review',
    meaning:
      'This product or its evidence is currently undergoing verification or re-evaluation by an administrator.',
    eligibilityCondition: 'Listing is in Verification Requested, Under Verification, or Additional Evidence Required state.',
    scope: 'Product',
  },
};

/**
 * Derives accurate, scope-separated trust badges for a product.
 * Never automatically marks a product as Authenticity Verified just because the seller is verified.
 */
export function getProductTrustBadges(watch: Watch, seller?: Seller): ProductTrustBadge[] {
  if (watch.trustBadges && watch.trustBadges.length > 0) {
    return watch.trustBadges.filter((b) => b.status === 'Active');
  }

  const badges: ProductTrustBadge[] = [];
  const isSellerVerified =
    seller?.verificationStatus === 'Verified' || seller?.kycState === 'Approved';

  if (isSellerVerified) {
    badges.push({
      badgeId: `bdg-sel-${watch.watchId}`,
      type: 'Seller Verified',
      status: 'Active',
      meaning: TRUST_BADGE_DEFINITIONS['Seller Verified'].meaning,
      eligibilityCondition: TRUST_BADGE_DEFINITIONS['Seller Verified'].eligibilityCondition,
      approvedBy: 'Verification Admin',
      approvedAt: seller?.joinedDate,
    });
  }

  if (
    watch.status === 'Verification Requested' ||
    watch.status === 'Under Verification' ||
    watch.status === 'Additional Evidence Required'
  ) {
    badges.push({
      badgeId: `bdg-rev-${watch.watchId}`,
      type: 'Under Review',
      status: 'Active',
      meaning: TRUST_BADGE_DEFINITIONS['Under Review'].meaning,
      eligibilityCondition: TRUST_BADGE_DEFINITIONS['Under Review'].eligibilityCondition,
    });
    return badges;
  }

  if (watch.status === 'Verified' || watch.status === 'Listed' || watch.status === 'Sold') {
    badges.push({
      badgeId: `bdg-lst-${watch.watchId}`,
      type: 'Listing Verified',
      status: 'Active',
      meaning: TRUST_BADGE_DEFINITIONS['Listing Verified'].meaning,
      eligibilityCondition: TRUST_BADGE_DEFINITIONS['Listing Verified'].eligibilityCondition,
      approvedBy: 'Verification Admin',
      approvedAt: watch.verifiedAt,
    });

    if (watch.images?.front && (watch.images?.back || watch.images?.serial || watch.videoEvidence)) {
      badges.push({
        badgeId: `bdg-evd-${watch.watchId}`,
        type: 'Evidence Matched',
        status: 'Active',
        meaning: TRUST_BADGE_DEFINITIONS['Evidence Matched'].meaning,
        eligibilityCondition: TRUST_BADGE_DEFINITIONS['Evidence Matched'].eligibilityCondition,
        approvedBy: 'Verification Admin',
        approvedAt: watch.verifiedAt,
      });
    }

    if (watch.serviceHistory?.length || watch.inspectionFindings) {
      badges.push({
        badgeId: `bdg-qty-${watch.watchId}`,
        type: 'Quality Inspected',
        status: 'Active',
        meaning: TRUST_BADGE_DEFINITIONS['Quality Inspected'].meaning,
        eligibilityCondition: TRUST_BADGE_DEFINITIONS['Quality Inspected'].eligibilityCondition,
        approvedBy: 'Horological QC',
        approvedAt: watch.verifiedAt,
      });
    }

    if (watch.watchType === 'TMQC Verified Authentic' && watch.papers) {
      badges.push({
        badgeId: `bdg-auth-${watch.watchId}`,
        type: 'Authenticity Verified',
        status: 'Active',
        meaning: TRUST_BADGE_DEFINITIONS['Authenticity Verified'].meaning,
        eligibilityCondition: TRUST_BADGE_DEFINITIONS['Authenticity Verified'].eligibilityCondition,
        approvedBy: 'Lead Horologist Admin',
        approvedAt: watch.verifiedAt,
      });
    }
  }

  return badges;
}

