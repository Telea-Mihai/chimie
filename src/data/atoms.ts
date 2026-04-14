/**
 * Atomic element definitions with chemistry properties
 * Includes: atomic number, atomic mass, valence, color (for visualization)
 */

export interface AtomDefinition {
  symbol: string;
  name: string;
  atomicNumber: number;
  atomicMass: number; // in g/mol
  maxValence: number;
  color: string; // hex color for canvas rendering
  commonValences: number[]; // common oxidation states for this atom
}

export const ATOMS: Record<string, AtomDefinition> = {
  H: {
    symbol: 'H',
    name: 'Hydrogen',
    atomicNumber: 1,
    atomicMass: 1.008,
    maxValence: 1,
    color: '#FFFFFF', // white
    commonValences: [1],
  },
  C: {
    symbol: 'C',
    name: 'Carbon',
    atomicNumber: 6,
    atomicMass: 12.011,
    maxValence: 4,
    color: '#909090', // gray
    commonValences: [4],
  },
  N: {
    symbol: 'N',
    name: 'Nitrogen',
    atomicNumber: 7,
    atomicMass: 14.007,
    maxValence: 3,
    color: '#3050F8', // blue
    commonValences: [3, 5],
  },
  O: {
    symbol: 'O',
    name: 'Oxygen',
    atomicNumber: 8,
    atomicMass: 15.999,
    maxValence: 2,
    color: '#FF0D0D', // red
    commonValences: [2],
  },
  S: {
    symbol: 'S',
    name: 'Sulfur',
    atomicNumber: 16,
    atomicMass: 32.065,
    maxValence: 4,
    color: '#FFFF30', // yellow
    commonValences: [2, 4, 6],
  },
  P: {
    symbol: 'P',
    name: 'Phosphorus',
    atomicNumber: 15,
    atomicMass: 30.974,
    maxValence: 5,
    color: '#FF7F00', // orange
    commonValences: [3, 5],
  },
};

/**
 * Get atom definition by symbol
 */
export function getAtom(symbol: string): AtomDefinition | null {
  return ATOMS[symbol] || null;
}

/**
 * Get all available atom symbols
 */
export function getAllAtomSymbols(): string[] {
  return Object.keys(ATOMS);
}

/**
 * Validate if an atom symbol exists
 */
export function isValidAtom(symbol: string): boolean {
  return symbol in ATOMS;
}
