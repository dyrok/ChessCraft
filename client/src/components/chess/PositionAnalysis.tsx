import React from 'react';
import { ChessService } from '@/services/chessService';
import { Activity, Target, TrendingUp, TrendingDown, Minus, Crown } from 'lucide-react';

interface PositionAnalysisProps {
  fen: string;
  className?: string;
}

export const PositionAnalysis: React.FC<PositionAnalysisProps> = ({ fen, className = '' }) => {
  // Use isolated analysis that doesn't affect the main game state
  const analysis = React.useMemo(() => {
    return ChessService.analyzePositionFromFen(fen);
  }, [fen]);

  const getEvaluationIcon = (evaluation: string) => {
    switch (evaluation) {
      case 'winning':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'advantage':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'losing':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'disadvantage':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getEvaluationText = (evaluation: string) => {
    const texts: Record<string, string> = {
      'winning': 'Winning',
      'advantage': 'Advantage',
      'losing': 'Losing',
      'disadvantage': 'Disadvantage',
      'equal': 'Equal'
    };
    return texts[evaluation] || 'Unknown';
  };

  const getEvaluationColor = (evaluation: string) => {
    const colors: Record<string, string> = {
      'winning': 'text-green-600 dark:text-green-400',
      'advantage': 'text-green-500 dark:text-green-300',
      'losing': 'text-red-600 dark:text-red-400',
      'disadvantage': 'text-red-500 dark:text-red-300',
      'equal': 'text-gray-600 dark:text-gray-400'
    };
    return colors[evaluation] || 'text-gray-500';
  };

  return (
    <div className={`p-4 bg-white dark:bg-slate-800 rounded-lg border dark:border-slate-700 shadow-sm transition-colors ${className}`}>
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
        <Activity className="w-4 h-4" />
        Position Analysis
      </h3>

      <div className="space-y-3">
        {/* Position Evaluation */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600 dark:text-slate-300">Position:</span>
          <div className={`flex items-center gap-1 font-medium ${getEvaluationColor(analysis.evaluation)}`}>
            {getEvaluationIcon(analysis.evaluation)}
            {getEvaluationText(analysis.evaluation)}
          </div>
        </div>

        {/* Material Count */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600 dark:text-slate-300">Material:</span>
          <div className="flex items-center gap-1 text-sm">
            <Crown className="w-3 h-3 text-slate-200" />
            <span className="text-slate-700 dark:text-slate-200">{analysis.material.white}</span>
            <span className="text-slate-500 dark:text-slate-400">vs</span>
            <Crown className="w-3 h-3 text-slate-800 dark:text-slate-600" />
            <span className="text-slate-700 dark:text-slate-200">{analysis.material.black}</span>
            <span className={`ml-1 ${Math.abs(analysis.material.difference) > 0 ? 
              analysis.material.difference > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              : 'text-gray-500 dark:text-gray-400'}`}>
              ({analysis.material.difference > 0 ? '+' : ''}{analysis.material.difference})
            </span>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-50 dark:bg-slate-700 rounded p-2">
            <div className="text-lg font-semibold text-slate-700 dark:text-slate-200">{analysis.legalMoves}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Legal Moves</div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-700 rounded p-2">
            <div className="text-lg font-semibold text-slate-700 dark:text-slate-200">{analysis.captures}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Captures</div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-700 rounded p-2">
            <div className="text-lg font-semibold text-slate-700 dark:text-slate-200">{analysis.checks}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Checks</div>
          </div>
        </div>

        {/* Suggestions */}
        {analysis.suggestions.length > 0 && (
          <div className="border-t dark:border-slate-600 pt-3">
            <h4 className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1">
              <Target className="w-3 h-3" />
              Suggestions:
            </h4>
            <ul className="space-y-1">
              {analysis.suggestions.map((suggestion, index) => (
                <li key={index} className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-1">
                  <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};