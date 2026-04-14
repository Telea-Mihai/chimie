'use client';

import React from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  type: 'atom' | 'bond';
  onDelete: () => void;
  onClose: () => void;
}

/**
 * Context menu component for right-click actions
 * Allows deletion of atoms and bonds
 */
export function ContextMenu({ x, y, type, onDelete, onClose }: ContextMenuProps) {
  React.useEffect(() => {
    /**
     * Click anywhere to close menu
     */
    const handleClick = () => onClose();
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [onClose]);

  const label = type === 'atom' ? 'Delete Atom' : 'Delete Bond';
  const icon = type === 'atom' ? '⊗' : '—';

  return (
    <div
      className="fixed z-50 bg-white dark:bg-slate-800 shadow-lg rounded-md border border-slate-200 dark:border-slate-700 py-1 min-w-[140px]"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => {
          onDelete();
          onClose();
        }}
        className="w-full px-4 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-300
                   hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400
                   transition-colors flex items-center gap-2"
      >
        <span className="text-lg">{icon}</span>
        {label}
      </button>
    </div>
  );
}
