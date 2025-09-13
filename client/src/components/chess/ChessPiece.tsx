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

  const pieceStyle: React.CSSProperties = {
    transform: isDragging ? `translate(${dragOffset.x}px, ${dragOffset.y}px)` : undefined,
    zIndex: isDragging ? 1000 : isSelected ? 100 : 10,
    position: isDragging ? 'fixed' : 'relative',
    pointerEvents: isDragging ? 'none' : 'auto',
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
            ? 'text-slate-100 [text-shadow:1px_1px_2px_rgba(0,0,0,0.8)]' 
            : 'text-slate-800 [text-shadow:1px_1px_2px_rgba(255,255,255,0.3)]'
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
