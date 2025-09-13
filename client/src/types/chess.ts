export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';
export type Square = string;

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
  square: Square;
}

export interface ChessMove {
  from: Square;
  to: Square;
  promotion?: PieceType;
  san: string;
  lan: string;
}

export interface GameStatus {
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
  turn: PieceColor;
  winner?: PieceColor | 'draw';
}

export interface ChessSettings {
  orientation: PieceColor;
  showCoordinates: boolean;
  showLastMove: boolean;
  showLegalMoves: boolean;
  animationDuration: number;
  soundEnabled: boolean;
}

export interface DraggedPiece {
  piece: ChessPiece;
  sourceSquare: Square;
}
