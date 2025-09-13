import React, { useState, useEffect } from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { Crown, Edit2, Users } from 'lucide-react';

interface ScoreData {
  player1Name: string;
  player2Name: string;
  player1Score: number;
  player2Score: number;
}

export const ScoreBoard: React.FC = () => {
  const { gameStatus } = useChessStore();
  const [scoreData, setScoreData] = useState<ScoreData>({
    player1Name: 'Player 1',
    player2Name: 'Player 2',
    player1Score: 0,
    player2Score: 0
  });
  const [editingPlayer, setEditingPlayer] = useState<'player1' | 'player2' | null>(null);
  const [tempName, setTempName] = useState('');

  // Update score when game ends
  useEffect(() => {
    if (gameStatus.isGameOver && gameStatus.isCheckmate) {
      const winner = gameStatus.turn === 'w' ? 'player2' : 'player1'; // Opposite of current turn wins
      setScoreData(prev => ({
        ...prev,
        [winner === 'player1' ? 'player1Score' : 'player2Score']: 
          prev[winner === 'player1' ? 'player1Score' : 'player2Score'] + 1
      }));
    }
  }, [gameStatus.isGameOver, gameStatus.isCheckmate, gameStatus.turn]);

  const startEditing = (player: 'player1' | 'player2') => {
    setEditingPlayer(player);
    setTempName(scoreData[`${player}Name`]);
  };

  const saveEdit = () => {
    if (editingPlayer && tempName.trim()) {
      setScoreData(prev => ({
        ...prev,
        [`${editingPlayer}Name`]: tempName.trim()
      }));
    }
    setEditingPlayer(null);
    setTempName('');
  };

  const cancelEdit = () => {
    setEditingPlayer(null);
    setTempName('');
  };

  const resetScores = () => {
    setScoreData(prev => ({
      ...prev,
      player1Score: 0,
      player2Score: 0
    }));
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 shadow-sm transition-colors">
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-4 h-4 text-slate-600 dark:text-slate-400" />
        <h3 className="font-semibold text-slate-700 dark:text-slate-200">Score Board</h3>
      </div>

      <div className="space-y-3">
        {/* Player 1 */}
        <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700 rounded">
          <div className="flex items-center gap-2 flex-1">
            <div className="w-3 h-3 bg-white border border-slate-400 rounded-sm"></div>
            {editingPlayer === 'player1' ? (
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={saveEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveEdit();
                  if (e.key === 'Escape') cancelEdit();
                }}
                className="bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-200 px-2 py-1 rounded text-sm border"
                autoFocus
              />
            ) : (
              <button
                onClick={() => startEditing('player1')}
                className="flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <span className="text-sm font-medium">{scoreData.player1Name}</span>
                <Edit2 className="w-3 h-3 opacity-50" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-slate-700 dark:text-slate-200">
              {scoreData.player1Score}
            </span>
            {gameStatus.turn === 'w' && !gameStatus.isGameOver && (
              <Crown className="w-4 h-4 text-yellow-500" />
            )}
          </div>
        </div>

        {/* Player 2 */}
        <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700 rounded">
          <div className="flex items-center gap-2 flex-1">
            <div className="w-3 h-3 bg-slate-800 dark:bg-slate-200 rounded-sm"></div>
            {editingPlayer === 'player2' ? (
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                onBlur={saveEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveEdit();
                  if (e.key === 'Escape') cancelEdit();
                }}
                className="bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-200 px-2 py-1 rounded text-sm border"
                autoFocus
              />
            ) : (
              <button
                onClick={() => startEditing('player2')}
                className="flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <span className="text-sm font-medium">{scoreData.player2Name}</span>
                <Edit2 className="w-3 h-3 opacity-50" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-slate-700 dark:text-slate-200">
              {scoreData.player2Score}
            </span>
            {gameStatus.turn === 'b' && !gameStatus.isGameOver && (
              <Crown className="w-4 h-4 text-yellow-500" />
            )}
          </div>
        </div>
      </div>

      {/* Reset button */}
      <button
        onClick={resetScores}
        className="mt-3 w-full text-xs px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-600 dark:text-slate-300 rounded transition-colors"
      >
        Reset Scores
      </button>
    </div>
  );
};