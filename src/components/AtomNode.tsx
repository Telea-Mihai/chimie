'use client';

import { useRef, useEffect, useState } from 'react';
import { getAtom } from '@/data/atoms';

interface AtomNodeProps {
  id: string;
  symbol: string;
  x: number;
  y: number;
  isSelected?: boolean;
  isHover?: boolean;
  isDragging?: boolean;
  canvaWidth?: number;
  canvasHeight?: number;
  onDragStart?: (atomId: string, e: React.MouseEvent) => void;
  onDragEnd?: (atomId: string, x: number, y: number) => void;
  onClick?: (atomId: string) => void;
  onContextMenu?: (atomId: string, e: React.MouseEvent) => void;
  onHoverStart?: (atomId: string) => void;
  onHoverEnd?: () => void;
}

const ATOM_RADIUS = 20;

/**
 * Draggable atom node on the canvas
 * Displays atom symbol with color and handles drag interactions
 */
export function AtomNode({
  id,
  symbol,
  x,
  y,
  isSelected = false,
  isHover = false,
  isDragging = false,
  canvaWidth = 800,
  canvasHeight = 600,
  onDragStart,
  onDragEnd,
  onClick,
  onContextMenu,
  onHoverStart,
  onHoverEnd,
}: AtomNodeProps) {
  const atomDef = getAtom(symbol);
  const [isDraggingLocal, setIsDraggingLocal] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const didDragRef = useRef(false);

  const color = atomDef?.color || '#CCCCCC';

  // Handle mouse down for dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    didDragRef.current = false;
    
    if (onDragStart) {
      onDragStart(id, e);
    }

    setIsDraggingLocal(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragStartRef.current || !onDragEnd) return;

      const dx = moveEvent.clientX - dragStartRef.current.x;
      const dy = moveEvent.clientY - dragStartRef.current.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        didDragRef.current = true;
      }

      // Calculate new position (would be handled by parent for actual positioning)
      // Here we just track that dragging is happening
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      setIsDraggingLocal(false);

      if (dragStartRef.current && onDragEnd) {
        // Parent component handles position update
        // This just signals that dragging ended
        onDragEnd(id, x, y);
      }

      dragStartRef.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <g
      className={`atom-node cursor-grab ${isDraggingLocal ? 'cursor-grabbing' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        if (didDragRef.current) {
          didDragRef.current = false;
          return;
        }
        onClick?.(id);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onContextMenu?.(id, e as any);
      }}
      onMouseEnter={() => onHoverStart?.(id)}
      onMouseLeave={() => onHoverEnd?.()}
    >
      {/* Outer circle (selection ring or glow) */}
      {isSelected || isHover || isDragging ? (
        <circle
          cx={x}
          cy={y}
          r={ATOM_RADIUS + 6}
          fill="none"
          stroke={isSelected ? '#3b82f6' : '#94a3b8'}
          strokeWidth={isSelected ? 3 : 2}
          opacity={isSelected ? 1 : 0.6}
          strokeDasharray={isSelected ? '0' : '4'}
          style={{
            transition: 'stroke-width 0.15s, opacity 0.15s',
          }}
        />
      ) : null}

      {/* Glow effect for selected atoms */}
      {isSelected && (
        <circle
          cx={x}
          cy={y}
          r={ATOM_RADIUS + 8}
          fill="none"
          stroke="#3b82f6"
          strokeWidth={1}
          opacity={0.3}
          style={{
            transition: 'r 1.5s ease-out',
          }}
        />
      )}

      {/* Main atom circle */}
      <circle
        cx={x}
        cy={y}
        r={ATOM_RADIUS}
        fill={color}
        stroke="#333333"
        strokeWidth={isSelected ? 3 : 2}
        onMouseDown={handleMouseDown}
        style={{
          filter: isSelected ? 'brightness(1.15) drop-shadow(0 0 6px rgba(59, 130, 246, 0.4))' : 
                   isHover || isDragging ? 'brightness(1.1) drop-shadow(0 0 4px rgba(0, 0, 0, 0.3))' : 
                   'brightness(1)',
          transition: 'filter 0.15s, stroke-width 0.15s',
          cursor: isDraggingLocal ? 'grabbing' : 'grab',
        }}
      />

      {/* Atom symbol text */}
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#000000"
        fontSize={isSelected ? 15 : 14}
        fontWeight="bold"
        pointerEvents="none"
        style={{ 
          userSelect: 'none',
          transition: 'font-size 0.15s',
        }}
      >
        {symbol}
      </text>

      {/* Optional: valence indicator (can be enhanced later) */}
      {atomDef && (
        <title>
          {atomDef.name} (max valence: {atomDef.maxValence})
        </title>
      )}
    </g>
  );
}
