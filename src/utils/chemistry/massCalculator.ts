/**
 * Calculate molar mass of molecules
 * Uses atomic masses from atoms.ts
 */

import { getAtom } from '@/data/atoms';

interface AtomCount {
  [symbol: string]: number;
}

/**
 * Calculate molar mass from atom counts
 * @param atomCounts Object mapping atom symbols to counts
 * @returns Molar mass in g/mol
 */
export function calculateMolarMass(atomCounts: AtomCount): number {
  let totalMass = 0;

  for (const [symbol, count] of Object.entries(atomCounts)) {
    const atom = getAtom(symbol);
    if (!atom) {
      throw new Error(`Unknown atom: ${symbol}`);
    }
    totalMass += atom.atomicMass * count;
  }

  return totalMass;
}

/**
 * Calculate molar mass from array of atom symbols
 * @param atomSymbols Array of atom symbols
 * @returns Molar mass in g/mol
 */
export function calculateMolarMassFromSymbols(
  atomSymbols: string[]
): number {
  const counts: AtomCount = {};

  for (const symbol of atomSymbols) {
    counts[symbol] = (counts[symbol] || 0) + 1;
  }

  return calculateMolarMass(counts);
}

/**
 * Calculate molar mass from formula string
 * @param formula Formula string (e.g., 'C2H6O')
 * @returns Molar mass in g/mol
 */
export function calculateMolarMassFromFormula(formula: string): number {
  const counts: AtomCount = {};
  let i = 0;

  while (i < formula.length) {
    // Read element symbol
    let symbol = formula[i];
    i++;

    if (i < formula.length && formula[i] === formula[i].toLowerCase()) {
      symbol += formula[i];
      i++;
    }

    // Read number
    let numberStr = '';
    while (i < formula.length && formula[i] >= '0' && formula[i] <= '9') {
      numberStr += formula[i];
      i++;
    }

    const count = numberStr ? parseInt(numberStr, 10) : 1;
    counts[symbol] = (counts[symbol] || 0) + count;
  }

  return calculateMolarMass(counts);
}

/**
 * Format molar mass for display (rounded to 3 decimal places)
 * @param mass Molar mass in g/mol
 * @returns Formatted string (e.g., '46.068 g/mol')
 */
export function formatMolarMass(mass: number): string {
  return `${mass.toFixed(3)} g/mol`;
}

/**
 * Get atomic mass for a specific element
 * @param symbol Atom symbol
 * @returns Atomic mass in g/mol, or null if unknown
 */
export function getAtomicMass(symbol: string): number | null {
  const atom = getAtom(symbol);
  return atom ? atom.atomicMass : null;
}
