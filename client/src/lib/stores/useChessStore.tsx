import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { chessService } from "@/services/chessService";
import { getLocalStorage, setLocalStorage } from "@/lib/utils";
import { toast } from "sonner";
import type { ChessSettings, GameStatus, ChessMove, DraggedPiece, Square } from "@/types/chess";

interface ChessState {
  // Game state
  fen: string;
  gameStatus: GameStatus;
  moveHistory: ChessMove[];
  lastMove: ChessMove | null;
  
  // UI state
  settings: ChessSettings;
  selectedSquare: Square | null;
  legalMoves: Square[];
  draggedPiece: DraggedPiece | null;
  isAnimating: boolean;
  
  // Actions
  makeMove: (from: Square, to: Square, promotion?: string) => boolean;
  selectSquare: (square: Square) => void;
  clearSelection: () => void;
  resetGame: () => void;
  undoMove: () => void;
  loadPosition: (fen: string) => boolean;
  updateSettings: (settings: Partial<ChessSettings>) => void;
  setDraggedPiece: (draggedPiece: DraggedPiece | null) => void;
  setAnimating: (isAnimating: boolean) => void;
  
  // Persistence
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => void;
  saveToUrl: () => void;
  loadFromUrl: () => void;
  
  // Replay functionality
  loadPositionFromHistory: (upToIndex: number) => boolean;
  
  // PGN functionality
  exportGameToPGN: (headers?: Record<string, string>) => string;
  importGameFromPGN: (pgn: string) => boolean;
}

