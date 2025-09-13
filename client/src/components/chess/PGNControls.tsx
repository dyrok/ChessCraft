import React, { useState } from 'react';
import { Download, Upload, FileText, X } from 'lucide-react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { toast } from 'sonner';

export const PGNControls: React.FC = () => {
  const { exportGameToPGN, importGameFromPGN } = useChessStore();
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [pgnText, setPgnText] = useState('');

  const handleExport = () => {
    try {
      const pgn = exportGameToPGN({
        Event: 'Modern Chess Game',
        Site: 'Web Application',
        Date: new Date().toISOString().split('T')[0],
        White: 'Player 1',
        Black: 'Player 2'
      });
      
      // Create download
      const blob = new Blob([pgn], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chess-game-${new Date().toISOString().split('T')[0]}.pgn`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Game exported successfully!');
    } catch (error) {
      toast.error('Failed to export game');
      console.error('Export error:', error);
    }
  };

  const handleImport = () => {
    if (!pgnText.trim()) {
      toast.error('Please enter a valid PGN');
      return;
    }

    const success = importGameFromPGN(pgnText.trim());
    if (success) {
      toast.success('Game imported successfully!');
      setShowImportDialog(false);
      setPgnText('');
    } else {
      toast.error('Invalid PGN format. Please check your input.');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setPgnText(content);
      };
      reader.readAsText(file);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
          title="Export game as PGN"
        >
          <Download className="w-4 h-4" />
          Export PGN
        </button>
        
        <button
          onClick={() => setShowImportDialog(true)}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
          title="Import game from PGN"
        >
          <Upload className="w-4 h-4" />
          Import PGN
        </button>
      </div>

      {/* Import Dialog */}
      {showImportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 shadow-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b dark:border-slate-700">
              <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Import PGN Game
              </h3>
              <button
                onClick={() => setShowImportDialog(false)}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                  Upload PGN file:
                </label>
                <input
                  type="file"
                  accept=".pgn,.txt"
                  onChange={handleFileUpload}
                  className="block w-full text-sm text-slate-500 dark:text-slate-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded file:border-0
                    file:text-sm file:font-medium
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100
                    dark:file:bg-slate-700 dark:file:text-slate-200
                    dark:hover:file:bg-slate-600"
                />
              </div>

              <div className="text-center text-slate-500 dark:text-slate-400">
                or
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                  Paste PGN text:
                </label>
                <textarea
                  value={pgnText}
                  onChange={(e) => setPgnText(e.target.value)}
                  placeholder="Paste your PGN game notation here..."
                  className="w-full h-40 p-3 text-sm border rounded-md resize-none
                    bg-white dark:bg-slate-700
                    border-slate-300 dark:border-slate-600
                    text-slate-700 dark:text-slate-200
                    placeholder:text-slate-500 dark:placeholder:text-slate-400
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                    dark:focus:ring-blue-400"
                />
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400">
                <p className="mb-1"><strong>Tip:</strong> PGN format includes move notation like:</p>
                <code className="text-xs bg-slate-100 dark:bg-slate-700 px-1 rounded">
                  1. e4 e5 2. Nf3 Nc6 3. Bb5 a6...
                </code>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 p-4 border-t dark:border-slate-700">
              <button
                onClick={() => setShowImportDialog(false)}
                className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={!pgnText.trim()}
                className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white rounded-md transition-colors"
              >
                Import Game
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};