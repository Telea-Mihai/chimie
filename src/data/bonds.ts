/**
 * Bond type definitions
 * Single, double, and triple bonds with their electron pair counts
 */

export type BondType = 'single' | 'double' | 'triple';

export interface BondDefinition {
  type: BondType;
  name: string;
  electronPairs: number; // number of electron pairs in the bond
  lineStyle: string; // canvas line style (solid, dashed, etc.)
  lineWidth: number; // canvas line width for rendering
}

export const BOND_TYPES: Record<BondType, BondDefinition> = {
  single: {
    type: 'single',
    name: 'Single Bond',
    electronPairs: 1,
    lineStyle: 'solid',
    lineWidth: 2,
  },
  double: {
    type: 'double',
    name: 'Double Bond',
    electronPairs: 2,
    lineStyle: 'solid',
    lineWidth: 3,
  },
  triple: {
    type: 'triple',
    name: 'Triple Bond',
    electronPairs: 3,
    lineStyle: 'solid',
    lineWidth: 4,
  },
};

/**
 * Get bond definition by type
 */
export function getBond(type: BondType): BondDefinition | null {
  return BOND_TYPES[type] || null;
}

/**
 * Get all available bond types
 */
export function getAllBondTypes(): BondType[] {
  return Object.keys(BOND_TYPES) as BondType[];
}

/**
 * Get electron pairs contributed by a bond
 */
export function getElectronPairs(bondType: BondType): number {
  return BOND_TYPES[bondType]?.electronPairs || 0;
}
