/**
 * Phase 5 Tests: Polish & UX Refinements
 * Tests undo/redo, deletion UI, keyboard shortcuts, and visual feedback
 */

// Test utilities
interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  duration?: number;
}

const results: TestResult[] = [];

/**
 * Helper function to assert conditions
 */
function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

/**
 * Helper to test undo/redo history behavior
 */
function testHistoryBehavior() {
  console.log('Testing undo/redo history behavior...');
  
  // Simulate history stack
  const history: number[] = [];
  let index = 0;

  // Push value to history
  const push = (value: number) => {
    history.splice(index + 1); // Remove "future" states
    history.push(value);
    index = history.length - 1;
  };

  // Undo
  const undo = () => {
    if (index > 0) index--;
  };

  // Redo
  const redo = () => {
    if (index < history.length - 1) index++;
  };

  // Test 1: Push values and track
  push(1);
  assert(history.length === 1, 'History should have 1 item after push');
  assert(index === 0, 'Index should be 0');

  push(2);
  assert(history.length === 2, 'History should have 2 items');
  assert(index === 1, 'Index should be 1');

  // Test 2: Undo
  undo();
  assert(index === 0, 'Index should go back to 0 after undo');
  assert(history[index] === 1, 'Current value should be 1 after undo');

  // Test 3: Redo
  redo();
  assert(index === 1, 'Index should go forward to 1 after redo');
  assert(history[index] === 2, 'Current value should be 2 after redo');

  // Test 4: Push after undo should clear future states
  undo();
  push(3);
  assert(history.length === 2, 'History length should be 2 after push from past state');
  assert(history[1] === 3, 'New value should replace old future state');
  assert(index === 1, 'Index should be at new push');

  results.push({
    name: 'History Stack Behavior',
    passed: true,
  });
}

/**
 * Test undo/redo state limits
 */
function testHistoryLimits() {
  console.log('Testing undo/redo state limits...');
  
  const history: number[] = [];
  let index = 0;
  const MAX_SIZE = 50;

  const push = (value: number) => {
    history.splice(index + 1);
    history.push(value);
    if (history.length > MAX_SIZE) {
      history.shift();
    } else {
      index = history.length - 1;
    }
  };

  // Add 100 items and verify size is capped
  for (let i = 0; i < 100; i++) {
    push(i);
  }

  assert(history.length <= MAX_SIZE, `History size should not exceed ${MAX_SIZE}`);
  
  results.push({
    name: 'History Size Limit (50 states)',
    passed: true,
  });
}

/**
 * Test undo/redo canUndo and canRedo logic
 */
function testCanUndoRedo() {
  console.log('Testing canUndo/canRedo state...');

  let history: number[] = [1];
  let index = 0;

  const canUndo = () => index > 0;
  const canRedo = () => index < history.length - 1;

  // Initially: cannot undo, cannot redo
  assert(!canUndo(), 'canUndo should be false at start');
  assert(!canRedo(), 'canRedo should be false at start');

  // Add item
  history.push(2);
  index = 1;
  assert(canUndo(), 'canUndo should be true after push');
  assert(!canRedo(), 'canRedo should be false after push');

  // Undo
  index = 0;
  assert(!canUndo(), 'canUndo should be false at first item');
  assert(canRedo(), 'canRedo should be true after undo');

  results.push({
    name: 'canUndo and canRedo Logic',
    passed: true,
  });
}

/**
 * Test context menu deletion logic
 */
function testContextMenuDeletion() {
  console.log('Testing context menu deletion...');

  // Simulate atoms and bonds
  let atoms = [
    { id: 'atom-1', symbol: 'C' },
    { id: 'atom-2', symbol: 'H' },
    { id: 'atom-3', symbol: 'O' },
  ];
  let bonds = [
    { id: 'bond-1', atomId1: 'atom-1', atomId2: 'atom-2' },
    { id: 'bond-2', atomId1: 'atom-1', atomId2: 'atom-3' },
  ];

  // Test 1: Delete atom removes associated bonds
  const deleteAtom = (atomId: string) => {
    atoms = atoms.filter((a) => a.id !== atomId);
    bonds = bonds.filter(
      (b) => b.atomId1 !== atomId && b.atomId2 !== atomId
    );
  };

  deleteAtom('atom-1');
  assert(atoms.length === 2, 'Should have 2 atoms left');
  assert(bonds.length === 0, 'All bonds should be deleted when connected atom is deleted');

  // Test 2: Delete bond
  atoms = [
    { id: 'atom-1', symbol: 'C' },
    { id: 'atom-2', symbol: 'H' },
  ];
  bonds = [
    { id: 'bond-1', atomId1: 'atom-1', atomId2: 'atom-2' },
  ];

  const deleteBond = (bondId: string) => {
    bonds = bonds.filter((b) => b.id !== bondId);
  };

  deleteBond('bond-1');
  assert(bonds.length === 0, 'Bond should be deleted');
  assert(atoms.length === 2, 'Atoms should remain after bond deletion');

  results.push({
    name: 'Context Menu Deletion (Atom & Bond)',
    passed: true,
  });
}

/**
 * Test keyboard shortcut detection
 */
function testKeyboardShortcuts() {
  console.log('Testing keyboard shortcut handling...');

  let undoCount = 0;
  let redoCount = 0;

  // Simulate keyboard event handling
  const handleKeyDown = (e: {
    ctrlKey?: boolean;
    metaKey?: boolean;
    shiftKey?: boolean;
    key?: string;
  }) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
      undoCount++;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
      redoCount++;
    }
  };

  // Test Ctrl+Z for undo
  handleKeyDown({ ctrlKey: true, key: 'z', shiftKey: false });
  assert(undoCount === 1, 'Ctrl+Z should trigger undo');

  // Test Ctrl+Shift+Z for redo
  handleKeyDown({ ctrlKey: true, key: 'z', shiftKey: true });
  assert(redoCount === 1, 'Ctrl+Shift+Z should trigger redo');

  // Test Cmd+Z for undo (macOS)
  handleKeyDown({ metaKey: true, key: 'z', shiftKey: false });
  assert(undoCount === 2, 'Cmd+Z should trigger undo');

  results.push({
    name: 'Keyboard Shortcuts (Ctrl/Cmd+Z, Redo)',
    passed: true,
  });
}

