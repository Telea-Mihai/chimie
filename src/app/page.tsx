'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import { ChemicalCanvas, type ChemicalCanvasHandle } from '@/components/ChemicalCanvas';
import { ElementLibrary } from '@/components/ElementLibrary';
import { PropertiesPanel } from '@/components/PropertiesPanel';
import { useHistory } from '@/hooks/useHistory';
import type { CanvasAtom, CanvasBond } from '@/hooks/useChemicalCanvas';
import type { FunctionalGroup } from '@/data/functionalGroups';



interface CanvasState {
  atoms: CanvasAtom[];
  bonds: CanvasBond[];
}

export default function Home() {
  const [moleculeAtoms, setMoleculeAtoms] = useState<CanvasAtom[]>([]);
  const [moleculeBonds, setMoleculeBonds] = useState<CanvasBond[]>([]);
  const canvasRef = useRef<ChemicalCanvasHandle>(null);
  
  // Undo/redo state management
  const history = useHistory<CanvasState>({ atoms: [], bonds: [] });
  const [currentState, setCurrentState] = useState<CanvasState>({ atoms: [], bonds: [] });

  /**
   * Handle atom selection from ElementLibrary
   * Adds individual atom to canvas at a random position
   */
  const handleAtomSelect = useCallback((symbol: string) => {
    if (!canvasRef.current) return;

    // Add atom at a random position on the canvas
    const x = Math.random() * 500 + 50;
    const y = Math.random() * 400 + 50;

    canvasRef.current.addAtom(symbol, x, y);
  }, []);

  /**
   * Handle functional group selection from ElementLibrary
   * Adds pre-formed functional group structure to canvas
   */
  const handleFunctionalGroupSelect = useCallback((group: FunctionalGroup) => {
    if (!canvasRef.current) return;

    // Calculate offset to center placement on canvas
    const offsetX = 200;
    const offsetY = 150;

    // Add all atoms from the group
    const atomIdMap = new Map<number, string>();

    for (let i = 0; i < group.atoms.length; i++) {
      const groupAtom = group.atoms[i];
      const x = offsetX + groupAtom.position.x;
      const y = offsetY + groupAtom.position.y;

      const atomId = canvasRef.current.addAtom(groupAtom.symbol, x, y);
      atomIdMap.set(i, atomId);
    }

    // Add all bonds from the group
    for (const groupBond of group.bonds) {
      const atomId1 = atomIdMap.get(groupBond.from);
      const atomId2 = atomIdMap.get(groupBond.to);

      if (atomId1 && atomId2) {
        canvasRef.current.addBond(atomId1, atomId2, groupBond.type);
      }
    }
  }, []);

  /**
   * Handle molecule changes from canvas
   * Update both local state and history
   */
  const handleMoleculeChange = useCallback(
    (atoms: CanvasAtom[], bonds: CanvasBond[]) => {
      const newState = { atoms, bonds };
      setMoleculeAtoms(atoms);
      setMoleculeBonds(bonds);
      setCurrentState(newState);
      history.push(newState);
    },
    [history]
  );

  /**
   * Handle undo action
   */
  const handleUndo = useCallback(() => {
    history.undo();
    const state = history.state;
    if (canvasRef.current && state.atoms.length >= 0) {
      canvasRef.current.clear();
      for (const atom of state.atoms) {
        canvasRef.current.addAtom(atom.symbol, atom.x, atom.y);
      }
      for (const bond of state.bonds) {
        canvasRef.current.addBond(bond.atomId1, bond.atomId2, bond.type);
      }
      setMoleculeAtoms(state.atoms);
      setMoleculeBonds(state.bonds);
      setCurrentState(state);
    }
  }, [canvasRef, history]);

  /**
   * Handle redo action
   */
  const handleRedo = useCallback(() => {
    history.redo();
    const state = history.state;
    if (canvasRef.current && state.atoms.length >= 0) {
      canvasRef.current.clear();
      for (const atom of state.atoms) {
        canvasRef.current.addAtom(atom.symbol, atom.x, atom.y);
      }
      for (const bond of state.bonds) {
        canvasRef.current.addBond(bond.atomId1, bond.atomId2, bond.type);
      }
      setMoleculeAtoms(state.atoms);
      setMoleculeBonds(state.bonds);
      setCurrentState(state);
    }
  }, [canvasRef, history]);

  /**
   * Handle clear canvas action
   */
  const handleClear = useCallback(() => {
    if (!canvasRef.current) return;
    canvasRef.current.clear();
    const newState = { atoms: [], bonds: [] };
    setMoleculeAtoms([]);
    setMoleculeBonds([]);
    setCurrentState(newState);
    history.push(newState);
  }, [history]);

  /**
   * Auto-arrange atoms based on the bond graph topology
   */
  const handleAutoArrange = useCallback(() => {
    canvasRef.current?.autoArrange();
  }, []);

  /**
   * Handle keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Z or Cmd+Z for undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      // Ctrl+Shift+Z or Cmd+Shift+Z for redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' && e.shiftKey || e.key === 'y')) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
      {/* Left Sidebar: Element Library */}
      <ElementLibrary
        onAtomSelect={handleAtomSelect}
        onFunctionalGroupSelect={handleFunctionalGroupSelect}
      />

      {/* Center: Chemical Canvas */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-900">
        {/* Top Bar with Title and Controls */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900 shadow-2xl border-b border-blue-500/30">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Interactive Organic Chemistry Molecule Builder
              </h1>
              
            </div>
          </div>
        </div>

        {/* Toolbar with Undo/Redo and Controls */}
        <div className="px-6 py-3 bg-slate-800 border-b border-slate-700 flex items-center gap-3">
          <button
            onClick={handleUndo}
            disabled={!history.canUndo}
            className="px-4 py-2 rounded-lg font-medium text-sm transition-all
              bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed
              text-white enabled:hover:shadow-lg enabled:hover:shadow-blue-600/50
              flex items-center gap-2"
            title="Undo (Ctrl+Z)"
          >
            <span className="text-lg">↶</span>
            Undo
          </button>

          <button
            onClick={handleRedo}
            disabled={!history.canRedo}
            className="px-4 py-2 rounded-lg font-medium text-sm transition-all
              bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed
              text-white enabled:hover:shadow-lg enabled:hover:shadow-blue-600/50
              flex items-center gap-2"
            title="Redo (Ctrl+Shift+Z)"
          >
            <span className="text-lg">↷</span>
            Redo
          </button>

          <div className="w-px h-6 bg-slate-600"></div>

          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-lg font-medium text-sm transition-all
              bg-red-600 hover:bg-red-700 text-white
              hover:shadow-lg hover:shadow-red-600/50"
            title="Clear canvas"
          >
            <span className="text-lg">✕</span>
            Clear
          </button>

          <button
            onClick={handleAutoArrange}
            disabled={moleculeAtoms.length === 0}
            className="px-4 py-2 rounded-lg font-medium text-sm transition-all
              bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed
              text-white enabled:hover:shadow-lg enabled:hover:shadow-emerald-600/50
              flex items-center gap-2"
            title="Auto arrange atoms from bond structure"
          >
            <span className="text-lg">⤢</span>
            Auto Arrange
          </button>

      
        </div>

        {/* Canvas Container */}
        <div className="flex-1 overflow-auto bg-gradient-to-br from-slate-900 to-slate-800 p-8">
          <div className="h-full flex items-center justify-center">
            <div className="bg-white/95 dark:bg-slate-950 rounded-xl shadow-2xl border-4 border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-3xl transition-shadow">
              <ChemicalCanvas
                ref={canvasRef}
                width={1500}
                height={1000}
                onMoleculeChange={handleMoleculeChange}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar: Properties Panel */}
      <PropertiesPanel atoms={moleculeAtoms} bonds={moleculeBonds} />
    </div>
  );
}
