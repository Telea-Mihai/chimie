/**
 * Phase 3 Tests: Chemistry Algorithms (Naming & Validation)
 * Tests IUPAC naming engine and valence validation
 */

import {
  type Molecule,
  type MoleculeAtom,
  type MoleculeBond,
  calculateAtomValence,
  canAddBond,
  validateMoleculeValence,
  validateMoleculeCompletion,
  getRemainingValence,
  getValenceSummary,
} from './valenceValidator';
import { generateIUPACName } from './iupacNamer';

/**
 * Helper to create a test molecule
 */
function createMolecule(
  atoms: { id: string; symbol: string }[],
  bonds: { atomId1: string; atomId2: string; type: 'single' | 'double' | 'triple' }[]
): Molecule {
  return {
    atoms,
    bonds: bonds.map((b, i) => ({
      id: `bond-${i}`,
      ...b,
    })),
  };
}

/**
 * Test results tracking
 */
interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  actual?: string;
  expected?: string;
}

const results: TestResult[] = [];

/**
 * Assert a condition and log result
 */
function assert(
  testName: string,
  condition: boolean,
  actual?: string,
  expected?: string
): void {
  results.push({
    name: testName,
    passed: condition,
    actual,
    expected,
    error: condition ? undefined : `Assertion failed`,
  });
}

/**
 * VALENCE VALIDATION TESTS
 */

// Test 1: Ethane (C2H6) - valid structure
function testEthane() {
  const ethane = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
      { id: 'h5', symbol: 'H' },
      { id: 'h6', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h3', type: 'single' },
      { atomId1: 'c2', atomId2: 'h4', type: 'single' },
      { atomId1: 'c2', atomId2: 'h5', type: 'single' },
      { atomId1: 'c2', atomId2: 'h6', type: 'single' },
    ]
  );

  const validation = validateMoleculeValence(ethane);
  assert('Ethane: valence valid', validation.isValid);

  const c1Valence = calculateAtomValence('c1', ethane);
  assert('Ethane: carbon 1 valence = 4', c1Valence === 4, String(c1Valence), '4');

  const c1Remaining = getRemainingValence('c1', ethane);
  assert('Ethane: carbon 1 remaining = 0', c1Remaining === 0, String(c1Remaining), '0');
}

// Test 2: Methane (CH4) - valid structure
function testMethane() {
  const methane = createMolecule(
    [
      { id: 'c', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
    ],
    [
      { atomId1: 'c', atomId2: 'h1', type: 'single' },
      { atomId1: 'c', atomId2: 'h2', type: 'single' },
      { atomId1: 'c', atomId2: 'h3', type: 'single' },
      { atomId1: 'c', atomId2: 'h4', type: 'single' },
    ]
  );

  const validation = validateMoleculeValence(methane);
  assert('Methane: valence valid', validation.isValid);

  const cValence = calculateAtomValence('c', methane);
  assert('Methane: carbon valence = 4', cValence === 4, String(cValence), '4');
}

// Test 3: Ethene (C2H4) - double bond
function testEthene() {
  const ethene = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'double' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c2', atomId2: 'h3', type: 'single' },
      { atomId1: 'c2', atomId2: 'h4', type: 'single' },
    ]
  );

  const validation = validateMoleculeValence(ethene);
  assert('Ethene: valence valid', validation.isValid);

  const c1Valence = calculateAtomValence('c1', ethene);
  assert('Ethene: carbon 1 valence = 4', c1Valence === 4, String(c1Valence), '4');
}

// Test 4: Valence exceeded - invalid
function testValenceExceeded() {
  const invalid = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'triple' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
    ]
  );

  const validation = validateMoleculeValence(invalid);
  assert('Carbon exceeds valence: invalid', !validation.isValid);
  assert('Carbon exceeds valence: violations detected', validation.violations.length > 0, String(validation.violations.length), '>0');
}

// Test 5: Can add bond check
function testCanAddBond() {
  const partial = createMolecule(
    [
      { id: 'c', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
    ],
    [
      { atomId1: 'c', atomId2: 'h1', type: 'single' },
      { atomId1: 'c', atomId2: 'h2', type: 'single' },
    ]
  );

  const canAddSingle = canAddBond('c', 'single', partial);
  assert('Carbon can add single bond', canAddSingle);

  const canAddDouble = canAddBond('c', 'double', partial);
  assert('Carbon can add double bond', canAddDouble);

  const canAddTriple = canAddBond('c', 'triple', partial);
  assert('Carbon cannot add triple bond', !canAddTriple);
}

/**
 * IUPAC NAMING TESTS
 */

// Test 6: Ethane naming
function testEthaneNaming() {
  const ethane = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
      { id: 'h5', symbol: 'H' },
      { id: 'h6', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h3', type: 'single' },
      { atomId1: 'c2', atomId2: 'h4', type: 'single' },
      { atomId1: 'c2', atomId2: 'h5', type: 'single' },
      { atomId1: 'c2', atomId2: 'h6', type: 'single' },
    ]
  );

  const name = generateIUPACName(ethane);
  assert('Ethane: IUPAC name = ethane', name === 'ethane', name, 'ethane');
}

