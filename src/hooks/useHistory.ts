'use client';

import { useState, useCallback } from 'react';

/**
 * Manages history for undo/redo functionality
 * Maintains a stack of states and allows navigation through them
 */
export function useHistory<T>(initialState: T) {
  const [history, setHistory] = useState<T[]>([initialState]);
  const [historyIndex, setHistoryIndex] = useState(0);

  /**
   * Get the current state
   */
  const state = history[historyIndex];

  /**
   * Add a new state to history
   * Removes any "future" states if we were at a previous point in history
   */
  const push = useCallback((newState: T) => {
    setHistory((prev) => {
      // Keep only the history up to current index, then add new state
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newState);
      // Limit history to last 50 states to prevent memory bloat
      if (newHistory.length > 50) {
        newHistory.shift();
      }
      setHistoryIndex(newHistory.length - 1);
      return newHistory;
    });
  }, [historyIndex]);

  /**
   * Undo to previous state
   */
  const undo = useCallback(() => {
    setHistoryIndex((prev) => Math.max(0, prev - 1));
  }, []);

  /**
   * Redo to next state
   */
  const redo = useCallback(() => {
    setHistoryIndex((prev) => Math.min(history.length - 1, prev + 1));
  }, [history.length]);

  /**
   * Check if undo is possible
   */
  const canUndo = historyIndex > 0;

  /**
   * Check if redo is possible
   */
  const canRedo = historyIndex < history.length - 1;

  return {
    state,
    push,
    undo,
    redo,
    canUndo,
    canRedo,
  };
}
