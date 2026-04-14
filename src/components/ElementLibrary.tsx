'use client';

import { useState } from 'react';
import { getAllAtomSymbols, getAtom } from '@/data/atoms';
import { getFunctionalGroupsByCategory } from '@/data/functionalGroups';
import type { FunctionalGroup } from '@/data/functionalGroups';

interface ElementLibraryProps {
  onAtomSelect: (symbol: string) => void;
  onFunctionalGroupSelect: (group: FunctionalGroup) => void;
}

/**
 * Element Library Sidebar
 * Displays available atoms and functional groups for insertion into the canvas
 * Users can click to add atoms or groups to the molecule
 */
export function ElementLibrary({ onAtomSelect, onFunctionalGroupSelect }: ElementLibraryProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    atoms: true,
    hydrocarbons: true,
    oxygenContaining: false,
    nitrogenContaining: false,
    sulfurContaining: false,
    phosphorusContaining: false,
  });

  const atoms = getAllAtomSymbols();
  const functionalGroups = getFunctionalGroupsByCategory();

  const toggleSection = (section: string) => {
    setExpanded((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="flex flex-col h-screen w-64 bg-gradient-to-b from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900 border-r border-slate-300 dark:border-slate-700 overflow-y-auto">
      {/* Header */}
      <div className="p-4 bg-slate-200 dark:bg-slate-700 border-b border-slate-300 dark:border-slate-600">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Element Library
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Click to add to canvas
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Atoms Section */}
        <div>
          <button
            onClick={() => toggleSection('atoms')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 font-semibold hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
          >
            <span>Individual Atoms</span>
            <span className="text-sm">{expanded.atoms ? '▼' : '▶'}</span>
          </button>

          {expanded.atoms && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {atoms.map((symbol) => {
                const atom = getAtom(symbol);
                if (!atom) return null;

                return (
                  <button
                    key={symbol}
                    onClick={() => onAtomSelect(symbol)}
                    className="p-3 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700 transition-all shadow-sm hover:shadow-md"
                    title={atom.name}
                  >
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {symbol}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {atom.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Functional Groups Sections */}
        {[
          { key: 'hydrocarbons', label: 'Hydrocarbons', groups: functionalGroups.hydrocarbons },
          {
            key: 'oxygenContaining',
            label: 'Oxygen Groups',
            groups: functionalGroups.oxygenContaining,
          },
          {
            key: 'nitrogenContaining',
            label: 'Nitrogen Groups',
            groups: functionalGroups.nitrogenContaining,
          },
          {
            key: 'sulfurContaining',
            label: 'Sulfur Groups',
            groups: functionalGroups.sulfurContaining,
          },
          {
            key: 'phosphorusContaining',
            label: 'Phosphorus Groups',
            groups: functionalGroups.phosphorusContaining,
          },
        ].map(({ key, label, groups }) => (
          <div key={key}>
            <button
              onClick={() => toggleSection(key)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-semibold transition-colors ${
                key === 'oxygenContaining'
                  ? 'bg-red-100 dark:bg-red-900 text-red-900 dark:text-red-100 hover:bg-red-200 dark:hover:bg-red-800'
                  : key === 'nitrogenContaining'
                    ? 'bg-purple-100 dark:bg-purple-900 text-purple-900 dark:text-purple-100 hover:bg-purple-200 dark:hover:bg-purple-800'
                    : key === 'sulfurContaining'
                      ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-900 dark:text-yellow-100 hover:bg-yellow-200 dark:hover:bg-yellow-800'
                      : 'bg-orange-100 dark:bg-orange-900 text-orange-900 dark:text-orange-100 hover:bg-orange-200 dark:hover:bg-orange-800'
              }`}
            >
              <span>{label}</span>
              <span className="text-sm">{expanded[key] ? '▼' : '▶'}</span>
            </button>

            {expanded[key] && (
              <div className="mt-2 space-y-2">
                {groups.map((group) => (
                  <button
                    key={group.id}
                    onClick={() => onFunctionalGroupSelect(group)}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-left transition-colors text-sm"
                  >
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {group.name}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {group.description}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

    </div>
  );
}
