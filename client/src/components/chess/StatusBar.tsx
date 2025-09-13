import React from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { Crown, AlertTriangle, Shield, HandMetal, RotateCcw } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const { gameStatus, moveHistory } = useChessStore();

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
    if (gameStatus.isCheckmate) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    if (gameStatus.isCheck) return 'text-red-600 bg-red-50 border-red-200';
    if (gameStatus.isStalemate || gameStatus.isDraw) return 'text-gray-600 bg-gray-50 border-gray-200';
    
    return gameStatus.turn === 'w' 
      ? 'text-slate-700 bg-slate-100 border-slate-200'
      : 'text-slate-100 bg-slate-800 border-slate-600';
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
      <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-md text-slate-600">
        <RotateCcw className="w-4 h-4" />
        <span className="text-sm font-medium">
          Move {moveCount}
        </span>
      </div>

      {/* Game over overlay */}
      {gameStatus.isGameOver && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 rounded-lg">
          <div className="bg-white p-6 rounded-lg shadow-xl text-center max-w-sm">
            <div className="flex justify-center mb-4">
              {getStatusIcon()}
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              Game Over
            </h2>
            <p className="text-slate-600 mb-4">
              {getStatusText()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
