/**
 * Phase 1 Testing & Validation
 * Demonstrates all data layer functionality:
 * - Atom definitions and properties
 * - Bond types
 * - Functional group library
 * - Formula calculation
 * - Molar mass calculation
 */

import { ATOMS, getAllAtomSymbols, getAtom } from '@/data/atoms';
import { BOND_TYPES, getAllBondTypes, getBond } from '@/data/bonds';
import {
  getFunctionalGroup,
  getAllFunctionalGroups,
  getFunctionalGroupsByCategory,
} from '@/data/functionalGroups';
import {
  countAtoms,
  generateFormula,
  generateFormulaHTML,
  parseFormula,
  getTotalAtomCount,
} from '@/utils/chemistry/formulaCalculator';
import {
  calculateMolarMass,
  calculateMolarMassFromFormula,
  formatMolarMass,
} from '@/utils/chemistry/massCalculator';

/**
 * Validate test cases for known compounds
 */
export function runPhase1Tests() {
  console.log('=== Phase 1: Chemistry Data Foundation Tests ===\n');

  // Test 1: Atom definitions
  console.log('Test 1: Atom Definitions');
  console.log(`Available atoms: ${getAllAtomSymbols().join(', ')}`);
  const carbon = getAtom('C');
  console.log(`Carbon: ${carbon?.name}, Mass: ${carbon?.atomicMass}, Max Valence: ${carbon?.maxValence}`);
  console.log('✓ Atoms loaded\n');

  // Test 2: Bond types
  console.log('Test 2: Bond Types');
  console.log(`Available bonds: ${getAllBondTypes().join(', ')}`);
  const doubleBond = getBond('double');
  console.log(`Double bond: ${doubleBond?.name}, Electron pairs: ${doubleBond?.electronPairs}`);
  console.log('✓ Bonds loaded\n');

  // Test 3: Functional groups
  console.log('Test 3: Functional Groups');
  const groups = getAllFunctionalGroups();
  console.log(`Total functional groups: ${groups.length}`);
  const methyl = getFunctionalGroup('methyl');
  console.log(`Example - Methyl: ${methyl?.description}, Atoms: ${methyl?.atoms.length}, Bonds: ${methyl?.bonds.length}`);
  console.log('✓ Functional groups loaded\n');

  // Test 4: Formula calculation - ethane (C₂H₆)
  console.log('Test 4: Formula Calculation - Ethane (C₂H₆)');
  const ethaneAtoms = ['C', 'C', 'H', 'H', 'H', 'H', 'H', 'H'];
  const ethaneCounts = countAtoms(ethaneAtoms);
  const ethaneFormula = generateFormula(ethaneCounts);
  console.log(`Atoms: ${ethaneAtoms.join(', ')}`);
  console.log(`Formula: ${ethaneFormula}`);
  console.log(`Expected: C2H6 | Got: ${ethaneFormula} | ${ethaneFormula === 'C2H6' ? '✓' : '✗'}\n`);

  // Test 5: Formula calculation - methanol (CH₃OH)
  console.log('Test 5: Formula Calculation - Methanol (CH₃OH)');
  const methanolAtoms = ['C', 'H', 'H', 'H', 'O', 'H'];
  const methanolCounts = countAtoms(methanolAtoms);
  const methanolFormula = generateFormula(methanolCounts);
  console.log(`Atoms: ${methanolAtoms.join(', ')}`);
  console.log(`Formula: ${methanolFormula}`);
  console.log(`Expected: CH4O | Got: ${methanolFormula} | ${methanolFormula === 'CH4O' ? '✓' : '✗'}\n`);

  // Test 6: Formula calculation - ethanol (C₂H₅OH)
  console.log('Test 6: Formula Calculation - Ethanol (C₂H₅OH)');
  const ethanolAtoms = ['C', 'C', 'H', 'H', 'H', 'H', 'H', 'O', 'H'];
  const ethanolCounts = countAtoms(ethanolAtoms);
  const ethanolFormula = generateFormula(ethanolCounts);
  console.log(`Atoms: ${ethanolAtoms.join(', ')}`);
  console.log(`Formula: ${ethanolFormula}`);
  console.log(`Expected: C2H6O | Got: ${ethanolFormula} | ${ethanolFormula === 'C2H6O' ? '✓' : '✗'}\n`);

  // Test 7: Formula calculation - acetic acid (CH₃COOH)
  console.log('Test 7: Formula Calculation - Acetic Acid (CH₃COOH)');
  const aceticAcidAtoms = ['C', 'C', 'H', 'H', 'H', 'O', 'O', 'H'];
  const aceticAcidCounts = countAtoms(aceticAcidAtoms);
  const aceticAcidFormula = generateFormula(aceticAcidCounts);
  console.log(`Atoms: ${aceticAcidAtoms.join(', ')}`);
  console.log(`Formula: ${aceticAcidFormula}`);
  console.log(`Expected: C2H4O2 | Got: ${aceticAcidFormula} | ${aceticAcidFormula === 'C2H4O2' ? '✓' : '✗'}\n`);

  // Test 8: Parse formula (reverse operation)
  console.log('Test 8: Parse Formula');
  const parsed = parseFormula('C3H8O2');
  console.log(`Parsed C3H8O2:`);
  console.log(`  C: ${parsed['C']} (expected 3) | ${parsed['C'] === 3 ? '✓' : '✗'}`);
  console.log(`  H: ${parsed['H']} (expected 8) | ${parsed['H'] === 8 ? '✓' : '✗'}`);
  console.log(`  O: ${parsed['O']} (expected 2) | ${parsed['O'] === 2 ? '✓' : '✗'}\n`);

  // Test 9: Molar mass - ethane (C₂H₆)
  console.log('Test 9: Molar Mass Calculation - Ethane (C₂H₆)');
  const ethaneMass = calculateMolarMass(ethaneCounts);
  const ethaneExpected = 12.011 * 2 + 1.008 * 6; // ~30.070
  console.log(`Calculated: ${formatMolarMass(ethaneMass)}`);
  console.log(`Expected: ~30.070 g/mol`);
  console.log(`Match: ${Math.abs(ethaneMass - ethaneExpected) < 0.01 ? '✓' : '✗'}\n`);

  // Test 10: Molar mass - methanol (CH₃OH)
  console.log('Test 10: Molar Mass Calculation - Methanol (CH₃OH)');
  const methanolMass = calculateMolarMass(methanolCounts);
  const methanolExpected = 12.011 + 1.008 * 4 + 15.999; // ~32.042
  console.log(`Calculated: ${formatMolarMass(methanolMass)}`);
  console.log(`Expected: ~32.042 g/mol`);
  console.log(`Match: ${Math.abs(methanolMass - methanolExpected) < 0.01 ? '✓' : '✗'}\n`);

  // Test 11: Molar mass - ethanol (C₂H₅OH)
  console.log('Test 11: Molar Mass Calculation - Ethanol (C₂H₅OH)');
  const ethanolMass = calculateMolarMass(ethanolCounts);
  const ethanolExpected = 12.011 * 2 + 1.008 * 6 + 15.999; // ~46.068
  console.log(`Calculated: ${formatMolarMass(ethanolMass)}`);
  console.log(`Expected: ~46.068 g/mol`);
  console.log(`Match: ${Math.abs(ethanolMass - ethanolExpected) < 0.01 ? '✓' : '✗'}\n`);

  // Test 12: Molar mass - acetic acid (CH₃COOH)
  console.log('Test 12: Molar Mass Calculation - Acetic Acid (CH₃COOH)');
  const aceticAcidMass = calculateMolarMass(aceticAcidCounts);
  const aceticAcidExpected = 12.011 * 2 + 1.008 * 4 + 15.999 * 2; // ~60.052
  console.log(`Calculated: ${formatMolarMass(aceticAcidMass)}`);
  console.log(`Expected: ~60.052 g/mol`);
  console.log(`Match: ${Math.abs(aceticAcidMass - aceticAcidExpected) < 0.01 ? '✓' : '✗'}\n`);

  // Test 13: Molar mass from formula string (shorthand)
  console.log('Test 13: Molar Mass from Formula String');
  const mass1 = calculateMolarMassFromFormula('C2H6O');
  console.log(`Ethanol (C2H6O): ${formatMolarMass(mass1)}`);
  const mass2 = calculateMolarMassFromFormula('CH3COOH');
  console.log(`Acetic Acid (CH3COOH): ${formatMolarMass(mass2)}\n`);

  // Test 14: Functional group categorization
  console.log('Test 14: Functional Group Categorization');
  const categorized = getFunctionalGroupsByCategory();
  console.log(`Hydrocarbons: ${categorized.hydrocarbons.length}`);
  console.log(`Oxygen-containing: ${categorized.oxygenContaining.length}`);
  console.log(`Nitrogen-containing: ${categorized.nitrogenContaining.length}`);
  console.log(`Sulfur-containing: ${categorized.sulfurContaining.length}`);
  console.log(`Phosphorus-containing: ${categorized.phosphorusContaining.length}\n`);

  // Test 15: Formula HTML generation
  console.log('Test 15: Formula HTML Generation');
  const html = generateFormulaHTML('C2H6O');
  console.log(`Formula: C2H6O`);
  console.log(`HTML: ${html}\n`);

  // Test 16: Total atom count
  console.log('Test 16: Total Atom Count');
  const totalCount = getTotalAtomCount(ethanolFormula);
  console.log(`Ethanol (${ethanolFormula}): ${totalCount} atoms (expected 9)`);
  console.log(`Match: ${totalCount === 9 ? '✓' : '✗'}\n`);

  console.log('=== All Phase 1 Tests Complete ===');
}

// Export test data for reference
export const testCompounds = {
  ethane: {
    formula: 'C2H6',
    atoms: ['C', 'C', 'H', 'H', 'H', 'H', 'H', 'H'],
    expectedMass: 30.070,
  },
  ethanol: {
    formula: 'C2H6O',
    atoms: ['C', 'C', 'H', 'H', 'H', 'H', 'H', 'O', 'H'],
    expectedMass: 46.068,
  },
  methanol: {
    formula: 'CH4O',
    atoms: ['C', 'H', 'H', 'H', 'O', 'H'],
    expectedMass: 32.042,
  },
  aceticAcid: {
    formula: 'C2H4O2',
    atoms: ['C', 'C', 'H', 'H', 'H', 'O', 'O', 'H'],
    expectedMass: 60.052,
  },
};
