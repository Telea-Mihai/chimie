'use client';

import type { BondType } from '@/data/bonds';
import { BOND_TYPES } from '@/data/bonds';

interface BondLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bondType: BondType;
  isSelected?: boolean;
  onClick?: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  className?: string;
}

/**
 * Renders a bond line between two atoms on the canvas
 * Supports single, double, and triple bonds with appropriate visual styling
 */
export function BondLine({
  x1,
  y1,
  x2,
  y2,
  bondType,
  isSelected = false,
  onClick,
  onContextMenu,
  className = '',
}: BondLineProps) {
  const bondDef = BOND_TYPES[bondType];

  // Calculate angle and distance
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);

  // Perpendicular vector for offset (for double/triple bonds)
  const offsetX = Math.sin(angle) * 8; // 8px offset
  const offsetY = -Math.cos(angle) * 8;

  // Helper function to render the actual line
  const renderBondLines = () => {
    if (bondType === 'single') {
      return (
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={isSelected ? '#3b82f6' : '#333333'}
          strokeWidth={isSelected ? bondDef.lineWidth + 1 : bondDef.lineWidth}
          strokeLinecap="round"
          pointerEvents="stroke"
          style={{
            filter: isSelected ? 'drop-shadow(0 0 3px rgba(59, 130, 246, 0.5))' : 'none',
            transition: 'stroke-width 0.15s, filter 0.15s',
          }}
        />
      );
    }

    if (bondType === 'double') {
      return (
        <>
          <line
            x1={x1 - offsetX}
            y1={y1 - offsetY}
            x2={x2 - offsetX}
            y2={y2 - offsetY}
            stroke={isSelected ? '#3b82f6' : '#333333'}
            strokeWidth={isSelected ? bondDef.lineWidth : bondDef.lineWidth - 1}
            strokeLinecap="round"
            pointerEvents="stroke"
            style={{
              filter: isSelected ? 'drop-shadow(0 0 3px rgba(59, 130, 246, 0.5))' : 'none',
              transition: 'stroke-width 0.15s, filter 0.15s',
            }}
          />
          <line
            x1={x1 + offsetX}
            y1={y1 + offsetY}
            x2={x2 + offsetX}
            y2={y2 + offsetY}
            stroke={isSelected ? '#3b82f6' : '#333333'}
            strokeWidth={isSelected ? bondDef.lineWidth : bondDef.lineWidth - 1}
            strokeLinecap="round"
            pointerEvents="stroke"
            style={{
              filter: isSelected ? 'drop-shadow(0 0 3px rgba(59, 130, 246, 0.5))' : 'none',
              transition: 'stroke-width 0.15s, filter 0.15s',
            }}
          />
        </>
      );
    }

    if (bondType === 'triple') {
      return (
        <>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={isSelected ? '#3b82f6' : '#333333'}
            strokeWidth={isSelected ? bondDef.lineWidth - 1 : bondDef.lineWidth - 2}
            strokeLinecap="round"
            pointerEvents="stroke"
            style={{
              filter: isSelected ? 'drop-shadow(0 0 3px rgba(59, 130, 246, 0.5))' : 'none',
              transition: 'stroke-width 0.15s, filter 0.15s',
            }}
          />
          <line
            x1={x1 - offsetX}
            y1={y1 - offsetY}
            x2={x2 - offsetX}
            y2={y2 - offsetY}
            stroke={isSelected ? '#3b82f6' : '#333333'}
            strokeWidth={isSelected ? bondDef.lineWidth - 1 : bondDef.lineWidth - 2}
            strokeLinecap="round"
            pointerEvents="stroke"
            style={{
              filter: isSelected ? 'drop-shadow(0 0 3px rgba(59, 130, 246, 0.5))' : 'none',
              transition: 'stroke-width 0.15s, filter 0.15s',
            }}
          />
          <line
            x1={x1 + offsetX}
            y1={y1 + offsetY}
            x2={x2 + offsetX}
            y2={y2 + offsetY}
            stroke={isSelected ? '#3b82f6' : '#333333'}
            strokeWidth={isSelected ? bondDef.lineWidth - 1 : bondDef.lineWidth - 2}
            strokeLinecap="round"
            pointerEvents="stroke"
            style={{
              filter: isSelected ? 'drop-shadow(0 0 3px rgba(59, 130, 246, 0.5))' : 'none',
              transition: 'stroke-width 0.15s, filter 0.15s',
            }}
          />
        </>
      );
    }

    return null;
  };

  return (
    <g
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`bond-line cursor-pointer transition-opacity ${className}`}
      style={{
        opacity: isSelected ? 1 : 0.85,
        transition: 'opacity 0.15s, filter 0.15s',
      }}
    >
      {/* Invisible hit area for easier clicking */}
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="transparent"
        strokeWidth="24"
        pointerEvents="stroke"
        onClick={onClick}
        onContextMenu={onContextMenu}
        style={{
          cursor: 'pointer',
        }}
      />

      {/* Actual bond lines */}
      {renderBondLines()}
    </g>
  );
}