const DEFAULT_SETTINGS: ChessSettings = {
  orientation: 'w',
  showCoordinates: true,
  showLastMove: true,
  showLegalMoves: true,
  animationDuration: 200,
  soundEnabled: true,
};

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const useChessStore = create<ChessState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    fen: STARTING_FEN,
    gameStatus: chessService.getStatus(),
    moveHistory: [],
    lastMove: null,
    
    settings: DEFAULT_SETTINGS,
    selectedSquare: null,
    legalMoves: [],
    draggedPiece: null,
    isAnimating: false,
    
    makeMove: (from: Square, to: Square, promotion?: string) => {
      const move = chessService.attemptMove(from, to, promotion);
      
      if (move) {
        const newFen = chessService.getFen();
        const newStatus = chessService.getStatus();
        const newHistory = chessService.getHistory();
        
        set({
          fen: newFen,
          gameStatus: newStatus,
          moveHistory: newHistory,
          lastMove: move,
          selectedSquare: null,
          legalMoves: [],
        });
        
        get().saveToLocalStorage();
        get().saveToUrl();
        return true;
      }
      
      return false;
    },
    
    selectSquare: (square: Square) => {
      const { selectedSquare, settings } = get();
      const piece = chessService.getPiece(square);
      
      // If clicking on same square, deselect
      if (selectedSquare === square) {
        set({ selectedSquare: null, legalMoves: [] });
        return;
      }
      
      // If we have a selected square, try to move
      if (selectedSquare) {
        const moveSuccessful = get().makeMove(selectedSquare, square);
        if (!moveSuccessful) {
          // Show error feedback
          toast.error('Invalid move! Please try again.');
          // If move failed and clicked on own piece, select it
          if (piece && piece.color === chessService.getStatus().turn) {
            const legalMoves = settings.showLegalMoves ? chessService.getLegalMoves(square) : [];
            set({ selectedSquare: square, legalMoves });
          } else {
            set({ selectedSquare: null, legalMoves: [] });
          }
        }
      } else {
        // Select piece if it's the current player's turn
        if (piece && piece.color === chessService.getStatus().turn) {
          const legalMoves = settings.showLegalMoves ? chessService.getLegalMoves(square) : [];
          set({ selectedSquare: square, legalMoves });
        }
      }
    },
    
    clearSelection: () => {
      set({ selectedSquare: null, legalMoves: [] });
    },
    
    resetGame: () => {
      chessService.reset();
      const newStatus = chessService.getStatus();
      
      set({
        fen: STARTING_FEN,
        gameStatus: newStatus,
        moveHistory: [],
        lastMove: null,
        selectedSquare: null,
        legalMoves: [],
      });
      
      get().saveToLocalStorage();
      get().saveToUrl();
    },
    
    undoMove: () => {
      const undoneMove = chessService.undo();
      
      if (undoneMove) {
        const newFen = chessService.getFen();
        const newStatus = chessService.getStatus();
        const newHistory = chessService.getHistory();
        const lastMove = newHistory[newHistory.length - 1] || null;
        
        set({
          fen: newFen,
          gameStatus: newStatus,
          moveHistory: newHistory,
          lastMove,
          selectedSquare: null,
          legalMoves: [],
        });
        
        get().saveToLocalStorage();
        get().saveToUrl();
      }
    },
    
    loadPosition: (fen: string) => {
      if (chessService.loadFen(fen)) {
        const newStatus = chessService.getStatus();
        const newHistory = chessService.getHistory();
        const lastMove = newHistory[newHistory.length - 1] || null;
        
        set({
          fen,
          gameStatus: newStatus,
          moveHistory: newHistory,
          lastMove,
          selectedSquare: null,
          legalMoves: [],
        });
        
        get().saveToLocalStorage();
        return true;
      }
      return false;
    },
    
    updateSettings: (newSettings: Partial<ChessSettings>) => {
      const settings = { ...get().settings, ...newSettings };
      set({ settings });
      setLocalStorage('chessSettings', settings);
    },
    
    setDraggedPiece: (draggedPiece: DraggedPiece | null) => {
      set({ draggedPiece });
    },
    
    setAnimating: (isAnimating: boolean) => {
      set({ isAnimating });
    },
    
    saveToLocalStorage: () => {
      const { fen, settings } = get();
      setLocalStorage('chessFen', fen);
      setLocalStorage('chessSettings', settings);
    },
    
    loadFromLocalStorage: () => {
      const savedFen = getLocalStorage('chessFen');
      const savedSettings = getLocalStorage('chessSettings');
      
      if (savedSettings) {
        set({ settings: { ...DEFAULT_SETTINGS, ...savedSettings } });
      }
      
      if (savedFen && savedFen !== STARTING_FEN) {
        get().loadPosition(savedFen);
      }
    },
    
    saveToUrl: () => {
      const { fen } = get();
      if (fen !== STARTING_FEN) {
        const url = new URL(window.location.href);
        url.searchParams.set('fen', fen);
        window.history.replaceState({}, '', url.toString());
      } else {
        const url = new URL(window.location.href);
        url.searchParams.delete('fen');
        window.history.replaceState({}, '', url.toString());
      }
    },
    
    loadFromUrl: () => {
      const url = new URL(window.location.href);
      const fenParam = url.searchParams.get('fen');
      
      if (fenParam) {
        get().loadPosition(fenParam);
      }
    },
    
    loadPositionFromHistory: (upToIndex: number) => {
      const { moveHistory } = get();
      
      if (chessService.loadPositionFromMoves(moveHistory, upToIndex)) {
        const newFen = chessService.getFen();
        const newStatus = chessService.getStatus();
        const lastMove = upToIndex > 0 ? moveHistory[upToIndex - 1] : null;
        
        set({
          fen: newFen,
          gameStatus: newStatus,
          lastMove,
          selectedSquare: null,
          legalMoves: [],
        });
        
        return true;
      }
      
      return false;
    },

    // PGN Import/Export functionality
    exportGameToPGN: (headers?: Record<string, string>) => {
      return chessService.getGamePGN(headers);
    },

    importGameFromPGN: (pgn: string) => {
      const success = chessService.importFromPGN(pgn);
      if (success) {
        const newFen = chessService.getFen();
        const newHistory = chessService.getHistory();
        const newStatus = chessService.getStatus();
        
        set({ 
          fen: newFen,
          gameStatus: newStatus,
          moveHistory: newHistory,
          selectedSquare: null,
          legalMoves: [],
          lastMove: newHistory.length > 0 ? newHistory[newHistory.length - 1] : null
        });
        
        // Update persistence
        get().saveToLocalStorage();
        get().saveToUrl();
        return true;
      }
      return false;
    },
  }))
);

// Initialize from localStorage and URL on first load
if (typeof window !== 'undefined') {
  const store = useChessStore.getState();
  store.loadFromLocalStorage();
  store.loadFromUrl();
}
