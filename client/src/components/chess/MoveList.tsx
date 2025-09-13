import React, { useRef, useEffect } from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatMove } from '@/utils/chessUtils';

export const MoveList: React.FC = () => {
  const { moveHistory } = useChessStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new moves are added
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moveHistory.length]);

  if (moveHistory.length === 0) {
    return (
      <div className="p-4 text-center text-slate-500">
        <p className="text-sm">No moves yet</p>
        <p className="text-xs mt-1">Moves will appear here as you play</p>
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
    <div className="border rounded-lg bg-white">
      <div className="p-3 border-b bg-slate-50">
        <h3 className="font-semibold text-sm text-slate-700">Move History</h3>
      </div>
      
      <ScrollArea className="h-64">
        <div ref={scrollRef} className="p-2 space-y-1">
          {movePairs.map(({ white, black, moveNumber }) => (
            <div 
              key={moveNumber}
              className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-50 text-sm"
            >
              {/* Move number */}
              <span className="text-slate-500 font-mono text-xs min-w-[2rem]">
                {moveNumber}.
              </span>
              
              {/* White move */}
              <span className="font-medium text-slate-800 min-w-[3rem]">
                {white?.san}
              </span>
              
              {/* Black move */}
              {black && (
                <span className="font-medium text-slate-800 min-w-[3rem]">
                  {black.san}
                </span>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-2 border-t bg-slate-50 text-center">
        <p className="text-xs text-slate-500">
          {moveHistory.length} move{moveHistory.length !== 1 ? 's' : ''} played
        </p>
      </div>
    </div>
  );
};
