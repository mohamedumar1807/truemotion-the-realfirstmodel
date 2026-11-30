import { Watch } from '../types';

export interface WatchScarcityInfo {
  type: 'Low Stock' | 'Rare Find' | 'Limited Edition' | 'Vault Exclusive';
  badgeLabel: string;
  subtext: string;
  stockRemaining: number;
  urgencyLevel: 'critical' | 'high' | 'moderate';
  variant: 'ruby' | 'gold' | 'emerald' | 'amber';
  activeViewers: number;
  editionDetails?: string;
  isSolePieceInVault: boolean;
}

/**
 * Resolves a luxury horological scarcity and urgency dossier for any Watch
 * based on its metadata (year, condition, brand, model, description, price, status).
 */
export function getWatchScarcity(watch: Watch): WatchScarcityInfo {
  const modelLower = (watch.model || '').toLowerCase();
  const descLower = (watch.description || '').toLowerCase();
  const brandLower = (watch.brand || '').toLowerCase();

  // If explicit scarcityType exists on the watch, honor it with rich defaults
  if (watch.scarcityType) {
    switch (watch.scarcityType) {
      case 'Low Stock':
        return {
          type: 'Low Stock',
          badgeLabel: 'LOW STOCK',
          subtext: `Only ${watch.stockCount || 1} left in physical vault`,
          stockRemaining: watch.stockCount || 1,
          urgencyLevel: 'critical',
          variant: 'ruby',
          activeViewers: watch.activeViewersCount || 6,
          isSolePieceInVault: (watch.stockCount || 1) === 1,
        };
      case 'Limited Edition':
        return {
          type: 'Limited Edition',
          badgeLabel: 'LIMITED EDITION',
          subtext: watch.editionRun || 'Numbered Series • Limited Physical Run',
          stockRemaining: watch.stockCount || 1,
          urgencyLevel: 'high',
          variant: 'gold',
          activeViewers: watch.activeViewersCount || 8,
          editionDetails: watch.editionRun || 'Artisan Series',
          isSolePieceInVault: (watch.stockCount || 1) === 1,
        };
      case 'Rare Find':
        return {
          type: 'Rare Find',
          badgeLabel: 'RARE FIND',
          subtext: watch.year < 2024 ? `${watch.year} Discontinued Reference` : 'Collector Archive Specimen',
          stockRemaining: watch.stockCount || 1,
          urgencyLevel: 'high',
          variant: 'emerald',
          activeViewers: watch.activeViewersCount || 5,
          isSolePieceInVault: true,
        };
      case 'Vault Exclusive':
      default:
        return {
          type: 'Vault Exclusive',
          badgeLabel: 'VAULT 1 OF 1',
          subtext: 'Single authenticated physical specimen',
          stockRemaining: 1,
          urgencyLevel: 'high',
          variant: 'amber',
          activeViewers: watch.activeViewersCount || 4,
          isSolePieceInVault: true,
        };
    }
  }

  // Heuristic rule 1: LIMITED EDITION
  // Watches from Atelier, or featuring "Tribute", "Sector", "Custom", or "Limited"
  if (
    brandLower.includes('atelier') ||
    modelLower.includes('tribute') ||
    modelLower.includes('sector') ||
    descLower.includes('limited edition') ||
    descLower.includes('art deco') ||
    modelLower.includes('flieger')
  ) {
    const runText = brandLower.includes('atelier')
      ? 'Artisan Run • Serialized Piece'
      : modelLower.includes('tribute')
      ? 'Heritage Tribute • Batch 03'
      : 'Numbered Pilot Series';

    return {
      type: 'Limited Edition',
      badgeLabel: 'LIMITED EDITION',
      subtext: runText,
      stockRemaining: 1,
      urgencyLevel: 'high',
      variant: 'gold',
      activeViewers: 7,
      editionDetails: runText,
      isSolePieceInVault: true,
    };
  }

  // Heuristic rule 2: RARE FIND
  // Vintage/older references (year < 2024), historic tributes, or Independent boutique creations
  if (
    watch.year < 2024 ||
    brandLower.includes('marine heritage') ||
    descLower.includes('1948') ||
    descLower.includes('post-war') ||
    watch.watchType === 'TMQC Verified Independent'
  ) {
    const subtext = watch.year < 2024
      ? `${watch.year} Archive Reference • Mint`
      : 'Post-War Chronometer Tribute';

    return {
      type: 'Rare Find',
      badgeLabel: 'RARE FIND',
      subtext: subtext,
      stockRemaining: 1,
      urgencyLevel: 'high',
      variant: 'emerald',
      activeViewers: 5,
      isSolePieceInVault: true,
    };
  }

  // Heuristic rule 3: LOW STOCK / SINGLE VAULT PIECE
  // Pre-owned luxury timepieces on TMQC are individual physical custody items with a single tamper seal
  const isHighValue = watch.price > 7000;
  return {
    type: 'Low Stock',
    badgeLabel: 'LOW STOCK',
    subtext: isHighValue ? 'Only 1 Verified in Vault' : 'Last Piece in Active Vault',
    stockRemaining: 1,
    urgencyLevel: 'critical',
    variant: 'ruby',
    activeViewers: 4,
    isSolePieceInVault: true,
  };
}
