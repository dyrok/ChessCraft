import React from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { Button } from '@/components/ui/button';
import { PGNControls } from './PGNControls';
import { 
  RotateCcw, 
  Undo, 
  Settings, 
  Volume2, 
  VolumeX,
  Rotate3d,
  Eye,
  Map
} from 'lucide-react';
import { toast } from 'sonner';

export const GameControls: React.FC = () => {
  const {
    resetGame,
    undoMove,
    moveHistory,
    settings,
    updateSettings,
    gameStatus
  } = useChessStore();

  const handleReset = () => {
    if (moveHistory.length > 0) {
      resetGame();
      toast.success('Game reset');
    }
  };

  const handleUndo = () => {
    if (moveHistory.length > 0) {
      undoMove();
      toast.info('Move undone');
    }
  };

  const toggleOrientation = () => {
    updateSettings({ 
      orientation: settings.orientation === 'w' ? 'b' : 'w' 
    });
    toast.info(`Board flipped to ${settings.orientation === 'w' ? 'Black' : 'White'} perspective`);
  };

  const toggleCoordinates = () => {
    updateSettings({ showCoordinates: !settings.showCoordinates });
    toast.info(`Coordinates ${!settings.showCoordinates ? 'shown' : 'hidden'}`);
  };

  const toggleLastMove = () => {
    updateSettings({ showLastMove: !settings.showLastMove });
    toast.info(`Last move highlight ${!settings.showLastMove ? 'enabled' : 'disabled'}`);
  };

  const toggleLegalMoves = () => {
    updateSettings({ showLegalMoves: !settings.showLegalMoves });
    toast.info(`Legal moves ${!settings.showLegalMoves ? 'shown' : 'hidden'}`);
  };

  const toggleSound = () => {
    updateSettings({ soundEnabled: !settings.soundEnabled });
    toast.info(`Sound ${!settings.soundEnabled ? 'enabled' : 'disabled'}`);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Primary controls */}
      <div className="flex flex-wrap gap-2 justify-center">
        <Button
          onClick={handleReset}
          variant="outline"
          size="sm"
          disabled={moveHistory.length === 0}
          className="flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </Button>

        <Button
          onClick={handleUndo}
          variant="outline"
          size="sm"
          disabled={moveHistory.length === 0}
          className="flex items-center gap-2"
        >
          <Undo className="w-4 h-4" />
          Undo
        </Button>

        <Button
          onClick={toggleOrientation}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
        >
          <Rotate3d className="w-4 h-4" />
          Flip Board
        </Button>
      </div>

      {/* Settings toggles */}
      <div className="flex flex-wrap gap-2 justify-center">
        <Button
          onClick={toggleCoordinates}
          variant={settings.showCoordinates ? "default" : "outline"}
          size="sm"
          className="flex items-center gap-2"
        >
          <Map className="w-4 h-4" />
          A-H, 1-8
        </Button>

        <Button
          onClick={toggleLegalMoves}
          variant={settings.showLegalMoves ? "default" : "outline"}
          size="sm"
          className="flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          Legal Moves
        </Button>

        <Button
          onClick={toggleLastMove}
          variant={settings.showLastMove ? "default" : "outline"}
          size="sm"
          className="flex items-center gap-2"
        >
          <Settings className="w-4 h-4" />
          Last Move
        </Button>

        <Button
          onClick={toggleSound}
          variant={settings.soundEnabled ? "default" : "outline"}
          size="sm"
          className="flex items-center gap-2"
        >
          {settings.soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
          Sound
        </Button>
      </div>

      {/* PGN Controls */}
      <div className="flex justify-center">
        <PGNControls />
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="text-center text-xs text-slate-500 space-y-1">
        <p><kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">Ctrl+R</kbd> Reset • <kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">Ctrl+Z</kbd> Undo</p>
        <p><kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">↑↓←→</kbd> Navigate • <kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">Enter</kbd> Select • <kbd className="px-1 py-0.5 bg-slate-100 rounded text-xs">Esc</kbd> Clear</p>
      </div>
    </div>
  );
};
