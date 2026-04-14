'use client';

import { useMemo } from 'react';
import type { CanvasAtom, CanvasBond } from '@/hooks/useChemicalCanvas';
import { countAtoms, generateFormula } from '@/utils/chemistry/formulaCalculator';
import { calculateMolarMass } from '@/utils/chemistry/massCalculator';
import { generateIUPACName } from '@/utils/chemistry/iupacNamer';
import type { Molecule } from '@/utils/chemistry/valenceValidator';

interface PropertiesPanelProps {
  atoms: CanvasAtom[];
  bonds: CanvasBond[];
}

/**
 * Properties Panel Component
 * Displays molecular properties calculated from atoms and bonds:
 * - Chemical formula (e.g., C₂H₆O)
 * - IUPAC name (e.g., ethanol)
 * - Molar mass (e.g., 46.04 g/mol)
 */
export function PropertiesPanel({ atoms, bonds }: PropertiesPanelProps) {
  const properties = useMemo(() => {
    // Handle empty molecule
    if (atoms.length === 0) {
      return {
        formula: '(empty)',
        formulaHTML: '(empty)',
        iupacName: '(no atoms)',
        molarMass: 0,
        atomCount: 0,
        bondCount: 0,
        error: null,
      };
    }

    try {
      // Get atom symbols array for formula calculation
      const atomSymbols = atoms.map((a) => a.symbol);

      // Count atoms for formula
      const counts = countAtoms(atomSymbols);
      const formula = generateFormula(counts);

      // Calculate molar mass
      const molarMass = calculateMolarMass(counts);

      // Convert canvas data to Molecule format for IUPAC naming
      const molecule: Molecule = {
        atoms: atoms.map((a) => ({
          id: a.id,
          symbol: a.symbol,
          position: { x: a.x, y: a.y },
        })),
        bonds: bonds.map((b) => ({
          id: b.id,
          atomId1: b.atomId1,
          atomId2: b.atomId2,
          type: b.type,
        })),
      };

      // Generate IUPAC name
      const iupacName = generateIUPACName(molecule);

      return {
        formula,
        formulaHTML: formatFormulaWithSubscripts(formula),
        iupacName,
        molarMass: parseFloat(molarMass.toFixed(2)),
        atomCount: atoms.length,
        bondCount: bonds.length,
        error: null,
      };
    } catch (err) {
      return {
        formula: '(error)',
        formulaHTML: '(error)',
        iupacName: '(error)',
        molarMass: 0,
        atomCount: atoms.length,
        bondCount: bonds.length,
        error: err instanceof Error ? err.message : 'Unknown error',
      };
    }
  }, [atoms, bonds]);

  return (
    <div className="flex flex-col h-screen w-72 bg-gradient-to-b from-emerald-50 to-emerald-100 dark:from-emerald-900 dark:to-emerald-950 border-l border-emerald-300 dark:border-emerald-700 overflow-y-auto">
      {/* Header */}
      <div className="p-4 bg-emerald-200 dark:bg-emerald-800 border-b border-emerald-300 dark:border-emerald-700">
        <h2 className="text-lg font-bold text-emerald-900 dark:text-emerald-50">
          Molecule Properties
        </h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Statistics */}
        <div className="grid grid-cols-2 gap-2 pb-4 border-b border-emerald-300 dark:border-emerald-700">
          <div className="bg-white dark:bg-emerald-800 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-50">
              {properties.atomCount}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              ATOMS
            </div>
          </div>
          <div className="bg-white dark:bg-emerald-800 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-50">
              {properties.bondCount}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              BONDS
            </div>
          </div>
        </div>

        {/* Formula */}
        <div>
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-2">
            Molecular Formula
          </div>
          <div className="bg-white dark:bg-emerald-800 rounded-lg p-4 border-2 border-emerald-200 dark:border-emerald-700">
            <div
              className="text-2xl font-bold text-emerald-900 dark:text-emerald-50 font-mono"
              dangerouslySetInnerHTML={{ __html: properties.formulaHTML }}
            />
            <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">
              {properties.formula}
            </div>
          </div>
        </div>

        {/* Molar Mass */}
        <div>
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-2">
            Molar Mass
          </div>
          <div className="bg-white dark:bg-emerald-800 rounded-lg p-4 border-2 border-emerald-200 dark:border-emerald-700">
            <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-50">
              {properties.molarMass.toFixed(2)}
            </div>
            <div className="text-sm text-emerald-600 dark:text-emerald-400 mt-2">
              g/mol
            </div>
          </div>
        </div>

        {/* IUPAC Name */}
        <div>
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-2">
            IUPAC Name
          </div>
          <div className="bg-white dark:bg-emerald-800 rounded-lg p-4 border-2 border-emerald-200 dark:border-emerald-700">
            <div className="text-lg font-semibold text-emerald-900 dark:text-emerald-50 break-words">
              {properties.iupacName}
            </div>
            {properties.formula !== '(empty)' && properties.formula !== '(error)' && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">
                {properties.formula}
              </div>
            )}
          </div>
        </div>

        {/* Error Display */}
        {properties.error && (
          <div className="bg-red-50 dark:bg-red-900 rounded-lg p-3 border border-red-300 dark:border-red-700">
            <div className="text-sm font-semibold text-red-900 dark:text-red-50 mb-1">
              Calculation Error
            </div>
            <div className="text-xs text-red-700 dark:text-red-300 font-mono">
              {properties.error}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="mt-6 pt-4 border-t border-emerald-300 dark:border-emerald-700">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-2">
            Tips
          </div>
          <ul className="text-xs text-emerald-600 dark:text-emerald-400 space-y-1">
            <li>• Click atoms to bond them</li>
            <li>• Select bond type in dialog</li>
            <li>• Right-click to delete atoms/bonds</li>
            <li>• Properties update in real-time</li>
          </ul>
        </div>
      </div>

    </div>
  );
}

/**
 * Format chemical formula with HTML subscripts
 * Converts "C2H6O" to "C<sub>2</sub>H<sub>6</sub>O"
 */
function formatFormulaWithSubscripts(formula: string): string {
  return formula.replace(/(\d+)/g, '<sub>$1</sub>');
}
