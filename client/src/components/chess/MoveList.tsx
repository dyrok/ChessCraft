import React, { useRef, useEffect, useState } from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { formatMove } from '@/utils/chessUtils';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

export const MoveList: React.FC = () => {
  const { moveHistory, loadPosition, resetGame, loadPositionFromHistory } = useChessStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [replayMode, setReplayMode] = useState(false);
  const [currentReplayMove, setCurrentReplayMove] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [replayInterval, setReplayInterval] = useState<NodeJS.Timeout | null>(null);

  // Auto-scroll to bottom when new moves are added
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moveHistory.length]);

  // Replay functions
  const startReplay = () => {
    if (moveHistory.length === 0) return;
    setReplayMode(true);
    setCurrentReplayMove(0);
    resetGame(); // Start from beginning
    toast.info('Replay mode started');
  };

  const exitReplay = () => {
    setReplayMode(false);
    setIsPlaying(false);
    if (replayInterval) clearInterval(replayInterval);
    // Return to current position
    if (moveHistory.length > 0) {
      loadFromMoveHistory(moveHistory.length);
    }
    toast.info('Exited replay mode');
  };

  const loadFromMoveHistory = (moveIndex: number) => {
    const success = loadPositionFromHistory(moveIndex);
    if (!success) {
      console.error('Failed to load position from move history at index:', moveIndex);
      toast.error('Failed to load position');
    }
  };

  const playReplay = () => {
    if (!replayMode || currentReplayMove >= moveHistory.length) return;
    
    setIsPlaying(true);
    const interval = setInterval(() => {
      setCurrentReplayMove(prev => {
        const next = prev + 1;
        if (next >= moveHistory.length) {
          setIsPlaying(false);
          clearInterval(interval);
          return prev;
        }
        loadFromMoveHistory(next);
        return next;
      });
    }, 1000); // 1 second per move
    setReplayInterval(interval);
  };

  const pauseReplay = () => {
    setIsPlaying(false);
    if (replayInterval) {
      clearInterval(replayInterval);
      setReplayInterval(null);
    }
  };

  const goToMove = (moveIndex: number) => {
    if (!replayMode) return;
    setCurrentReplayMove(moveIndex);
    loadFromMoveHistory(moveIndex);
  };

  if (moveHistory.length === 0) {
    return (
      <div className="p-4 text-center text-slate-500 dark:text-slate-400">
        <p className="text-sm">No moves yet</p>
        <p className="text-xs mt-1 dark:text-slate-400">Moves will appear here as you play</p>
      </div>
    );
  }

  // Group moves into pairs (white move, black move)
  const movePairs: Array<{ white?: typeof moveHistory[0], black?: typeof moveHistory[0], moveNumber: number }> = [];
  
  for (let i = 0; i < moveHistory.length; i += 2) {
    movePairs.push({
      white: moveHistory[i],
      black: moveHistory[i + 1],
      moveNumber: Math.floor(i / 2) + 1
    });
  }

  return (
    <div className="border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-700 transition-colors">
      <div className="p-3 border-b bg-slate-50 dark:bg-slate-700 dark:border-slate-600 transition-colors">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-200">Move History</h3>
          {!replayMode ? (
            <Button
              onClick={startReplay}
              variant="outline"
              size="sm"
              disabled={moveHistory.length === 0}
              className="text-xs"
            >
              <Play className="w-3 h-3 mr-1" />
              Replay
            </Button>
          ) : (
            <Button
              onClick={exitReplay}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Exit
            </Button>
          )}
        </div>
        {replayMode && (
          <div className="flex items-center gap-1 mt-2">
            <Button
              onClick={() => goToMove(Math.max(0, currentReplayMove - 1))}
              variant="outline"
              size="sm"
              disabled={currentReplayMove === 0}
            >
              <SkipBack className="w-3 h-3" />
            </Button>
            <Button
              onClick={isPlaying ? pauseReplay : playReplay}
              variant="outline"
              size="sm"
              disabled={currentReplayMove >= moveHistory.length}
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </Button>
            <Button
              onClick={() => goToMove(Math.min(moveHistory.length, currentReplayMove + 1))}
              variant="outline"
              size="sm"
              disabled={currentReplayMove >= moveHistory.length}
            >
              <SkipForward className="w-3 h-3" />
            </Button>
            <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">
              {currentReplayMove} / {moveHistory.length}
            </span>
          </div>
        )}
      </div>
      
      <ScrollArea className="h-64">
        <div ref={scrollRef} className="p-2 space-y-1">
          {movePairs.map(({ white, black, moveNumber }) => {
            const whiteIndex = (moveNumber - 1) * 2;
            const blackIndex = whiteIndex + 1;
            
            return (
              <div 
                key={moveNumber}
                className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-50 text-sm"
              >
                {/* Move number */}
                <span className="text-slate-500 font-mono text-xs min-w-[2rem]">
                  {moveNumber}.
                </span>
                
                {/* White move */}
                <button
                  className={`font-medium min-w-[3rem] text-left transition-colors ${
                    replayMode && currentReplayMove === whiteIndex + 1
                      ? 'text-blue-600 bg-blue-50' 
                      : 'text-slate-800 hover:text-blue-600'
                  }`}
                  onClick={() => replayMode && goToMove(whiteIndex + 1)}
                  disabled={!replayMode}
                >
                  {white?.san}
                </button>
                
                {/* Black move */}
                {black && (
                  <button
                    className={`font-medium min-w-[3rem] text-left transition-colors ${
                      replayMode && currentReplayMove === blackIndex + 1
                        ? 'text-blue-600 bg-blue-50' 
                        : 'text-slate-800 hover:text-blue-600'
                    }`}
                    onClick={() => replayMode && goToMove(blackIndex + 1)}
                    disabled={!replayMode}
                  >
                    {black.san}
                  </button>
                )}
                
                {/* Move annotations */}
                <div className="flex gap-1 ml-auto">
                  {white?.san.includes('+') && (
                    <span className="text-xs text-red-500" title="Check">✓</span>
                  )}
                  {white?.san.includes('#') && (
                    <span className="text-xs text-red-600" title="Checkmate">✗</span>
                  )}
                  {black?.san.includes('+') && (
                    <span className="text-xs text-red-500" title="Check">✓</span>
                  )}
                  {black?.san.includes('#') && (
                    <span className="text-xs text-red-600" title="Checkmate">✗</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
      
      <div className="p-2 border-t bg-slate-50">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            {moveHistory.length} move{moveHistory.length !== 1 ? 's' : ''} played
          </span>
          {replayMode && (
            <span className="font-medium text-blue-600">
              Replay Mode
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
