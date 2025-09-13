import type { PieceType, PieceColor, Square } from '@/types/chess';

/**
 * Get the Unicode symbol for a chess piece
 */
export const getPieceSymbol = (type: PieceType, color: PieceColor): string => {
  const pieces = {
    w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
    b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
  };
  
  return pieces[color][type];
};

/**
 * Convert square name to coordinates
 */
export const squareToCoords = (square: Square): [number, number] => {
  const file = square.charCodeAt(0) - 97; // a=0, b=1, etc.
  const rank = parseInt(square[1]) - 1;   // 1=0, 2=1, etc.
  return [file, rank];
};

/**
 * Convert coordinates to square name
 */
export const coordsToSquare = (file: number, rank: number): Square => {
  return String.fromCharCode(97 + file) + (rank + 1).toString();
};

/**
 * Get square color (light or dark)
 */
export const getSquareColor = (square: Square): 'light' | 'dark' => {
  const [file, rank] = squareToCoords(square);
  return (file + rank) % 2 === 0 ? 'dark' : 'light';
};

/**
 * Check if a square is on the board edge
 */
export const isEdgeSquare = (square: Square): boolean => {
  const [file, rank] = squareToCoords(square);
  return file === 0 || file === 7 || rank === 0 || rank === 7;
};

/**
 * Get all squares on the board
 */
export const getAllSquares = (): Square[] => {
  const squares: Square[] = [];
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      squares.push(coordsToSquare(file, rank));
    }
  }
  return squares;
};

/**
 * Flip square for black orientation
 */
export const flipSquare = (square: Square, orientation: PieceColor): Square => {
  if (orientation === 'w') return square;
  
  const [file, rank] = squareToCoords(square);
  return coordsToSquare(7 - file, 7 - rank);
};

/**
 * Get the opposite color
 */
export const getOppositeColor = (color: PieceColor): PieceColor => {
  return color === 'w' ? 'b' : 'w';
};

/**
 * Format move for display
 */
export const formatMove = (san: string, moveNumber: number, color: PieceColor): string => {
  if (color === 'w') {
    return `${Math.ceil(moveNumber / 2)}. ${san}`;
  } else {
    return `${Math.ceil(moveNumber / 2)}...${san}`;
  }
};

/**
 * Get piece name for accessibility
 */
export const getPieceName = (type: PieceType, color: PieceColor): string => {
  const colorName = color === 'w' ? 'White' : 'Black';
  const pieceNames = {
    k: 'King',
    q: 'Queen',
    r: 'Rook',
    b: 'Bishop',
    n: 'Knight',
    p: 'Pawn'
  };
  
  return `${colorName} ${pieceNames[type]}`;
};

/**
 * Convert square to algebraic notation for display
 */
export const getSquareLabel = (square: Square): string => {
  return square.toUpperCase();
};

/**
 * Check if coordinates are within board bounds
 */
export const isValidCoordinate = (file: number, rank: number): boolean => {
  return file >= 0 && file < 8 && rank >= 0 && rank < 8;
};

/**
 * Calculate the distance between two squares
 */
export const getSquareDistance = (square1: Square, square2: Square): number => {
  const [file1, rank1] = squareToCoords(square1);
  const [file2, rank2] = squareToCoords(square2);
  
  return Math.max(Math.abs(file1 - file2), Math.abs(rank1 - rank2));
};
