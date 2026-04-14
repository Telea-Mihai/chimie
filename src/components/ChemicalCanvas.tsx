'use client';

import { useState, useCallback, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useChemicalCanvas, type CanvasAtom, type CanvasBond } from '@/hooks/useChemicalCanvas';
import { AtomNode } from '@/components/AtomNode';
import { BondLine } from '@/components/BondLine';
import { BondCreator } from '@/components/BondCreator';
import { ContextMenu } from '@/components/ContextMenu';
import type { BondType } from '@/data/bonds';

interface ChemicalCanvasProps {
  width?: number;
  height?: number;
  onMoleculeChange?: (atoms: CanvasAtom[], bonds: CanvasBond[]) => void;
}

/**
 * Ref handle exposed by ChemicalCanvas
 * Allows parent components to manipulate the canvas programmatically
 */
export interface ChemicalCanvasHandle {
  addAtom: (symbol: string, x: number, y: number) => string;
  removeAtom: (id: string) => void;
  addBond: (atomId1: string, atomId2: string, type: BondType) => void;
  removeBond: (id: string) => void;
  clear: () => void;
  autoArrange: () => void;
}

/**
 * Main chemical canvas component
 * Orchestrates atom placement, bonding, dragging, and user interactions
 * Integrates with useChemicalCanvas hook for state management
 */
