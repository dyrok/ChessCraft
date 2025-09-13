import { Chess } from 'chess.js';
import type { ChessMove, GameStatus, Square, PieceColor } from '@/types/chess';

export class ChessService {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = new Chess(fen);
  }

  /**
   * Attempt to make a move on the chess board
   */
  attemptMove(from: Square, to: Square, promotion?: string): ChessMove | null {
    try {
      const moveOptions: any = { from, to };
      if (promotion) {
        moveOptions.promotion = promotion;
      }

      const move = this.chess.move(moveOptions);
      if (move) {
        return {
          from: move.from,
          to: move.to,
          promotion: move.promotion as any,
          san: move.san,
          lan: move.lan
        };
      }
      return null;
    } catch (error) {
      console.warn('Invalid move attempted:', { from, to, promotion }, error);
      return null;
    }
  }

  /**
   * Get current FEN string
   */
  getFen(): string {
    return this.chess.fen();
  }

  /**
   * Get current game status
   */
  getStatus(): GameStatus {
    return {
      isCheck: this.chess.inCheck(),
      isCheckmate: this.chess.isCheckmate(),
      isStalemate: this.chess.isStalemate(),
      isDraw: this.chess.isDraw(),
      isGameOver: this.chess.isGameOver(),
      turn: this.chess.turn() as PieceColor,
      winner: this.chess.isCheckmate() 
        ? (this.chess.turn() === 'w' ? 'b' : 'w')
        : this.chess.isDraw() 
        ? 'draw' 
        : undefined
    };
  }

  /**
   * Reset the game to starting position
   */
  reset(): void {
    this.chess.reset();
  }

  /**
   * Load a position from FEN
   */
  loadFen(fen: string): boolean {
    try {
      this.chess.load(fen);
      return true;
    } catch (error) {
      console.error('Invalid FEN string:', fen, error);
      return false;
    }
  }

  /**
   * Undo the last move
   */
  undo(): ChessMove | null {
    const move = this.chess.undo();
    return move ? {
      from: move.from,
      to: move.to,
      promotion: move.promotion as any,
      san: move.san,
      lan: move.lan
    } : null;
  }

  /**
   * Get legal moves for a square
   */
  getLegalMoves(square?: Square): string[] {
    const moves = this.chess.moves({ 
      square: square as any, 
      verbose: true 
    });
    return moves.map((move: any) => move.to);
  }

  /**
   * Get all legal moves
   */
  getAllLegalMoves(): ChessMove[] {
    const moves = this.chess.moves({ verbose: true });
    return moves.map((move: any) => ({
      from: move.from,
      to: move.to,
      promotion: move.promotion as any,
      san: move.san,
      lan: move.lan
    }));
  }

  /**
   * Get the current board position
   */
  getBoard() {
    return this.chess.board();
  }

  /**
   * Get move history
   */
  getHistory(): ChessMove[] {
    const history = this.chess.history({ verbose: true });
    return history.map((move: any) => ({
      from: move.from,
      to: move.to,
      promotion: move.promotion as any,
      san: move.san,
      lan: move.lan
    }));
  }

  /**
   * Load position by replaying moves from history up to a specific index
   */
  loadPositionFromMoves(moves: ChessMove[], upToIndex: number): boolean {
    try {
      // Reset to starting position
      this.chess.reset();
      
      // Apply moves up to the specified index
      for (let i = 0; i < upToIndex && i < moves.length; i++) {
        const move = moves[i];
        const moveOptions: any = { from: move.from, to: move.to };
        if (move.promotion) {
          moveOptions.promotion = move.promotion;
        }
        
        const result = this.chess.move(moveOptions);
        if (!result) {
          console.error('Failed to apply move during replay:', move, 'at index', i);
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error during move replay:', error);
      return false;
    }
  }

  /**
   * Get ASCII representation of the board (for debugging)
   */
  ascii(): string {
    return this.chess.ascii();
  }

  /**
   * Check if a square is under attack
   */
  isSquareAttacked(square: Square, color: PieceColor): boolean {
    return this.chess.isAttacked(square as any, color);
  }

  /**
   * Get piece at square
   */
  getPiece(square: Square) {
    return this.chess.get(square as any);
  }
}

// Export singleton instance
export const chessService = new ChessService();
