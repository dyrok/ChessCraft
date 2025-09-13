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

  /**
   * Analyze the current position
   */
  analyzePosition() {
    const moves = this.chess.moves({ verbose: true });
    const captures = moves.filter(move => move.captured);
    const checks = moves.filter(move => move.san.includes('+'));
    const material = this.calculateMaterial();
    
    return {
      legalMoves: moves.length,
      captures: captures.length,
      checks: checks.length,
      material,
      evaluation: this.evaluatePosition(material),
      suggestions: this.getSuggestions(moves, captures, checks)
    };
  }

  /**
   * Analyze a specific FEN position without affecting the current game state
   */
  static analyzePositionFromFen(fen: string) {
    try {
      // Create isolated chess instance for analysis
      const analysisChess = new Chess(fen);
      const moves = analysisChess.moves({ verbose: true });
      const captures = moves.filter(move => move.captured);
      const checks = moves.filter(move => move.san.includes('+'));
      
      // Calculate material for this position
      const pieces = { w: 0, b: 0 };
      const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
      
      for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
          const square = String.fromCharCode(97 + file) + (8 - rank);
          const piece = analysisChess.get(square as any);
          if (piece) {
            pieces[piece.color] += pieceValues[piece.type];
          }
        }
      }
      
      const material = {
        white: pieces.w,
        black: pieces.b,
        difference: pieces.w - pieces.b
      };
      
      // Evaluate position
      const currentPlayer = analysisChess.turn();
      let evaluation = material.difference;
      if (currentPlayer === 'b') {
        evaluation = -evaluation;
      }
      
      const evaluationLabel = Math.abs(evaluation) >= 5 
        ? (evaluation > 0 ? 'winning' : 'losing')
        : Math.abs(evaluation) >= 2 
        ? (evaluation > 0 ? 'advantage' : 'disadvantage')
        : 'equal';
      
      // Generate suggestions
      const suggestions = [];
      if (captures.length > 0) {
        const bestCapture = captures.reduce((best, current) => {
          const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
          const currentValue = pieceValues[current.captured] || 0;
          const bestValue = pieceValues[best.captured] || 0;
          return currentValue > bestValue ? current : best;
        });
        const pieceNames = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
        suggestions.push(`Consider capturing the ${pieceNames[bestCapture.captured]} with ${bestCapture.san}`);
      }
      
      if (checks.length > 0) {
        suggestions.push(`You can give check with ${checks[0].san}`);
      }
      
      if (moves.length < 5) {
        suggestions.push('Limited mobility - consider improving piece coordination');
      }
      
      const castling = moves.find(move => move.san === 'O-O' || move.san === 'O-O-O');
      if (castling) {
        suggestions.push('Consider castling for king safety');
      }
      
      return {
        legalMoves: moves.length,
        captures: captures.length,
        checks: checks.length,
        material,
        evaluation: evaluationLabel,
        suggestions: suggestions.slice(0, 3)
      };
    } catch (error) {
      console.error('Error analyzing position:', error);
      return {
        legalMoves: 0,
        captures: 0,
        checks: 0,
        material: { white: 0, black: 0, difference: 0 },
        evaluation: 'error',
        suggestions: ['Unable to analyze position']
      };
    }
  }

  private calculateMaterial() {
    const pieces = { w: 0, b: 0 };
    const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const square = String.fromCharCode(97 + file) + (8 - rank) as Square;
        const piece = this.chess.get(square as any);
        if (piece) {
          pieces[piece.color] += pieceValues[piece.type];
        }
      }
    }
    
    return {
      white: pieces.w,
      black: pieces.b,
      difference: pieces.w - pieces.b
    };
  }

  private evaluatePosition(material: { white: number; black: number; difference: number }) {
    const currentPlayer = this.chess.turn();
    let evaluation = material.difference;
    
    // Adjust for turn
    if (currentPlayer === 'b') {
      evaluation = -evaluation;
    }
    
    // Simple evaluation categories
    if (Math.abs(evaluation) >= 5) {
      return evaluation > 0 ? 'winning' : 'losing';
    } else if (Math.abs(evaluation) >= 2) {
      return evaluation > 0 ? 'advantage' : 'disadvantage';
    } else {
      return 'equal';
    }
  }

  private getSuggestions(moves: any[], captures: any[], checks: any[]) {
    const suggestions = [];
    
    if (captures.length > 0) {
      const bestCapture = captures.reduce((best, current) => {
        const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
        const currentValue = pieceValues[current.captured] || 0;
        const bestValue = pieceValues[best.captured] || 0;
        return currentValue > bestValue ? current : best;
      });
      suggestions.push(`Consider capturing the ${this.getPieceDisplayName(bestCapture.captured)} with ${bestCapture.san}`);
    }
    
    if (checks.length > 0) {
      suggestions.push(`You can give check with ${checks[0].san}`);
    }
    
    if (moves.length < 5) {
      suggestions.push('Limited mobility - consider improving piece coordination');
    }
    
    const castling = moves.find(move => move.san === 'O-O' || move.san === 'O-O-O');
    if (castling) {
      suggestions.push('Consider castling for king safety');
    }
    
    return suggestions.slice(0, 3); // Limit to 3 suggestions
  }

  private getPieceDisplayName(piece: string): string {
    const names = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
    return names[piece] || piece;
  }

  /**
   * Export game to PGN format
   */
  exportToPGN(): string {
    return this.chess.pgn();
  }

  /**
   * Import game from PGN string
   */
  importFromPGN(pgn: string): boolean {
    try {
      this.chess.loadPgn(pgn);
      return true;
    } catch (error) {
      console.error('Invalid PGN string:', pgn, error);
      return false;
    }
  }

  /**
   * Get current game in PGN format with headers (side-effect free)
   */
  getGamePGN(headers?: Record<string, string>): string {
    // Create a clone to avoid mutating the current game state
    const clonePgn = this.chess.pgn();
    const cloneChess = new Chess();
    cloneChess.loadPgn(clonePgn);
    
    const defaultHeaders = {
      Event: 'Modern Chess Game',
      Site: 'Web Application',
      Date: new Date().toISOString().split('T')[0],
      Round: '1',
      White: 'Player 1',
      Black: 'Player 2',
      Result: this.getGameResult(),
      ...headers
    };

    let pgnHeaders = '';
    for (const [key, value] of Object.entries(defaultHeaders)) {
      pgnHeaders += `[${key} "${value}"]\n`;
    }

    return pgnHeaders + '\n' + cloneChess.pgn();
  }

  private getGameResult(): string {
    const status = this.getStatus();
    if (status.isCheckmate) {
      return status.turn === 'w' ? '0-1' : '1-0';
    } else if (status.isDraw) {
      return '1/2-1/2';
    } else {
      return '*';
    }
  }
}

// Export singleton instance
export const chessService = new ChessService();
