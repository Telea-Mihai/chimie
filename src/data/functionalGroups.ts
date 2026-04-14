/**
 * Predefined functional groups and common molecules
 * Each group is a template that can be inserted into the canvas
 */

import { BondType } from './bonds';

export interface AtomNode {
  symbol: string;
  position: { x: number; y: number };
}

export interface BondNode {
  from: number; // index of first atom
  to: number; // index of second atom
  type: BondType;
}

export interface FunctionalGroup {
  id: string;
  name: string;
  description: string;
  atoms: AtomNode[];
  bonds: BondNode[];
  attachmentPoint?: number; // index of atom where this group connects, if any
}

export const FUNCTIONAL_GROUPS: Record<string, FunctionalGroup> = {
  // ===== Hydrocarbon Groups =====
  methyl: {
    id: 'methyl',
    name: 'Methyl (-CH₃)',
    description: 'CH3 group, primary carbon',
    atoms: [
      { symbol: 'C', position: { x: 0, y: 0 } },
      { symbol: 'H', position: { x: -30, y: -20 } },
      { symbol: 'H', position: { x: 30, y: -20 } },
      { symbol: 'H', position: { x: 0, y: 30 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'single' },
      { from: 0, to: 2, type: 'single' },
      { from: 0, to: 3, type: 'single' },
    ],
    attachmentPoint: 0,
  },

  ethyl: {
    id: 'ethyl',
    name: 'Ethyl (-C₂H₅)',
    description: 'C2H5 group',
    atoms: [
      { symbol: 'C', position: { x: 0, y: 0 } },
      { symbol: 'C', position: { x: 40, y: 0 } },
      { symbol: 'H', position: { x: -30, y: -20 } },
      { symbol: 'H', position: { x: -30, y: 20 } },
      { symbol: 'H', position: { x: 0, y: 30 } },
      { symbol: 'H', position: { x: 70, y: -20 } },
      { symbol: 'H', position: { x: 70, y: 20 } },
      { symbol: 'H', position: { x: 40, y: 30 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'single' },
      { from: 0, to: 2, type: 'single' },
      { from: 0, to: 3, type: 'single' },
      { from: 0, to: 4, type: 'single' },
      { from: 1, to: 5, type: 'single' },
      { from: 1, to: 6, type: 'single' },
      { from: 1, to: 7, type: 'single' },
    ],
    attachmentPoint: 0,
  },

  // ===== Oxygen-containing Groups =====
  hydroxyl: {
    id: 'hydroxyl',
    name: 'Hydroxyl (-OH)',
    description: 'OH group, found in alcohols and carboxylic acids',
    atoms: [
      { symbol: 'O', position: { x: 0, y: 0 } },
      { symbol: 'H', position: { x: 30, y: 0 } },
    ],
    bonds: [{ from: 0, to: 1, type: 'single' }],
    attachmentPoint: 0,
  },

  carboxyl: {
    id: 'carboxyl',
    name: 'Carboxyl (-COOH)',
    description: 'COOH group, found in carboxylic acids',
    atoms: [
      { symbol: 'C', position: { x: 0, y: 0 } },
      { symbol: 'O', position: { x: 40, y: 0 } },
      { symbol: 'O', position: { x: -40, y: 0 } },
      { symbol: 'H', position: { x: -70, y: 0 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'double' },
      { from: 0, to: 2, type: 'single' },
      { from: 2, to: 3, type: 'single' },
    ],
    attachmentPoint: 0,
  },

  aldehyde: {
    id: 'aldehyde',
    name: 'Aldehyde (-CHO)',
    description: 'CHO group, found in aldehydes',
    atoms: [
      { symbol: 'C', position: { x: 0, y: 0 } },
      { symbol: 'O', position: { x: 40, y: 0 } },
      { symbol: 'H', position: { x: -30, y: 0 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'double' },
      { from: 0, to: 2, type: 'single' },
    ],
    attachmentPoint: 0,
  },

  ester: {
    id: 'ester',
    name: 'Ester (-COOR)',
    description: 'Ester group (R = alkyl group)',
    atoms: [
      { symbol: 'C', position: { x: 0, y: 0 } },
      { symbol: 'O', position: { x: 40, y: 0 } },
      { symbol: 'O', position: { x: -40, y: 0 } },
      { symbol: 'C', position: { x: -70, y: 0 } },
      { symbol: 'H', position: { x: -70, y: -25 } },
      { symbol: 'H', position: { x: -70, y: 25 } },
      { symbol: 'H', position: { x: -95, y: 0 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'double' },
      { from: 0, to: 2, type: 'single' },
      { from: 2, to: 3, type: 'single' },
      { from: 3, to: 4, type: 'single' },
      { from: 3, to: 5, type: 'single' },
      { from: 3, to: 6, type: 'single' },
    ],
    attachmentPoint: 0,
  },

  // ===== Nitrogen-containing Groups =====
  amino: {
    id: 'amino',
    name: 'Amino (-NH₂)',
    description: 'NH2 group, found in amines and amino acids',
    atoms: [
      { symbol: 'N', position: { x: 0, y: 0 } },
      { symbol: 'H', position: { x: -30, y: 0 } },
      { symbol: 'H', position: { x: 30, y: 0 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'single' },
      { from: 0, to: 2, type: 'single' },
    ],
    attachmentPoint: 0,
  },

  amide: {
    id: 'amide',
    name: 'Amide (-CONH₂)',
    description: 'CONH2 group, found in amides',
    atoms: [
      { symbol: 'C', position: { x: 0, y: 0 } },
      { symbol: 'O', position: { x: 40, y: 0 } },
      { symbol: 'N', position: { x: -40, y: 0 } },
      { symbol: 'H', position: { x: -70, y: 0 } },
      { symbol: 'H', position: { x: -40, y: -30 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'double' },
      { from: 0, to: 2, type: 'single' },
      { from: 2, to: 3, type: 'single' },
      { from: 2, to: 4, type: 'single' },
    ],
    attachmentPoint: 0,
  },

  nitrile: {
    id: 'nitrile',
    name: 'Nitrile (-C≡N)',
    description: 'C≡N group, found in nitriles',
    atoms: [
      { symbol: 'C', position: { x: 0, y: 0 } },
      { symbol: 'N', position: { x: 40, y: 0 } },
    ],
    bonds: [{ from: 0, to: 1, type: 'triple' }],
    attachmentPoint: 0,
  },

  // ===== Sulfur-containing Groups =====
  thiol: {
    id: 'thiol',
    name: 'Thiol (-SH)',
    description: 'SH group, found in thiols',
    atoms: [
      { symbol: 'S', position: { x: 0, y: 0 } },
      { symbol: 'H', position: { x: 30, y: 0 } },
    ],
    bonds: [{ from: 0, to: 1, type: 'single' }],
    attachmentPoint: 0,
  },

  sulfide: {
    id: 'sulfide',
    name: 'Sulfide (-S-)',
    description: 'S group (divalent sulfur)',
    atoms: [{ symbol: 'S', position: { x: 0, y: 0 } }],
    bonds: [],
    attachmentPoint: 0,
  },

  // ===== Phosphorus-containing Groups =====
  phosphate: {
    id: 'phosphate',
    name: 'Phosphate (-PO₄³⁻)',
    description: 'Phosphate group',
    atoms: [
      { symbol: 'P', position: { x: 0, y: 0 } },
      { symbol: 'O', position: { x: 40, y: 0 } },
      { symbol: 'O', position: { x: -40, y: 0 } },
      { symbol: 'O', position: { x: 0, y: 40 } },
      { symbol: 'O', position: { x: 0, y: -40 } },
    ],
    bonds: [
      { from: 0, to: 1, type: 'double' },
      { from: 0, to: 2, type: 'single' },
      { from: 0, to: 3, type: 'single' },
      { from: 0, to: 4, type: 'single' },
    ],
    attachmentPoint: 0,
  },
};

/**
 * Get functional group by ID
 */
export function getFunctionalGroup(id: string): FunctionalGroup | null {
  return FUNCTIONAL_GROUPS[id] || null;
}

/**
 * Get all functional group IDs
 */
export function getAllFunctionalGroupIds(): string[] {
  return Object.keys(FUNCTIONAL_GROUPS);
}

/**
 * Get all functional groups
 */
export function getAllFunctionalGroups(): FunctionalGroup[] {
  return Object.values(FUNCTIONAL_GROUPS);
}

/**
 * Group functional groups by category
 */
export function getFunctionalGroupsByCategory(): {
  hydrocarbons: FunctionalGroup[];
  oxygenContaining: FunctionalGroup[];
  nitrogenContaining: FunctionalGroup[];
  sulfurContaining: FunctionalGroup[];
  phosphorusContaining: FunctionalGroup[];
} {
  return {
    hydrocarbons: [
      FUNCTIONAL_GROUPS.methyl,
      FUNCTIONAL_GROUPS.ethyl,
    ],
    oxygenContaining: [
      FUNCTIONAL_GROUPS.hydroxyl,
      FUNCTIONAL_GROUPS.carboxyl,
      FUNCTIONAL_GROUPS.aldehyde,
      FUNCTIONAL_GROUPS.ester,
    ],
    nitrogenContaining: [
      FUNCTIONAL_GROUPS.amino,
      FUNCTIONAL_GROUPS.amide,
      FUNCTIONAL_GROUPS.nitrile,
    ],
    sulfurContaining: [
      FUNCTIONAL_GROUPS.thiol,
      FUNCTIONAL_GROUPS.sulfide,
    ],
    phosphorusContaining: [
      FUNCTIONAL_GROUPS.phosphate,
    ],
  };
}