export const ChemicalCanvas = forwardRef<ChemicalCanvasHandle, ChemicalCanvasProps>(
  function ChemicalCanvas(
    {
      width = 800,
      height = 600,
      onMoleculeChange,
    }: ChemicalCanvasProps,
    ref
  ) {
    const canvas = useChemicalCanvas(width, height);
    const onMoleculeChangeRef = useRef(onMoleculeChange);

    interface SelectionBox {
      startX: number;
      startY: number;
      currentX: number;
      currentY: number;
      active: boolean;
    }

    interface GroupDragState {
      atomIds: string[];
      startMouseX: number;
      startMouseY: number;
      startPositions: Record<string, { x: number; y: number }>;
    }

    // Expose canvas methods via ref
    useImperativeHandle(ref, () => ({
      addAtom: (symbol: string, x: number, y: number) =>
        canvas.addAtom(symbol, x, y),
      removeAtom: (id: string) => canvas.removeAtom(id),
      addBond: (atomId1: string, atomId2: string, type: BondType) =>
        canvas.addBond(atomId1, atomId2, type),
      removeBond: (id: string) => canvas.removeBond(id),
      clear: () => canvas.clear(),
      autoArrange: () => canvas.autoArrange(),
    }), [canvas]);

    // Bond creation workflow state
    const [firstAtomForBond, setFirstAtomForBond] = useState<string | null>(null);
    const [secondAtomForBond, setSecondAtomForBond] = useState<string | null>(null);
    const [showBondCreator, setShowBondCreator] = useState(false);
    const [bondCreatorAtoms, setBondCreatorAtoms] = useState({ atom1: '', atom2: '' });

    // Dragging state
    const [draggedAtomId, setDraggedAtomId] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [selectedAtomIds, setSelectedAtomIds] = useState<string[]>([]);
    const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);
    const [groupDrag, setGroupDrag] = useState<GroupDragState | null>(null);
    const suppressNextCanvasClickRef = useRef(false);
    const svgRef = useRef<SVGSVGElement>(null);

    // Right-click menu state
    const [contextMenu, setContextMenu] = useState<{
      x: number;
      y: number;
      atomId?: string;
      bondId?: string;
    } | null>(null);

    // Keep callback reference fresh without retriggering the molecule sync effect.
    useEffect(() => {
      onMoleculeChangeRef.current = onMoleculeChange;
    }, [onMoleculeChange]);

    // Notify parent only when molecule data changes.
    useEffect(() => {
      onMoleculeChangeRef.current?.(canvas.atoms, canvas.bonds);
    }, [canvas.atoms, canvas.bonds]);

    /**
     * Handle atom click - for bond creation workflow
     */
    const handleAtomClick = useCallback(
      (atomId: string) => {
        const atom = canvas.getAtom(atomId);
        if (!atom) return;

        if (selectedAtomIds.length > 0) {
          setSelectedAtomIds([]);
        }

        // If no first atom selected, select it
        if (firstAtomForBond === null) {
          setFirstAtomForBond(atomId);
          canvas.selectAtom(atomId);
          return;
        }

        // If same atom clicked again, deselect
        if (atomId === firstAtomForBond) {
          setFirstAtomForBond(null);
          canvas.selectAtom(null);
          return;
        }

        // Second atom selected, show bond creator dialog
        setSecondAtomForBond(atomId);
        setBondCreatorAtoms({
          atom1: canvas.getAtom(firstAtomForBond)?.symbol || '?',
          atom2: atom.symbol,
        });
        setShowBondCreator(true);
      },
      [firstAtomForBond, selectedAtomIds.length, canvas]
    );

    /**
     * Handle bond type selection from BondCreator
     */
    const handleBondSelect = useCallback(
      (bondType: BondType) => {
        if (firstAtomForBond && secondAtomForBond) {
          // Check if bond already exists, and replace it
          const existingBond = canvas.getBondBetween(firstAtomForBond, secondAtomForBond);
          if (existingBond) {
            canvas.removeBond(existingBond.id);
          }

          // Add new bond
          canvas.addBond(firstAtomForBond, secondAtomForBond, bondType);

          // Reset state
          setFirstAtomForBond(null);
          setSecondAtomForBond(null);
          setShowBondCreator(false);
          canvas.selectAtom(null);
        }
      },
      [firstAtomForBond, secondAtomForBond, canvas]
    );

    /**
     * Handle bond creator cancel
     */
    const handleBondCreatorCancel = useCallback(() => {
      setShowBondCreator(false);
      setSecondAtomForBond(null);
      // Keep first atom selected for potential retry
    }, []);

    /**
     * Handle atom drag start
     */
    const handleAtomDragStart = useCallback((atomId: string, e: React.MouseEvent) => {
      const atom = canvas.getAtom(atomId);
      if (!atom || !svgRef.current) return;

      const svg = svgRef.current;
      const rect = svg.getBoundingClientRect();

      // If atom is part of a multi-selection, drag all selected atoms together.
      if (selectedAtomIds.length > 1 && selectedAtomIds.includes(atomId)) {
        const startPositions: Record<string, { x: number; y: number }> = {};

        for (const selectedId of selectedAtomIds) {
          const selectedAtom = canvas.getAtom(selectedId);
          if (selectedAtom) {
            startPositions[selectedId] = { x: selectedAtom.x, y: selectedAtom.y };
          }
        }

        setGroupDrag({
          atomIds: selectedAtomIds,
          startMouseX: e.clientX - rect.left,
          startMouseY: e.clientY - rect.top,
          startPositions,
        });
        setDraggedAtomId(null);
        return;
      }

      setDraggedAtomId(atomId);
      setDragOffset({
        x: atom.x - (e.clientX - rect.left),
        y: atom.y - (e.clientY - rect.top),
      });
    }, [canvas, selectedAtomIds]);

    /**
     * Handle atom drag end
     */
    const handleAtomDragEnd = useCallback((atomId: string, x: number, y: number) => {
      setDraggedAtomId(null);
    }, []);

    /**
     * Handle canvas mouse move for dragging
     */
    const handleCanvasMouseMove = useCallback(
      (e: React.MouseEvent<SVGSVGElement>) => {
        if (!svgRef.current) return;

        const svg = svgRef.current;
        const rect = svg.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        if (selectionBox?.active) {
          setSelectionBox((prev) => prev ? { ...prev, currentX: mouseX, currentY: mouseY } : prev);
          return;
        }

        if (groupDrag) {
          const deltaX = mouseX - groupDrag.startMouseX;
          const deltaY = mouseY - groupDrag.startMouseY;

          for (const atomId of groupDrag.atomIds) {
            const startPosition = groupDrag.startPositions[atomId];
            if (!startPosition) continue;

            const clampedX = Math.max(20, Math.min(startPosition.x + deltaX, width - 20));
            const clampedY = Math.max(20, Math.min(startPosition.y + deltaY, height - 20));
            canvas.moveAtom(atomId, clampedX, clampedY);
          }
          return;
        }

        if (!draggedAtomId || !svgRef.current) return;

        const newX = e.clientX - rect.left + dragOffset.x;
        const newY = e.clientY - rect.top + dragOffset.y;

        // Clamp to canvas bounds
        const clampedX = Math.max(20, Math.min(newX, width - 20));
        const clampedY = Math.max(20, Math.min(newY, height - 20));

        canvas.moveAtom(draggedAtomId, clampedX, clampedY);
      },
      [draggedAtomId, dragOffset, selectionBox, groupDrag, canvas, width, height]
    );

    /**
     * Handle canvas mouse up to end dragging
     */
    const handleCanvasMouseUp = useCallback(() => {
      if (selectionBox?.active) {
        const minX = Math.min(selectionBox.startX, selectionBox.currentX);
        const maxX = Math.max(selectionBox.startX, selectionBox.currentX);
        const minY = Math.min(selectionBox.startY, selectionBox.currentY);
        const maxY = Math.max(selectionBox.startY, selectionBox.currentY);

        const selected = canvas.atoms
          .filter((atom) => atom.x >= minX && atom.x <= maxX && atom.y >= minY && atom.y <= maxY)
          .map((atom) => atom.id);

        // Avoid the click event right after mouseup from clearing this new selection.
        suppressNextCanvasClickRef.current = true;
        setSelectedAtomIds(selected);
        setSelectionBox(null);
      }

      if (groupDrag) {
        setGroupDrag(null);
      }

      setDraggedAtomId(null);
    }, [selectionBox, groupDrag, canvas.atoms]);

    /**
     * Handle canvas mouse down for area selection
     */
    const handleCanvasMouseDown = useCallback(
      (e: React.MouseEvent<SVGSVGElement>) => {
        if (!svgRef.current) return;

        // Only start area selection when clicking empty canvas, not on atoms/bonds.
        if (e.target !== svgRef.current) {
          return;
        }

        const rect = svgRef.current.getBoundingClientRect();
        const startX = e.clientX - rect.left;
        const startY = e.clientY - rect.top;

        setContextMenu(null);
        if (firstAtomForBond) {
          setFirstAtomForBond(null);
          canvas.selectAtom(null);
        }

        setSelectionBox({
          startX,
          startY,
          currentX: startX,
          currentY: startY,
          active: true,
        });
      },
      [firstAtomForBond, canvas]
    );

    /**
     * Handle atom right-click menu
     */
    const handleAtomContextMenu = useCallback(
      (atomId: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setContextMenu({
          x: e.clientX,
          y: e.clientY,
          atomId,
        });
      },
      []
    );

    /**
     * Handle bond right-click menu
     */
    const handleBondContextMenu = useCallback(
      (bondId: string, e: React.MouseEvent) => {
        // Note: BondLine will pass custom event, convert to proper event handling
        setContextMenu({
          x: 0,
          y: 0,
          bondId,
        });
      },
      []
    );

    /**
     * Handle delete from context menu
     */
    const handleDelete = useCallback(
      (type: 'atom' | 'bond') => {
        if (type === 'atom' && contextMenu?.atomId) {
          canvas.removeAtom(contextMenu.atomId);
        } else if (type === 'bond' && contextMenu?.bondId) {
          canvas.removeBond(contextMenu.bondId);
        }
        setContextMenu(null);
      },
      [contextMenu, canvas]
    );

    /**
     * Handle canvas click to deselect and close menus
     */
    const handleCanvasClick = useCallback(() => {
      if (suppressNextCanvasClickRef.current) {
        suppressNextCanvasClickRef.current = false;
        return;
      }

      setContextMenu(null);
      if (selectedAtomIds.length > 0) {
        setSelectedAtomIds([]);
      }
      if (firstAtomForBond) {
        setFirstAtomForBond(null);
        canvas.selectAtom(null);
      }
    }, [firstAtomForBond, selectedAtomIds.length, canvas]);

    /**
     * Handle atom hover
     */
    const handleAtomHoverStart = useCallback((atomId: string) => {
      canvas.setHoverAtom(atomId);
    }, [canvas]);

    /**
     * Handle atom hover end
     */
    const handleAtomHoverEnd = useCallback(() => {
      canvas.setHoverAtom(null);
    }, [canvas]);

    return (
      <div className="relative w-full bg-gray-100 border-2 border-gray-300 rounded-lg overflow-hidden">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          className="w-full bg-white cursor-crosshair"
          onClick={handleCanvasClick}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
        >
          {/* Background grid (optional, can be added for better reference) */}
          <defs>
            <pattern
              id="grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="#f0f0f0"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width={width} height={height} fill="url(#grid)" pointerEvents="none" />

          {/* Render all bonds (drawn first so they appear behind atoms) */}
          {canvas.bonds.map((bond) => {
            const atom1 = canvas.getAtom(bond.atomId1);
            const atom2 = canvas.getAtom(bond.atomId2);

            if (!atom1 || !atom2) return null;

            return (
              <BondLine
                key={bond.id}
                x1={atom1.x}
                y1={atom1.y}
                x2={atom2.x}
                y2={atom2.y}
                bondType={bond.type}
                isSelected={canvas.selectedBondId === bond.id}
                onClick={() => canvas.selectBond(bond.id)}
                onContextMenu={(e: React.MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setContextMenu({
                    x: e.clientX,
                    y: e.clientY,
                    bondId: bond.id,
                  });
                }}
              />
            );
          })}

          {/* Area selection rectangle */}
          {selectionBox?.active && (
            <rect
              x={Math.min(selectionBox.startX, selectionBox.currentX)}
              y={Math.min(selectionBox.startY, selectionBox.currentY)}
              width={Math.abs(selectionBox.currentX - selectionBox.startX)}
              height={Math.abs(selectionBox.currentY - selectionBox.startY)}
              fill="#3b82f6"
              fillOpacity={0.1}
              stroke="#3b82f6"
              strokeWidth={1.5}
              strokeDasharray="5 4"
              pointerEvents="none"
            />
          )}

          {/* Render all atoms */}
          {canvas.atoms.map((atom) => (
            <AtomNode
              key={atom.id}
              id={atom.id}
              symbol={atom.symbol}
              x={atom.x}
              y={atom.y}
              isSelected={
                canvas.selectedAtomId === atom.id ||
                firstAtomForBond === atom.id ||
                selectedAtomIds.includes(atom.id)
              }
              isHover={canvas.hoverAtomId === atom.id}
              isDragging={draggedAtomId === atom.id || groupDrag?.atomIds.includes(atom.id) === true}
              canvaWidth={width}
              canvasHeight={height}
              onDragStart={handleAtomDragStart}
              onDragEnd={handleAtomDragEnd}
              onClick={handleAtomClick}
              onContextMenu={handleAtomContextMenu}
              onHoverStart={handleAtomHoverStart}
              onHoverEnd={handleAtomHoverEnd}
            />
          ))}
        </svg>

        {/* Bond Creator Dialog */}
        <BondCreator
          isOpen={showBondCreator}
          onBondSelect={handleBondSelect}
          onCancel={handleBondCreatorCancel}
          atom1Symbol={bondCreatorAtoms.atom1}
          atom2Symbol={bondCreatorAtoms.atom2}
        />

        {/* Context Menu */}
        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            type={contextMenu.atomId ? 'atom' : 'bond'}
            onDelete={() => handleDelete(contextMenu.atomId ? 'atom' : 'bond')}
            onClose={() => setContextMenu(null)}
          />
        )}

        {/* Instructions overlay (shown when canvas is empty) */}
        {canvas.atoms.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 pointer-events-none">
            <div className="text-center">
              <p className="text-gray-500 text-lg font-semibold">Canvas is empty</p>
              <p className="text-gray-400 text-sm">Add atoms from the library to begin</p>
            </div>
          </div>
        )}
      </div>
    );
  }
);