// Test 7: Propane naming
function testPropaneNaming() {
  const propane = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'c3', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
      { id: 'h5', symbol: 'H' },
      { id: 'h6', symbol: 'H' },
      { id: 'h7', symbol: 'H' },
      { id: 'h8', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c2', atomId2: 'c3', type: 'single' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h3', type: 'single' },
      { atomId1: 'c2', atomId2: 'h4', type: 'single' },
      { atomId1: 'c2', atomId2: 'h5', type: 'single' },
      { atomId1: 'c3', atomId2: 'h6', type: 'single' },
      { atomId1: 'c3', atomId2: 'h7', type: 'single' },
      { atomId1: 'c3', atomId2: 'h8', type: 'single' },
    ]
  );

  const name = generateIUPACName(propane);
  assert('Propane: IUPAC name = propane', name === 'propane', name, 'propane');
}

// Test 8: Ethene (alkene) naming
function testEthenNaming() {
  const ethene = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'double' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c2', atomId2: 'h3', type: 'single' },
      { atomId1: 'c2', atomId2: 'h4', type: 'single' },
    ]
  );

  const name = generateIUPACName(ethene);
  assert('Ethene: IUPAC name contains "ethene" or "ethane"', 
    name.includes('eth'), 
    name, 
    'contains "eth"'
  );
}

// Test 10: Ethyne (alkyne) naming
function testEthyneNaming() {
  const ethyne = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'triple' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c2', atomId2: 'h2', type: 'single' },
    ]
  );

  const name = generateIUPACName(ethyne);
  assert('Ethyne: IUPAC name = ethyne', name === 'ethyne', name, 'ethyne');
}

// Test 11: Disconnected carbons should not yield a normal single-fragment name
function testDisconnectedCarbonsNaming() {
  const disconnected = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c2', atomId2: 'h2', type: 'single' },
    ]
  );

  const name = generateIUPACName(disconnected);
  assert(
    'Disconnected carbons: returns fragment warning',
    name === '(multiple carbon fragments)',
    name,
    '(multiple carbon fragments)'
  );
}

// Test 12: Incomplete hydrocarbon should not be given a finalized alkane name
function testIncompleteHydrocarbonNaming() {
  const incomplete = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c2', atomId2: 'h3', type: 'single' },
    ]
  );

  const name = generateIUPACName(incomplete);
  assert(
    'C2H3 incomplete: returns incomplete structure warning',
    name === '(incomplete structure)',
    name,
    '(incomplete structure)'
  );
}

// Test 13: Thiol naming should include sulfur functional group in name
function testThiolNaming() {
  const propanethiol = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'c3', symbol: 'C' },
      { id: 's1', symbol: 'S' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
      { id: 'h5', symbol: 'H' },
      { id: 'h6', symbol: 'H' },
      { id: 'h7', symbol: 'H' },
      { id: 'h8', symbol: 'H' },
      { id: 'h9', symbol: 'H' },
      { id: 'h10', symbol: 'H' },
      { id: 'h11', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c2', atomId2: 'c3', type: 'single' },
      { atomId1: 'c1', atomId2: 's1', type: 'single' },
      { atomId1: 's1', atomId2: 'h1', type: 'single' },
      { atomId1: 's1', atomId2: 'h2', type: 'single' },
      { atomId1: 's1', atomId2: 'h11', type: 'single' },
      { atomId1: 'c1', atomId2: 'h3', type: 'single' },
      { atomId1: 'c1', atomId2: 'h4', type: 'single' },
      { atomId1: 'c2', atomId2: 'h5', type: 'single' },
      { atomId1: 'c2', atomId2: 'h6', type: 'single' },
      { atomId1: 'c3', atomId2: 'h7', type: 'single' },
      { atomId1: 'c3', atomId2: 'h8', type: 'single' },
      { atomId1: 'c3', atomId2: 'h9', type: 'single' },
      { atomId1: 'c1', atomId2: 'h10', type: 'single' },
    ]
  );

  const name = generateIUPACName(propanethiol);
  assert(
    'Propanethiol: IUPAC name includes thiol',
    name.includes('thiol'),
    name,
    'contains "thiol"'
  );
}

