import React, { useState, useEffect } from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { Crown, AlertTriangle, Shield, HandMetal, RotateCcw, X, RefreshCw } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const { gameStatus, moveHistory, resetGame } = useChessStore();
  const [showGameOver, setShowGameOver] = useState(true);

  // Reset dialog visibility when game ends
  useEffect(() => {
    if (gameStatus.isGameOver) {
      setShowGameOver(true);
    }
  }, [gameStatus.isGameOver]);

  const getStatusIcon = () => {
    if (gameStatus.isCheckmate) {
      return <Crown className="w-5 h-5 text-yellow-500" />;
    }
    if (gameStatus.isCheck) {
      return <AlertTriangle className="w-5 h-5 text-red-500" />;
    }
    if (gameStatus.isStalemate) {
      return <HandMetal className="w-5 h-5 text-gray-500" />;
    }
    if (gameStatus.isDraw) {
      return <Shield className="w-5 h-5 text-blue-500" />;
    }
    return null;
  };

  const getStatusText = () => {
    if (gameStatus.isCheckmate) {
      const winner = gameStatus.turn === 'w' ? 'Black' : 'White';
      return `Checkmate! ${winner} wins`;
    }
    if (gameStatus.isCheck) {
      const player = gameStatus.turn === 'w' ? 'White' : 'Black';
      return `${player} is in check`;
    }
    if (gameStatus.isStalemate) {
      return 'Stalemate - Draw';
    }
    if (gameStatus.isDraw) {
      return 'Draw';
    }
    
    const player = gameStatus.turn === 'w' ? 'White' : 'Black';
    return `${player} to move`;
  };

  const getStatusColor = () => {
    if (gameStatus.isCheckmate) return 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-900/20 dark:border-yellow-700';
    if (gameStatus.isCheck) return 'text-red-600 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-900/20 dark:border-red-700';
    if (gameStatus.isStalemate || gameStatus.isDraw) return 'text-gray-600 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-900/20 dark:border-gray-700';
    
    return gameStatus.turn === 'w' 
      ? 'text-slate-700 bg-slate-100 border-slate-200 dark:text-slate-200 dark:bg-slate-700 dark:border-slate-600'
      : 'text-slate-100 bg-slate-800 border-slate-600 dark:text-slate-100 dark:bg-slate-700 dark:border-slate-500';
  };

  const moveCount = Math.ceil(moveHistory.length / 2);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 p-4">
      {/* Main status */}
      <div className={`
        flex items-center gap-3 px-4 py-2 rounded-lg border
        transition-all duration-200 min-w-0 flex-1
        ${getStatusColor()}
      `}>
        {getStatusIcon()}
        <span className="font-semibold text-sm sm:text-base">
          {getStatusText()}
        </span>
      </div>

      {/* Move counter */}
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-md text-slate-600 dark:text-slate-300 transition-colors">
        <RotateCcw className="w-4 h-4" />
        <span className="text-sm font-medium">
          Move {moveCount}
        </span>
      </div>

      {/* Game over overlay */}
      {gameStatus.isGameOver && showGameOver && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 rounded-lg">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-xl text-center max-w-sm transition-colors relative">
            {/* Close button */}
            <button
              onClick={() => setShowGameOver(false)}
              className="absolute top-2 right-2 p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            </button>
            
            <div className="flex justify-center mb-4">
              {getStatusIcon()}
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
              Game Over
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              {getStatusText()}
            </p>
            
            {/* Action buttons */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => {
                  resetGame();
                  setShowGameOver(false);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                New Game
              </button>
              <button
                onClick={() => setShowGameOver(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-700 dark:text-slate-200 rounded-md transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
