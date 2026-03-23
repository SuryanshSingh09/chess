import { useState, useEffect, useRef } from 'react';
import stockfishService from '../services/stockfishService';

/**
 * Custom hook for Stockfish integration
 */
export function useStockfish() {
  const [isReady, setIsReady] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [error, setError] = useState(null);
  const initPromiseRef = useRef(null);

  useEffect(() => {
    // Initialize Stockfish on mount
    if (!initPromiseRef.current) {
      initPromiseRef.current = stockfishService.init()
        .then(() => {
          setIsReady(true);
          console.log('✅ Stockfish ready in hook');
        })
        .catch((err) => {
          console.error('❌ Stockfish init failed:', err);
          setError(err.message);
        });
    }

    // Cleanup on unmount
    return () => {
      stockfishService.stop();
    };
  }, []);

  /**
   * Get move suggestion for current position
   */
  const getSuggestion = async (fen, depth = 15, skillLevel = 20) => {
    if (!isReady) {
      setError('Stockfish not ready');
      return null;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await stockfishService.getBestMove(fen, depth, skillLevel);
      
      // Parse move (e.g., "e2e4" to {from: "e2", to: "e4"})
      const from = result.move.substring(0, 2);
      const to = result.move.substring(2, 4);
      const promotion = result.move.length > 4 ? result.move[4] : undefined;

      const suggestionData = {
        from,
        to,
        promotion,
        score: result.score,
        depth: result.depth,
        notation: result.move
      };

      setSuggestion(suggestionData);
      return suggestionData;
    } catch (err) {
      console.error('❌ Suggestion error:', err);
      setError(err.message);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  /**
   * Analyze position with multiple variations
   */
  const analyzePosition = async (fen, lines = 3, depth = 15) => {
    if (!isReady) {
      setError('Stockfish not ready');
      return null;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const variations = await stockfishService.analyzePosition(fen, lines, depth);
      return variations;
    } catch (err) {
      console.error('❌ Analysis error:', err);
      setError(err.message);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  /**
   * Clear current suggestion
   */
  const clearSuggestion = () => {
    setSuggestion(null);
  };

  /**
   * Stop current analysis
   */
  const stopAnalysis = () => {
    stockfishService.stop();
    setIsAnalyzing(false);
  };

  return {
    isReady,
    isAnalyzing,
    suggestion,
    error,
    getSuggestion,
    analyzePosition,
    clearSuggestion,
    stopAnalysis
  };
}