// Test 14: Sulfur-containing non-thiol structures should not be named as plain hydrocarbons
function testUnsupportedSulfurNaming() {
  const sulfurMolecule = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'c3', symbol: 'C' },
      { id: 'c4', symbol: 'C' },
      { id: 's1', symbol: 'S' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
      { id: 'h5', symbol: 'H' },
      { id: 'h6', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c2', atomId2: 'c3', type: 'single' },
      { atomId1: 'c3', atomId2: 'c4', type: 'single' },
      { atomId1: 'c1', atomId2: 's1', type: 'single' },
      { atomId1: 'c2', atomId2: 's1', type: 'single' },
      { atomId1: 'c3', atomId2: 's1', type: 'single' },
      { atomId1: 'c4', atomId2: 's1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c2', atomId2: 'h3', type: 'single' },
      { atomId1: 'c3', atomId2: 'h4', type: 'single' },
      { atomId1: 'c4', atomId2: 'h5', type: 'single' },
      { atomId1: 'c4', atomId2: 'h6', type: 'single' },
    ]
  );

  const name = generateIUPACName(sulfurMolecule);
  assert(
    'Unsupported sulfur: returns sulfur-containing structure warning',
    name === '(sulfur-containing structure)',
    name,
    '(sulfur-containing structure)'
  );
}

// Test 9: Valence summary
function testValenceSummary() {
  const ethane = createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
      { id: 'h5', symbol: 'H' },
      { id: 'h6', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h3', type: 'single' },
      { atomId1: 'c2', atomId2: 'h4', type: 'single' },
      { atomId1: 'c2', atomId2: 'h5', type: 'single' },
      { atomId1: 'c2', atomId2: 'h6', type: 'single' },
    ]
  );

  const summary = getValenceSummary(ethane);
  
  const c1Summary = summary.find((s) => s.atomId === 'c1');
  assert('Valence summary: C1 current = 4', c1Summary?.current === 4, String(c1Summary?.current), '4');
  assert('Valence summary: C1 remaining = 0', c1Summary?.remaining === 0, String(c1Summary?.remaining), '0');

  const h1Summary = summary.find((s) => s.atomId === 'h1');
  assert('Valence summary: H1 current = 1', h1Summary?.current === 1, String(h1Summary?.current), '1');
  assert('Valence summary: H1 remaining = 0', h1Summary?.remaining === 0, String(h1Summary?.remaining), '0');
}

/**
 * Run all tests
 */
export function runPhase3Tests(): void {
  testEthane();
  testMethane();
  testEthene();
  testValenceExceeded();
  testCanAddBond();
  testEthaneNaming();
  testPropaneNaming();
  testEthenNaming();
  testEthyneNaming();
  testDisconnectedCarbonsNaming();
  testIncompleteHydrocarbonNaming();
  testThiolNaming();
  testUnsupportedSulfurNaming();
  testValenceSummary();

  // Print results
  console.log('\n=== PHASE 3: CHEMISTRY ALGORITHMS TESTS ===\n');

  let passed = 0;
  let failed = 0;

  for (const result of results) {
    if (result.passed) {
      console.log(`✓ ${result.name}`);
      passed++;
    } else {
      console.log(`✗ ${result.name}`);
      if (result.actual !== undefined && result.expected !== undefined) {
        console.log(`  Expected: ${result.expected}, Got: ${result.actual}`);
      }
      failed++;
    }
  }

  console.log(`\nResults: ${passed} passed, ${failed} failed out of ${results.length} tests\n`);

  if (failed === 0) {
    console.log('🎉 All Phase 3 tests passed!');
  }
}

/**
 * Export test molecules for reference
 */
export const testMolecules = {
  ethane: createMolecule(
    [
      { id: 'c1', symbol: 'C' },
      { id: 'c2', symbol: 'C' },
      { id: 'h1', symbol: 'H' },
      { id: 'h2', symbol: 'H' },
      { id: 'h3', symbol: 'H' },
      { id: 'h4', symbol: 'H' },
      { id: 'h5', symbol: 'H' },
      { id: 'h6', symbol: 'H' },
    ],
    [
      { atomId1: 'c1', atomId2: 'c2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h1', type: 'single' },
      { atomId1: 'c1', atomId2: 'h2', type: 'single' },
      { atomId1: 'c1', atomId2: 'h3', type: 'single' },
      { atomId1: 'c2', atomId2: 'h4', type: 'single' },
      { atomId1: 'c2', atomId2: 'h5', type: 'single' },
      { atomId1: 'c2', atomId2: 'h6', type: 'single' },
    ]
  ),
};
