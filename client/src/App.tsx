import React, { useEffect } from "react";
import { ChessBoard } from "./components/chess/ChessBoard";
import { StatusBar } from "./components/chess/StatusBar";
import { GameControls } from "./components/chess/GameControls";
import { MoveList } from "./components/chess/MoveList";
import { useChessStore } from "./lib/stores/useChessStore";
import { ThemeProvider } from "./components/theme-provider";
import { ThemeToggle } from "./components/ui/theme-toggle";
import { Toaster } from "sonner";
import "@fontsource/inter";

function App() {
  const { loadFromLocalStorage, loadFromUrl } = useChessStore();

  // Initialize game state on app load
  useEffect(() => {
    loadFromLocalStorage();
    loadFromUrl();
  }, [loadFromLocalStorage, loadFromUrl]);

  return (
    <ThemeProvider defaultTheme="system" storageKey="chess-ui-theme">
      <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800 transition-colors">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-slate-100">
              Modern Chess
            </h1>
            <ThemeToggle />
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-sm md:text-base">
            A responsive, modern chess experience powered by chess.js
          </p>
        </div>

        {/* Main game layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left column: Move list (desktop) */}
          <div className="hidden lg:block">
            <MoveList />
          </div>

          {/* Center column: Game board and status */}
          <div className="space-y-4">
            <StatusBar />
            <ChessBoard />
            <GameControls />
          </div>

          {/* Right column: Move list (mobile, shown below board) */}
          <div className="lg:hidden">
            <MoveList />
          </div>

          {/* Right column: Additional info (desktop) */}
          <div className="hidden lg:block space-y-4">
            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 shadow-sm transition-colors">
              <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-3">Game Info</h3>
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p><strong>Engine:</strong> chess.js</p>
                <p><strong>Format:</strong> Standard Chess</p>
                <p><strong>Controls:</strong> Drag & Drop, Click to Move</p>
                <p><strong>Features:</strong> Full rules validation</p>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 shadow-sm transition-colors">
              <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-3">Quick Help</h3>
              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p>• <strong>Click</strong> or <strong>tap</strong> to select pieces</p>
                <p>• <strong>Drag & drop</strong> to move pieces</p>
                <p>• <strong>Arrow keys</strong> for keyboard navigation</p>
                <p>• <strong>Enter</strong> to confirm selection</p>
                <p>• <strong>Escape</strong> to clear selection</p>
                <p>• Green dots show legal moves</p>
                <p>• Red ring indicates check</p>
                <p>• Yellow ring shows last move</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>
            Built with React, TypeScript, Tailwind CSS, and chess.js
          </p>
        </div>
      </div>

        {/* Toast notifications */}
        <Toaster 
          position="bottom-right" 
          toastOptions={{
            duration: 2000,
            className: 'dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700'
          }}
        />
      </div>
    </ThemeProvider>
  );
}

export default App;
