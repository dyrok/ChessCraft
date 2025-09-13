import React, { useEffect } from 'react';
import { ChessSquare } from './ChessSquare';
import { useChessStore } from '@/lib/stores/useChessStore';
import { useChessDragDrop } from '@/hooks/useChessDragDrop';
import { useChessKeyboard } from '@/hooks/useChessKeyboard';
import { chessService } from '@/services/chessService';
import { getAllSquares, squareToCoords, flipSquare } from '@/utils/chessUtils';
import type { Square } from '@/types/chess';

export const ChessBoard: React.FC = () => {
  const {
    gameStatus,
    selectedSquare,
    legalMoves,
    lastMove,
    settings,
    selectSquare,
    setAnimating
  } = useChessStore();

  const {
    isDragging,
    dragOffset,
    draggedPiece,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleDragCancel
  } = useChessDragDrop();

  // Enable keyboard navigation
  useChessKeyboard();

  // Global mouse/touch move handlers for dragging
  useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMouseMove = (event: MouseEvent) => {
      handleDragMove(event as any);
    };

    const handleGlobalTouchMove = (event: TouchEvent) => {
      handleDragMove(event as any);
      event.preventDefault(); // Prevent scrolling
    };

    const handleGlobalMouseUp = (event: MouseEvent) => {
      handleDragEnd(undefined, event as any);
    };

    const handleGlobalTouchEnd = (event: TouchEvent) => {
      handleDragEnd(undefined, event as any);
    };

    // Add global event listeners
    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('touchmove', handleGlobalTouchMove, { passive: false });
    document.addEventListener('mouseup', handleGlobalMouseUp);
    document.addEventListener('touchend', handleGlobalTouchEnd);

    // Cleanup
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('touchmove', handleGlobalTouchMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
      document.removeEventListener('touchend', handleGlobalTouchEnd);
    };
  }, [isDragging, handleDragMove, handleDragEnd]);

  // Handle drag end on any square
  const handleSquareDragEnter = (square: Square) => {
    // Optional: Could highlight the target square here
  };

  const handleSquareDragEnd = (square: Square, event: React.MouseEvent | React.TouchEvent) => {
    handleDragEnd(square, event);
  };

  // Create board squares
  const squares = getAllSquares();
  
  // Sort squares based on orientation
  const sortedSquares = squares.sort((a, b) => {
    const [aFile, aRank] = squareToCoords(a);
    const [bFile, bRank] = squareToCoords(b);
    
    if (settings.orientation === 'w') {
      // White perspective: a1 bottom-left, h8 top-right
      if (aRank !== bRank) return bRank - aRank; // Rank 8 first
      return aFile - bFile; // File a first
    } else {
      // Black perspective: h8 bottom-left, a1 top-right
      if (aRank !== bRank) return aRank - bRank; // Rank 1 first
      return bFile - aFile; // File h first
    }
  });

  // Get king square if in check
  const kingSquare = gameStatus.isCheck 
    ? squares.find(square => {
        const piece = chessService.getPiece(square);
        return piece?.type === 'k' && piece?.color === gameStatus.turn;
      })
    : null;

  return (
    <div className="flex flex-col items-center">
      {/* Board container */}
      <div 
        className="relative w-[min(92vw,85vh)] bg-slate-800 dark:bg-slate-700 p-2 rounded-lg shadow-2xl transition-colors mx-auto"
        onContextMenu={(e) => e.preventDefault()} // Prevent right-click menu
      >
        {/* Board grid */}
        <div className="grid grid-cols-8 gap-0 w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl">
          {sortedSquares.map((square) => {
            const isSelected = selectedSquare === square;
            const isLegalMove = legalMoves.includes(square);
            const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);
            const isInCheck = kingSquare === square;

            return (
              <ChessSquare
                key={square}
                square={square}
                isSelected={isSelected}
                isLegalMove={isLegalMove}
                isLastMove={!!isLastMove}
                isInCheck={isInCheck}
                showCoordinates={settings.showCoordinates}
                orientation={settings.orientation}
                onSquareClick={selectSquare}
                onDragStart={handleDragStart}
                onDragEnter={handleSquareDragEnter}
                onDragEnd={handleSquareDragEnd}
                draggedPiece={draggedPiece}
                isDragging={isDragging}
                dragOffset={dragOffset}
              />
            );
          })}
        </div>

        {/* Keyboard navigation hint */}
        <div className="absolute -bottom-8 left-0 right-0 text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Use arrow keys, Enter to select, Escape to clear
          </p>
        </div>
      </div>
    </div>
  );
};
