/**
 * Valence validation for molecules
 * Ensures atoms do not exceed their maximum valence (electron pairs)
 * Used to prevent invalid bonding during molecule construction
 */

import { getAtom, type AtomDefinition } from '../../data/atoms';
import { getElectronPairs, type BondType } from '../../data/bonds';

/**
 * Represents an atom in a molecule with its connections
 */
export interface MoleculeAtom {
  id: string;
  symbol: string;
  position?: { x: number; y: number };
}

/**
 * Represents a bond between two atoms
 */
export interface MoleculeBond {
  id: string;
  atomId1: string;
  atomId2: string;
  type: BondType;
}

/**
 * Represents a complete molecule
 */
export interface Molecule {
  atoms: MoleculeAtom[];
  bonds: MoleculeBond[];
}

/**
 * Result of valence validation
 */
export interface ValenceValidationResult {
  isValid: boolean;
  violations: ValenceViolation[];
}

/**
 * Individual valence violation
 */
export interface ValenceViolation {
  atomId: string;
  atomSymbol: string;
  currentValence: number;
  maxValence: number;
  message: string;
}

/**
 * Calculate the current valence (electron pairs) used by an atom
 * @param atomId The atom to check
 * @param molecule The molecule containing the atom
 * @returns Number of electron pairs used
 */
export function calculateAtomValence(
  atomId: string,
  molecule: Molecule
): number {
  let valenceUsed = 0;

  // Find all bonds connected to this atom
  for (const bond of molecule.bonds) {
    if (bond.atomId1 === atomId || bond.atomId2 === atomId) {
      // Add electron pairs from this bond
      valenceUsed += getElectronPairs(bond.type);
    }
  }

  return valenceUsed;
}

/**
 * Get the maximum valence for an atom symbol
 * @param symbol Atom symbol (e.g., 'C', 'O')
 * @returns Maximum valence, or 0 if atom not found
 */
export function getMaxValence(symbol: string): number {
  const atom = getAtom(symbol);
  return atom?.maxValence || 0;
}

/**
 * Get remaining valence (unused electron pairs) for an atom
 * @param atomId The atom to check
 * @param molecule The molecule containing the atom
 * @returns Remaining valence that can be used
 */
export function getRemainingValence(
  atomId: string,
  molecule: Molecule
): number | null {
  // Find the atom
  const atom = molecule.atoms.find((a) => a.id === atomId);
  if (!atom) return null;

  const maxValence = getMaxValence(atom.symbol);
  const currentValence = calculateAtomValence(atomId, molecule);

  return Math.max(0, maxValence - currentValence);
}

/**
 * Check if an atom can accept a new bond of given type
 * @param atomId The atom to check
 * @param bondType The type of bond to add
 * @param molecule The molecule containing the atom
 * @returns true if the bond can be added, false otherwise
 */
export function canAddBond(
  atomId: string,
  bondType: BondType,
  molecule: Molecule
): boolean {
  const remaining = getRemainingValence(atomId, molecule);
  if (remaining === null) return false;

  const electronPairsNeeded = getElectronPairs(bondType);
  return remaining >= electronPairsNeeded;
}

/**
 * Check if both atoms can form a bond of the specified type
 * @param atomId1 First atom
 * @param atomId2 Second atom
 * @param bondType Type of bond to create
 * @param molecule The molecule containing the atoms
 * @returns true if both atoms can form this bond
 */
export function canFormBond(
  atomId1: string,
  atomId2: string,
  bondType: BondType,
  molecule: Molecule
): boolean {
  return (
    canAddBond(atomId1, bondType, molecule) &&
    canAddBond(atomId2, bondType, molecule)
  );
}

/**
 * Validate an entire molecule for valence violations
 * @param molecule The molecule to validate
 * @returns Validation result with list of violations
 */
export function validateMoleculeValence(
  molecule: Molecule
): ValenceValidationResult {
  const violations: ValenceViolation[] = [];

  for (const atom of molecule.atoms) {
    const maxValence = getMaxValence(atom.symbol);
    const currentValence = calculateAtomValence(atom.id, molecule);

    if (currentValence > maxValence) {
      violations.push({
        atomId: atom.id,
        atomSymbol: atom.symbol,
        currentValence,
        maxValence,
        message: `${atom.symbol} exceeds maximum valence: ${currentValence} > ${maxValence}`,
      });
    }
  }

  return {
    isValid: violations.length === 0,
    violations,
  };
}

/**
 * Check if a molecule has complete valences (no atom is missing bonds)
 * Useful for checking if a molecule is ready for use
 * @param molecule The molecule to check
 * @returns Validation result with incomplete atoms
 */
export function validateMoleculeCompletion(
  molecule: Molecule
): ValenceValidationResult {
  const violations: ValenceViolation[] = [];

  for (const atom of molecule.atoms) {
    const maxValence = getMaxValence(atom.symbol);
    const currentValence = calculateAtomValence(atom.id, molecule);

    // Check if this atom still has unused valence
    if (currentValence < maxValence) {
      // Exception: Hydrogen with maxValence of 1 and currentValence of 0 is incomplete
      // But other atoms might have valid incomplete states in some cases
      violations.push({
        atomId: atom.id,
        atomSymbol: atom.symbol,
        currentValence,
        maxValence,
        message: `${atom.symbol} has unused valence: ${currentValence}/${maxValence}`,
      });
    }
  }

  return {
    isValid: violations.length === 0,
    violations,
  };
}

/**
 * Get a summary of valence usage for all atoms in a molecule
 * Useful for debugging and understanding molecule structure
 */
export function getValenceSummary(
  molecule: Molecule
): Array<{
  atomId: string;
  symbol: string;
  current: number;
  max: number;
  remaining: number;
}> {
  return molecule.atoms.map((atom) => {
    const maxVal = getMaxValence(atom.symbol);
    const currentVal = calculateAtomValence(atom.id, molecule);
    return {
      atomId: atom.id,
      symbol: atom.symbol,
      current: currentVal,
      max: maxVal,
      remaining: Math.max(0, maxVal - currentVal),
    };
  });
}
