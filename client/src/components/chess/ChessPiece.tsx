import React from 'react';
import { getPieceSymbol, getPieceName } from '@/utils/chessUtils';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { PieceType, PieceColor, Square } from '@/types/chess';

interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  square: Square;
  isDragging?: boolean;
  dragOffset?: { x: number; y: number };
  isSelected?: boolean;
  onMouseDown?: (event: React.MouseEvent) => void;
  onTouchStart?: (event: React.TouchEvent) => void;
  className?: string;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  square,
  isDragging = false,
  dragOffset = { x: 0, y: 0 },
  isSelected = false,
  onMouseDown,
  onTouchStart,
  className = ''
}) => {
  const symbol = getPieceSymbol(type, color);
  const pieceName = getPieceName(type, color);
  const prefersReducedMotion = useReducedMotion();

  const pieceStyle: React.CSSProperties = isDragging ? {
    position: 'fixed',
    left: `${dragOffset.x}px`,
    top: `${dragOffset.y}px`,
    zIndex: 1000,
    pointerEvents: 'none',
    transform: 'translate(-50%, -50%)', // Center the piece on the cursor
  } : {
    position: 'relative',
    zIndex: isSelected ? 100 : 10,
    pointerEvents: 'auto',
  };

  return (
    <div
      className={`
        absolute inset-0 flex items-center justify-center cursor-pointer
        select-none touch-none
        ${prefersReducedMotion ? '' : 'transition-transform duration-75'}
        ${isSelected && !prefersReducedMotion ? 'scale-110' : prefersReducedMotion ? '' : 'hover:scale-105'}
        ${isDragging ? 'opacity-80' : 'opacity-100'}
        ${className}
      `}
      style={pieceStyle}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      role="button"
      tabIndex={-1}
      aria-label={`${pieceName} on ${square}`}
    >
      <span 
        className={`
          text-4xl md:text-5xl lg:text-6xl font-bold
          drop-shadow-lg ${prefersReducedMotion ? '' : 'transition-all duration-200'}
          ${color === 'w' 
            ? 'text-white [text-shadow:2px_2px_4px_rgba(0,0,0,0.8)]' 
            : 'text-slate-900 [text-shadow:2px_2px_4px_rgba(255,255,255,0.8)]'
          }
        `}
        style={{ 
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
          userSelect: 'none'
        }}
      >
        {symbol}
      </span>
    </div>
  );
};
