'use client';

import { useEffect } from 'react';
import { BOND_TYPES, type BondType } from '@/data/bonds';

interface BondCreatorProps {
  isOpen: boolean;
  onBondSelect: (bondType: BondType) => void;
  onCancel: () => void;
  atom1Symbol?: string;
  atom2Symbol?: string;
}

/**
 * Modal dialog for selecting bond type when creating a bond between two atoms
 * Shows single, double, and triple bond options
 */
export function BondCreator({
  isOpen,
  onBondSelect,
  onCancel,
  atom1Symbol = '?',
  atom2Symbol = '?',
}: BondCreatorProps) {
  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onCancel]);

  if (!isOpen) {
    return null;
  }

  const bondTypesList = Object.values(BOND_TYPES);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
        onClick={onCancel}
        role="presentation"
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
        <div
          className="bg-white rounded-lg shadow-xl p-6 w-96 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <h2 className="text-lg font-bold text-gray-900 mb-2">Create Bond</h2>
          <p className="text-sm text-gray-600 mb-6">
            Select bond type between <span className="font-semibold">{atom1Symbol}</span> and{' '}
            <span className="font-semibold">{atom2Symbol}</span>
          </p>

          {/* Bond Options */}
          <div className="space-y-3 mb-6">
            {bondTypesList.map((bondDef) => (
              <button
                key={bondDef.type}
                onClick={() => {
                  onBondSelect(bondDef.type as BondType);
                }}
                className="w-full px-4 py-3 text-left border-2 border-gray-200 rounded-lg
                  hover:border-blue-500 hover:bg-blue-50 transition-all
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-gray-900">{bondDef.name}</div>
                    <div className="text-sm text-gray-500">
                      {bondDef.electronPairs} electron pair{bondDef.electronPairs > 1 ? 's' : ''}
                    </div>
                  </div>

                  {/* Visual representation of bond type */}
                  <div className="flex items-center gap-1 ml-4">
                    {bondDef.type === 'single' && (
                      <div className="w-6 h-0.5 bg-gray-600" />
                    )}
                    {bondDef.type === 'double' && (
                      <div className="flex flex-col gap-0.5">
                        <div className="w-6 h-0.5 bg-gray-600" />
                        <div className="w-6 h-0.5 bg-gray-600" />
                      </div>
                    )}
                    {bondDef.type === 'triple' && (
                      <div className="flex flex-col gap-0.5">
                        <div className="w-6 h-0.5 bg-gray-600" />
                        <div className="w-6 h-0.5 bg-gray-600" />
                        <div className="w-6 h-0.5 bg-gray-600" />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Cancel Button */}
          <button
            onClick={onCancel}
            className="w-full px-4 py-2 text-gray-700 border-2 border-gray-300 rounded-lg
              hover:bg-gray-100 transition-colors font-medium"
          >
            Cancel (ESC)
          </button>
        </div>
      </div>
    </>
  );
}
