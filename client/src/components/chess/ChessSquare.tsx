import React from 'react';
import { ChessPiece } from './ChessPiece';
import { chessService } from '@/services/chessService';
import { getSquareColor, getSquareLabel } from '@/utils/chessUtils';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Square } from '@/types/chess';

interface ChessSquareProps {
  square: Square;
  isSelected: boolean;
  isLegalMove: boolean;
  isLastMove: boolean;
  isInCheck: boolean;
  showCoordinates: boolean;
  orientation: 'w' | 'b';
  onSquareClick: (square: Square) => void;
  onDragStart: (square: Square, event: React.MouseEvent | React.TouchEvent) => boolean;
  onDragEnter: (square: Square) => void;
  onDragEnd: (square: Square, event: React.MouseEvent | React.TouchEvent) => void;
  draggedPiece?: any;
  isDragging: boolean;
  dragOffset: { x: number; y: number };
}

export const ChessSquare: React.FC<ChessSquareProps> = ({
  square,
  isSelected,
  isLegalMove,
  isLastMove,
  isInCheck,
  showCoordinates,
  orientation,
  onSquareClick,
  onDragStart,
  onDragEnter,
  onDragEnd,
  draggedPiece,
  isDragging,
  dragOffset
}) => {
  const piece = chessService.getPiece(square);
  const squareColor = getSquareColor(square);
  const isLight = squareColor === 'light';
  const prefersReducedMotion = useReducedMotion();
  
  // Calculate file and rank for coordinate display
  const file = square[0];
  const rank = square[1];
  const isBottomRow = orientation === 'w' ? rank === '1' : rank === '8';
  const isLeftColumn = orientation === 'w' ? file === 'a' : file === 'h';

  const handleClick = () => {
    onSquareClick(square);
  };

  const handleMouseDown = (event: React.MouseEvent) => {
    if (piece) {
      const success = onDragStart(square, event);
      if (!success) {
        // If drag start failed, just select the square
        onSquareClick(square);
      }
    } else {
      onSquareClick(square);
    }
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    if (piece) {
      const success = onDragStart(square, event);
      if (!success) {
        onSquareClick(square);
      }
    } else {
      onSquareClick(square);
    }
  };

  const handleMouseEnter = () => {
    if (isDragging) {
      onDragEnter(square);
    }
  };

  const handleMouseUp = (event: React.MouseEvent) => {
    if (isDragging) {
      onDragEnd(square, event);
    }
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (isDragging) {
      onDragEnd(square, event);
    }
  };

  return (
    <div
      data-square={square}
      className={`
        relative aspect-square cursor-pointer
        ${prefersReducedMotion ? '' : 'transition-all duration-200 ease-in-out'}
        ${isLight 
          ? 'bg-gradient-to-br from-slate-200 to-slate-300' 
          : 'bg-gradient-to-br from-slate-600 to-slate-700'
        }
        ${isSelected 
          ? 'ring-4 ring-blue-400 ring-opacity-70 shadow-lg' 
          : ''
        }
        ${isLastMove 
          ? 'ring-2 ring-yellow-400 ring-opacity-60' 
          : ''
        }
        ${isInCheck 
          ? `ring-4 ring-red-500 ring-opacity-80 ${prefersReducedMotion ? '' : 'animate-pulse'}` 
          : ''
        }
        ${isLegalMove 
          ? 'ring-2 ring-green-400 ring-opacity-50' 
          : ''
        }
        hover:shadow-md active:shadow-inner
      `}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onMouseEnter={handleMouseEnter}
      onMouseUp={handleMouseUp}
      onTouchEnd={handleTouchEnd}
      role="button"
      tabIndex={-1}
      aria-label={`Square ${getSquareLabel(square)}${piece ? ` with ${piece.type}` : ''}`}
    >
      {/* Legal move indicator */}
      {isLegalMove && !piece && (
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ pointerEvents: 'none' }}
        >
          <div className="w-4 h-4 bg-green-400 rounded-full opacity-80 shadow-lg" />
        </div>
      )}

      {/* Legal move capture indicator */}
      {isLegalMove && piece && (
        <div 
          className="absolute inset-0"
          style={{ pointerEvents: 'none' }}
        >
          <div className="absolute inset-0 border-4 border-green-400 rounded-lg opacity-70 shadow-lg" />
        </div>
      )}

      {/* Piece */}
      {piece && draggedPiece?.sourceSquare !== square && (
        <ChessPiece
          type={piece.type}
          color={piece.color}
          square={square}
          isSelected={isSelected}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
        />
      )}

      {/* Dragged piece overlay */}
      {draggedPiece?.sourceSquare === square && (
        <ChessPiece
          type={draggedPiece.piece.type}
          color={draggedPiece.piece.color}
          square={square}
          isDragging={true}
          dragOffset={dragOffset}
        />
      )}

      {/* Coordinate labels */}
      {showCoordinates && (
        <>
          {isBottomRow && (
            <div className={`
              absolute bottom-0 right-0 text-xs font-medium p-0.5
              ${isLight ? 'text-slate-600' : 'text-slate-300'}
              pointer-events-none select-none
            `}>
              {file}
            </div>
          )}
          {isLeftColumn && (
            <div className={`
              absolute top-0 left-0 text-xs font-medium p-0.5
              ${isLight ? 'text-slate-600' : 'text-slate-300'}
              pointer-events-none select-none
            `}>
              {rank}
            </div>
          )}
        </>
      )}
    </div>
  );
};
