/**
 * Calculate molecular formula from atoms
 * Converts atom counts to subscript notation (e.g., C2H6O)
 */

interface AtomCount {
  [symbol: string]: number;
}

/**
 * Count atoms in a collection of atom symbols
 * @param atomSymbols Array of atom symbols (e.g., ['C', 'H', 'H', 'O'])
 * @returns Object mapping each symbol to its count
 */
export function countAtoms(atomSymbols: string[]): AtomCount {
  const counts: AtomCount = {};

  for (const symbol of atomSymbols) {
    counts[symbol] = (counts[symbol] || 0) + 1;
  }

  return counts;
}

/**
 * Generate formula string with alphabetical order and proper subscripts
 * @param atomCounts Object mapping atom symbols to counts
 * @returns Formula string (e.g., 'C2H6O')
 *
 * Rules:
 * - Carbon first (if present)
 * - Hydrogen second (if present)
 * - Other elements alphabetically
 * - Subscript 1 is omitted
 */
export function generateFormula(atomCounts: AtomCount): string {
  const ordered: [string, number][] = [];

  // Add carbon first
  if (atomCounts['C']) {
    ordered.push(['C', atomCounts['C']]);
  }

  // Add hydrogen second
  if (atomCounts['H']) {
    ordered.push(['H', atomCounts['H']]);
  }

  // Add other elements alphabetically
  const otherElements = Object.keys(atomCounts)
    .filter((symbol) => symbol !== 'C' && symbol !== 'H')
    .sort();

  for (const symbol of otherElements) {
    ordered.push([symbol, atomCounts[symbol]]);
  }

  // Build formula string
  let formula = '';
  for (const [symbol, count] of ordered) {
    formula += symbol;
    if (count > 1) {
      formula += count;
    }
  }

  return formula;
}

/**
 * Generate HTML formula with subscripts for display
 * @param formula Plain formula string (e.g., 'C2H6O')
 * @returns HTML string with subscript tags
 */
export function generateFormulaHTML(formula: string): string {
  let html = '';
  let i = 0;

  while (i < formula.length) {
    const char = formula[i];

    // Check if it's an uppercase letter (start of element)
    if (char === char.toUpperCase() && char >= 'A' && char <= 'Z') {
      html += char;
      i++;

      // Check for lowercase letter (two-letter element)
      if (i < formula.length && formula[i] === formula[i].toLowerCase()) {
        html += formula[i];
        i++;
      }

      // Check for number (subscript)
      let number = '';
      while (i < formula.length && formula[i] >= '0' && formula[i] <= '9') {
        number += formula[i];
        i++;
      }

      if (number) {
        html += `<sub>${number}</sub>`;
      }
    } else {
      i++;
    }
  }

  return html;
}

/**
 * Parse a formula string to extract element counts
 * Inverse of generateFormula
 * @param formula Formula string (e.g., 'C2H6O' or 'CH4')
 * @returns Object mapping symbols to counts
 */
export function parseFormula(formula: string): AtomCount {
  const counts: AtomCount = {};
  let i = 0;

  while (i < formula.length) {
    // Read element symbol (capital letter, optionally followed by lowercase)
    let symbol = formula[i];
    i++;

    if (i < formula.length && formula[i] === formula[i].toLowerCase()) {
      symbol += formula[i];
      i++;
    }

    // Read number (if present)
    let numberStr = '';
    while (i < formula.length && formula[i] >= '0' && formula[i] <= '9') {
      numberStr += formula[i];
      i++;
    }

    const count = numberStr ? parseInt(numberStr, 10) : 1;
    counts[symbol] = (counts[symbol] || 0) + count;
  }

  return counts;
}

/**
 * Calculate total atom count from formula
 * @param formula Formula string or atom counts object
 * @returns Total number of atoms
 */
export function getTotalAtomCount(formula: string | AtomCount): number {
  const counts =
    typeof formula === 'string' ? parseFormula(formula) : formula;
  return Object.values(counts).reduce((sum, count) => sum + count, 0);
}
