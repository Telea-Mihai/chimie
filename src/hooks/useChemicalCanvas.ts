'use client';

import { useState, useCallback } from 'react';
import type { BondType } from '@/data/bonds';

/**
 * Represents an atom placed on the canvas
 */
export interface CanvasAtom {
  id: string;
  symbol: string;
  x: number;
  y: number;
}

/**
 * Represents a bond between two atoms on the canvas
 */
export interface CanvasBond {
  id: string;
  atomId1: string;
  atomId2: string;
  type: BondType;
}

/**
 * State of the chemical canvas
 */
interface CanvasState {
  atoms: CanvasAtom[];
  bonds: CanvasBond[];
  width: number;
  height: number;
  selectedAtomId: string | null;
  selectedBondId: string | null;
  hoverAtomId: string | null;
}

/**
 * Custom hook for managing the chemical canvas state and operations
 * Handles atoms, bonds, dragging, and selection
 */
export function useChemicalCanvas(initialWidth = 800, initialHeight = 600) {
  const [state, setState] = useState<CanvasState>({
    atoms: [],
    bonds: [],
    width: initialWidth,
    height: initialHeight,
    selectedAtomId: null,
    selectedBondId: null,
    hoverAtomId: null,
  });

  /**
   * Add a new atom to the canvas
   */
  const addAtom = useCallback(
    (symbol: string, x: number, y: number) => {
      const id = `atom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      setState((prev) => ({
        ...prev,
        atoms: [...prev.atoms, { id, symbol, x, y }],
      }));
      return id;
    },
    []
  );

  /**
   * Remove an atom and all connected bonds
   */
  const removeAtom = useCallback((atomId: string) => {
    setState((prev) => ({
      ...prev,
      atoms: prev.atoms.filter((a) => a.id !== atomId),
      bonds: prev.bonds.filter((b) => b.atomId1 !== atomId && b.atomId2 !== atomId),
      selectedAtomId: prev.selectedAtomId === atomId ? null : prev.selectedAtomId,
    }));
  }, []);

  /**
   * Update atom position (for dragging)
   */
  const moveAtom = useCallback((atomId: string, x: number, y: number) => {
    setState((prev) => ({
      ...prev,
      atoms: prev.atoms.map((a) => (a.id === atomId ? { ...a, x, y } : a)),
    }));
  }, []);

  /**
   * Add a bond between two atoms
   */
  const addBond = useCallback((atomId1: string, atomId2: string, type: BondType) => {
    // Prevent self-bonding
    if (atomId1 === atomId2) {
      return null;
    }

    const id = `bond-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    setState((prev) => {
      // Check if bond already exists (prevent duplicate bonds)
      const exists = prev.bonds.some(
        (b) =>
          (b.atomId1 === atomId1 && b.atomId2 === atomId2) ||
          (b.atomId1 === atomId2 && b.atomId2 === atomId1)
      );

      if (exists) {
        return prev;
      }

      // Check both atoms exist in the latest state snapshot
      const atom1 = prev.atoms.find((a) => a.id === atomId1);
      const atom2 = prev.atoms.find((a) => a.id === atomId2);

      if (!atom1 || !atom2) {
        return prev;
      }

      return {
        ...prev,
        bonds: [...prev.bonds, { id, atomId1, atomId2, type }],
      };
    });

    return id;
  }, []);

  /**
   * Remove a bond between two atoms
   */
  const removeBond = useCallback((bondId: string) => {
    setState((prev) => ({
      ...prev,
      bonds: prev.bonds.filter((b) => b.id !== bondId),
      selectedBondId: prev.selectedBondId === bondId ? null : prev.selectedBondId,
    }));
  }, []);

  /**
   * Remove all bonds connected to an atom (used when replacing bond type)
   */
  const removeBondsBetween = useCallback((atomId1: string, atomId2: string) => {
    setState((prev) => ({
      ...prev,
      bonds: prev.bonds.filter(
        (b) =>
          !((b.atomId1 === atomId1 && b.atomId2 === atomId2) ||
            (b.atomId1 === atomId2 && b.atomId2 === atomId1))
      ),
    }));
  }, []);

  /**
   * Select an atom
   */
  const selectAtom = useCallback((atomId: string | null) => {
    setState((prev) => ({
      ...prev,
      selectedAtomId: atomId,
      selectedBondId: null,
    }));
  }, []);

  /**
   * Select a bond
   */
  const selectBond = useCallback((bondId: string | null) => {
    setState((prev) => ({
      ...prev,
      selectedBondId: bondId,
      selectedAtomId: null,
    }));
  }, []);

  /**
   * Set hover state for an atom (for visual feedback)
   */
  const setHoverAtom = useCallback((atomId: string | null) => {
    setState((prev) => ({
      ...prev,
      hoverAtomId: atomId,
    }));
  }, []);

  /**
   * Clear the entire canvas
   */
  const clear = useCallback(() => {
    setState((prev) => ({
      ...prev,
      atoms: [],
      bonds: [],
      selectedAtomId: null,
      selectedBondId: null,
      hoverAtomId: null,
    }));
  }, []);

  /**
   * Auto-arrange atoms using bond connectivity as a graph layout.
   * Connected components are laid out independently, then packed neatly.
   */
  const autoArrange = useCallback(() => {
    const HORIZONTAL_SPACING = 120;
    const VERTICAL_SPACING = 95;
    const COMPONENT_GAP_X = 140;
    const COMPONENT_GAP_Y = 130;
    const CANVAS_MARGIN = 60;

    setState((prev) => {
      if (prev.atoms.length <= 1) {
        return prev;
      }

      const atomById = new Map(prev.atoms.map((atom) => [atom.id, atom]));
      const adjacency = new Map<string, Set<string>>();

      for (const atom of prev.atoms) {
        adjacency.set(atom.id, new Set());
      }

      for (const bond of prev.bonds) {
        if (!atomById.has(bond.atomId1) || !atomById.has(bond.atomId2)) {
          continue;
        }
        adjacency.get(bond.atomId1)?.add(bond.atomId2);
        adjacency.get(bond.atomId2)?.add(bond.atomId1);
      }

      const getDegree = (atomId: string) => adjacency.get(atomId)?.size ?? 0;

      const visited = new Set<string>();
      const components: string[][] = [];

      for (const atom of prev.atoms) {
        if (visited.has(atom.id)) {
          continue;
        }

        const stack = [atom.id];
        const component: string[] = [];
        visited.add(atom.id);

        while (stack.length > 0) {
          const current = stack.pop();
          if (!current) {
            continue;
          }

          component.push(current);

          const neighbors = Array.from(adjacency.get(current) ?? []);
          for (const neighbor of neighbors) {
            if (visited.has(neighbor)) {
              continue;
            }
            visited.add(neighbor);
            stack.push(neighbor);
          }
        }

        components.push(component);
      }

      components.sort((a, b) => b.length - a.length);

      type ComponentLayout = {
        atomPositions: Map<string, { x: number; y: number }>;
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
        width: number;
        height: number;
      };

      const layouts: ComponentLayout[] = components.map((componentIds) => {
        const sortedByDegree = [...componentIds].sort((a, b) => {
          const degreeDiff = getDegree(b) - getDegree(a);
          return degreeDiff !== 0 ? degreeDiff : a.localeCompare(b);
        });

        const root = sortedByDegree[0];
        const depthByAtom = new Map<string, number>([[root, 0]]);
        const queue = [root];
        const bfsVisited = new Set<string>([root]);

        while (queue.length > 0) {
          const current = queue.shift();
          if (!current) {
            continue;
          }

          const depth = depthByAtom.get(current) ?? 0;
          const neighbors = Array.from(adjacency.get(current) ?? []).sort((a, b) => {
            const degreeDiff = getDegree(b) - getDegree(a);
            return degreeDiff !== 0 ? degreeDiff : a.localeCompare(b);
          });

          for (const neighbor of neighbors) {
            if (bfsVisited.has(neighbor)) {
              continue;
            }
            bfsVisited.add(neighbor);
            depthByAtom.set(neighbor, depth + 1);
            queue.push(neighbor);
          }
        }

        for (const atomId of componentIds) {
          if (!depthByAtom.has(atomId)) {
            depthByAtom.set(atomId, 0);
          }
        }

        const levels = new Map<number, string[]>();
        for (const atomId of componentIds) {
          const depth = depthByAtom.get(atomId) ?? 0;
          const level = levels.get(depth);
          if (level) {
            level.push(atomId);
          } else {
            levels.set(depth, [atomId]);
          }
        }

        const levelEntries = Array.from(levels.entries()).sort((a, b) => a[0] - b[0]);
        const atomPositions = new Map<string, { x: number; y: number }>();

        for (const [depth, atomIds] of levelEntries) {
          atomIds.sort((a, b) => {
            const degreeDiff = getDegree(b) - getDegree(a);
            return degreeDiff !== 0 ? degreeDiff : a.localeCompare(b);
          });

          const count = atomIds.length;
          for (let i = 0; i < count; i++) {
            const atomId = atomIds[i];
            const x = depth * HORIZONTAL_SPACING;
            const y = (i - (count - 1) / 2) * VERTICAL_SPACING;
            atomPositions.set(atomId, { x, y });
          }
        }

        const points = Array.from(atomPositions.values());
        const minX = Math.min(...points.map((point) => point.x));
        const maxX = Math.max(...points.map((point) => point.x));
        const minY = Math.min(...points.map((point) => point.y));
        const maxY = Math.max(...points.map((point) => point.y));

        return {
          atomPositions,
          minX,
          maxX,
          minY,
          maxY,
          width: Math.max(maxX - minX, 1),
          height: Math.max(maxY - minY, 1),
        };
      });

      const positioned = new Map<string, { x: number; y: number }>();
      let cursorX = 0;
      let cursorY = 0;
      let rowHeight = 0;
      const usableWidth = Math.max(1, prev.width - CANVAS_MARGIN * 2);

      for (const layout of layouts) {
        if (cursorX > 0 && cursorX + layout.width > usableWidth) {
          cursorX = 0;
          cursorY += rowHeight + COMPONENT_GAP_Y;
          rowHeight = 0;
        }

        const originX = cursorX - layout.minX;
        const originY = cursorY - layout.minY;

        for (const [atomId, point] of layout.atomPositions.entries()) {
          positioned.set(atomId, {
            x: point.x + originX,
            y: point.y + originY,
          });
        }

        cursorX += layout.width + COMPONENT_GAP_X;
        rowHeight = Math.max(rowHeight, layout.height);
      }

      const allPoints = Array.from(positioned.values());
      if (allPoints.length === 0) {
        return prev;
      }

      const minX = Math.min(...allPoints.map((point) => point.x));
      const maxX = Math.max(...allPoints.map((point) => point.x));
      const minY = Math.min(...allPoints.map((point) => point.y));
      const maxY = Math.max(...allPoints.map((point) => point.y));
      const spanX = Math.max(maxX - minX, 1);
      const spanY = Math.max(maxY - minY, 1);

      const targetWidth = Math.max(1, prev.width - CANVAS_MARGIN * 2);
      const targetHeight = Math.max(1, prev.height - CANVAS_MARGIN * 2);
      const scale = Math.min(1, targetWidth / spanX, targetHeight / spanY);
      const scaledWidth = spanX * scale;
      const scaledHeight = spanY * scale;
      const offsetX = (prev.width - scaledWidth) / 2;
      const offsetY = (prev.height - scaledHeight) / 2;

      return {
        ...prev,
        atoms: prev.atoms.map((atom) => {
          const point = positioned.get(atom.id);
          if (!point) {
            return atom;
          }

          return {
            ...atom,
            x: offsetX + (point.x - minX) * scale,
            y: offsetY + (point.y - minY) * scale,
          };
        }),
      };
    });
  }, []);

  /**
   * Get a specific atom by ID
   */
  const getAtom = useCallback(
    (atomId: string) => {
      return state.atoms.find((a) => a.id === atomId);
    },
    [state.atoms]
  );

  /**
   * Get a specific bond by ID
   */
  const getBond = useCallback(
    (bondId: string) => {
      return state.bonds.find((b) => b.id === bondId);
    },
    [state.bonds]
  );

  /**
   * Get all bonds connected to an atom
   */
  const getBondsForAtom = useCallback(
    (atomId: string) => {
      return state.bonds.filter((b) => b.atomId1 === atomId || b.atomId2 === atomId);
    },
    [state.bonds]
  );

  /**
   * Get the bond between two specific atoms (if it exists)
   */
  const getBondBetween = useCallback(
    (atomId1: string, atomId2: string) => {
      return state.bonds.find(
        (b) =>
          (b.atomId1 === atomId1 && b.atomId2 === atomId2) ||
          (b.atomId1 === atomId2 && b.atomId2 === atomId1)
      );
    },
    [state.bonds]
  );

  /**
   * Get all atoms as symbols array (for formula calculation)
   */
  const getAtomSymbols = useCallback(() => {
    return state.atoms.map((a) => a.symbol);
  }, [state.atoms]);

  /**
   * Get molecule data compatible with Phase 3 (IUPAC namer, valence validator)
   */
  const getMoleculeData = useCallback(() => {
    return {
      atoms: state.atoms.map((a) => ({
        id: a.id,
        symbol: a.symbol,
        position: { x: a.x, y: a.y },
      })),
      bonds: state.bonds,
    };
  }, [state.atoms, state.bonds]);

  return {
    // State
    state,
    atoms: state.atoms,
    bonds: state.bonds,
    selectedAtomId: state.selectedAtomId,
    selectedBondId: state.selectedBondId,
    hoverAtomId: state.hoverAtomId,

    // Mutations
    addAtom,
    removeAtom,
    moveAtom,
    addBond,
    removeBond,
    removeBondsBetween,
    selectAtom,
    selectBond,
    setHoverAtom,
    clear,
    autoArrange,

    // Queries
    getAtom,
    getBond,
    getBondsForAtom,
    getBondBetween,
    getAtomSymbols,
    getMoleculeData,
  };
}

export type UseChemicalCanvasReturn = ReturnType<typeof useChemicalCanvas>;
