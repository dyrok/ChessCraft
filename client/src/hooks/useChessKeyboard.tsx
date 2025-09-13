import { useEffect, useCallback } from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { getAllSquares, squareToCoords, coordsToSquare } from '@/utils/chessUtils';
import type { Square } from '@/types/chess';

export const useChessKeyboard = () => {
  const {
    selectedSquare,
    selectSquare,
    clearSelection,
    resetGame,
    undoMove,
    settings
  } = useChessStore();

  const moveCursor = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    const currentSquare = selectedSquare || 'e4'; // Default starting position
    const [file, rank] = squareToCoords(currentSquare);
    
    let newFile = file;
    let newRank = rank;
    
    // Adjust for board orientation
    const isFlipped = settings.orientation === 'b';
    
    switch (direction) {
      case 'up':
        newRank = isFlipped ? rank - 1 : rank + 1;
        break;
      case 'down':
        newRank = isFlipped ? rank + 1 : rank - 1;
        break;
      case 'left':
        newFile = isFlipped ? file + 1 : file - 1;
        break;
      case 'right':
        newFile = isFlipped ? file - 1 : file + 1;
        break;
    }
    
    // Keep within board bounds
    newFile = Math.max(0, Math.min(7, newFile));
    newRank = Math.max(0, Math.min(7, newRank));
    
    const newSquare = coordsToSquare(newFile, newRank);
    selectSquare(newSquare);
  }, [selectedSquare, selectSquare, settings.orientation]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't handle keyboard events if user is typing in an input
    if (event.target instanceof HTMLInputElement || 
        event.target instanceof HTMLTextAreaElement) {
      return;
    }

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        moveCursor('up');
        break;
        
      case 'ArrowDown':
        event.preventDefault();
        moveCursor('down');
        break;
        
      case 'ArrowLeft':
        event.preventDefault();
        moveCursor('left');
        break;
        
      case 'ArrowRight':
        event.preventDefault();
        moveCursor('right');
        break;
        
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (selectedSquare) {
          selectSquare(selectedSquare);
        }
        break;
        
      case 'Escape':
        event.preventDefault();
        clearSelection();
        break;
        
      case 'r':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          resetGame();
        }
        break;
        
      case 'z':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          undoMove();
        }
        break;
        
      // Square selection via keyboard (a1-h8)
      default:
        if (event.key.length === 1) {
          const key = event.key.toLowerCase();
          // Check if it's a valid square notation (like 'a1', 'e4', etc.)
          const squareMatch = (selectedSquare || 'a1').match(/([a-h])(\d)/);
          if (squareMatch) {
            const [, currentFile, currentRank] = squareMatch;
            
            // If user types a file letter (a-h)
            if (key >= 'a' && key <= 'h') {
              const newSquare = `${key}${currentRank}` as Square;
              selectSquare(newSquare);
            }
            // If user types a rank number (1-8)
            else if (key >= '1' && key <= '8') {
              const newSquare = `${currentFile}${key}` as Square;
              selectSquare(newSquare);
            }
          }
        }
        break;
    }
  }, [selectedSquare, selectSquare, clearSelection, resetGame, undoMove, moveCursor]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return {
    moveCursor,
    selectedSquare
  };
};