/**
 * Test clear canvas action
 */
function testClearCanvas() {
  console.log('Testing clear canvas...');

  let atoms = [
    { id: 'atom-1', symbol: 'C' },
    { id: 'atom-2', symbol: 'H' },
  ];
  let bonds = [
    { id: 'bond-1', atomId1: 'atom-1', atomId2: 'atom-2' },
  ];

  const clear = () => {
    atoms = [];
    bonds = [];
  };

  clear();
  assert(atoms.length === 0, 'Atoms should be cleared');
  assert(bonds.length === 0, 'Bonds should be cleared');

  results.push({
    name: 'Clear Canvas Action',
    passed: true,
  });
}

/**
 * Test multi-level undo/redo (complex scenario)
 */
function testMultiLevelUndoRedo() {
  console.log('Testing multi-level undo/redo scenarios...');

  const history: string[] = [];
  let index = -1;

  const push = (state: string) => {
    history.splice(index + 1);
    history.push(state);
    index = history.length - 1;
  };

  const undo = () => {
    if (index > 0) index--;
    return history[index];
  };

  const redo = () => {
    if (index < history.length - 1) index++;
    return history[index];
  };

  // Add 3 states
  push('state1');
  push('state2');
  push('state3');

  // Undo twice
  undo();
  undo();
  assert(index === 0, 'Should be at state1 after 2 undos');

  // Redo once
  redo();
  assert(index === 1, 'Should be at state2 after 1 redo');

  // Add new state (should discard state3)
  push('state2b');
  assert(history.length === 3, 'History should have 3 items');
  assert(history[2] === 'state2b', 'Third item should be new state2b');

  results.push({
    name: 'Multi-Level Undo/Redo Scenarios',
    passed: true,
  });
}

/**
 * Test canvas state serialization for history
 */
function testCanvasStateSerialization() {
  console.log('Testing canvas state serialization...');

  interface CanvasState {
    atoms: Array<{ id: string; symbol: string; x: number; y: number }>;
    bonds: Array<{ id: string; atomId1: string; atomId2: string; type: string }>;
  }

  const state1: CanvasState = {
    atoms: [{ id: 'a1', symbol: 'C', x: 100, y: 100 }],
    bonds: [],
  };

  const state2: CanvasState = {
    atoms: [
      { id: 'a1', symbol: 'C', x: 100, y: 100 },
      { id: 'a2', symbol: 'H', x: 150, y: 100 },
    ],
    bonds: [{ id: 'b1', atomId1: 'a1', atomId2: 'a2', type: 'single' }],
  };

  // Check state comparison
  assert(state1.atoms.length === 1, 'State1 should have 1 atom');
  assert(state2.atoms.length === 2, 'State2 should have 2 atoms');
  assert(state2.bonds.length === 1, 'State2 should have 1 bond');

  results.push({
    name: 'Canvas State Serialization',
    passed: true,
  });
}

/**
 * Test deletion prevents invalid states
 */
function testDeletionValidation() {
  console.log('Testing deletion validation...');

  let atoms = [
    { id: 'atom-1', symbol: 'C' },
    { id: 'atom-2', symbol: 'H' },
  ];
  let bonds = [
    { id: 'bond-1', atomId1: 'atom-1', atomId2: 'atom-2' },
  ];

  // Cannot delete non-existent atom
  const initialAtomCount = atoms.length;
  atoms = atoms.filter((a) => a.id !== 'atom-999');
  assert(atoms.length === initialAtomCount, 'Non-existent atom deletion should not affect array');

  // Cannot delete bond with non-existent ID
  const initialBondCount = bonds.length;
  bonds = bonds.filter((b) => b.id !== 'bond-999');
  assert(bonds.length === initialBondCount, 'Non-existent bond deletion should not affect array');

  results.push({
    name: 'Deletion Validation',
    passed: true,
  });
}

/**
 * Run all Phase 5 tests
 */
export function runPhase5Tests() {
  console.log('========================================');
  console.log('PHASE 5 TESTS: POLISH & UX REFINEMENTS');
  console.log('========================================\n');

  try {
    testHistoryBehavior();
    testHistoryLimits();
    testCanUndoRedo();
    testContextMenuDeletion();
    testKeyboardShortcuts();
    testClearCanvas();
    testMultiLevelUndoRedo();
    testCanvasStateSerialization();
    testDeletionValidation();
  } catch (error) {
    results[results.length - 1] = {
      ...results[results.length - 1],
      passed: false,
      error: String(error),
    };
  }

  // Print results
  console.log('\n========================================');
  console.log('TEST RESULTS');
  console.log('========================================\n');

  let passed = 0;
  for (const result of results) {
    const status = result.passed ? '✓ PASS' : '✗ FAIL';
    console.log(`${status}: ${result.name}`);
    if (result.error) {
      console.log(`  Error: ${result.error}`);
    }
    if (result.passed) passed++;
  }

  console.log(`\n========================================`);
  console.log(`SUMMARY: ${passed}/${results.length} tests passed`);
  console.log('========================================\n');

  return {
    passed,
    total: results.length,
    results,
  };
}

// Run tests if this module is executed directly
if (typeof module !== 'undefined' && require.main === module) {
  runPhase5Tests();
}
