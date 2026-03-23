import React, { useState, useEffect } from 'react';
import stockfishService from '../services/stockfishService';
import moveExplainerService from '../services/moveExplainerService';
import '../styles/MoveAnalyzer.css';

const MoveAnalyzer = ({ gameState, currentPlayer }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [error, setError] = useState(null);
  const [engineReady, setEngineReady] = useState(false);

  // Initialize Stockfish engine using the existing service
  useEffect(() => {
    const initEngine = async () => {
      try {
        console.log('🔄 MoveAnalyzer: Initializing Stockfish service...');
        const ready = await stockfishService.init();
        if (ready) {
          console.log('✅ MoveAnalyzer: Stockfish service ready');
          setEngineReady(true);
          setError(null);
        } else {
          console.error('❌ MoveAnalyzer: Stockfish init returned false');
          setError('Failed to initialize chess engine. Please refresh the page.');
        }
      } catch (err) {
        console.error('❌ MoveAnalyzer: Failed to initialize Stockfish:', err);
        setError('Failed to load chess engine: ' + (err.message || 'Unknown error'));
      }
    };

    initEngine();
  }, []);

  const analyzePosition = async () => {
    if (!engineReady) {
      setError('Chess engine not ready');
      console.error('❌ Engine not ready');
      return;
    }

    if (!gameState) {
      setError('No game state provided');
      console.error('❌ No game state');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setExplanation(null);

    try {
      // Get FEN - handle both Chess.js instance and direct FEN string
      let fen;
      if (typeof gameState === 'string') {
        fen = gameState;
      } else if (typeof gameState.fen === 'function') {
        fen = gameState.fen();
      } else if (gameState.fen) {
        fen = gameState.fen;
      } else {
        throw new Error('Cannot extract FEN from game state');
      }
      
      console.log('🔍 Analyzing position:', fen);
      
      const result = await stockfishService.getBestMove(fen, 15, 20);
      
      console.log('✅ Analysis result:', result);
      
      const analysisData = {
        move: result.move,
        from: result.move.slice(0, 2),
        to: result.move.slice(2, 4),
        promotion: result.move.length > 4 ? result.move[4] : null,
        evaluation: result.score / 100, // Convert centipawns to pawns
        depth: result.depth
      };
      
      setAnalysis(analysisData);
      
      // Generate AI explanation
      const aiExplanation = moveExplainerService.explainMove(
        fen, 
        result.move, 
        result.score
      );
      setExplanation(aiExplanation);
      
      setIsAnalyzing(false);
    } catch (err) {
      console.error('❌ Analysis error:', err);
      setError('Analysis failed: ' + err.message);
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeClick = () => {
    if (isAnalyzing) {
      return;
    }
    analyzePosition();
  };

  const formatMove = (move) => {
    if (!move) return '';
    const from = move.from.toUpperCase();
    const to = move.to.toUpperCase();
    const promotion = move.promotion ? `=${move.promotion.toUpperCase()}` : '';
    return `${from} → ${to}${promotion}`;
  };

  const formatEvaluation = (evaluation) => {
    if (evaluation === null || evaluation === undefined) return '...';
    if (typeof evaluation === 'string') return evaluation; // Mate notation
    const sign = evaluation >= 0 ? '+' : '';
    return `${sign}${evaluation.toFixed(2)}`;
  };

  return (
    <div className="move-analyzer">
      {!engineReady && !error && (
        <div style={{ 
          padding: '10px', 
          textAlign: 'center', 
          color: '#888',
          fontSize: '13px'
        }}>
          ⏳ Loading chess engine...
        </div>
      )}
      
      <button 
        className="analyze-button"
        onClick={handleAnalyzeClick}
        disabled={!engineReady || isAnalyzing || !gameState}
      >
        {isAnalyzing ? (
          <>
            <span className="spinner"></span>
            Thinking...
          </>
        ) : (
          <>
            💡 Get Idea
          </>
        )}
      </button>

      {error && (
        <div className="analysis-error">
          ⚠️ {error}
        </div>
      )}

      {analysis && (
        <div className="analysis-result">
          <div className="analysis-header">
            <span className="analysis-label">Best Move</span>
            <span className="analysis-evaluation">{formatEvaluation(analysis.evaluation)}</span>
          </div>
          <div className="analysis-move">
            {formatMove(analysis)}
          </div>
          
          {explanation && (
            <div className="analysis-explanation">
              <div className="explanation-header">
                <span className="explanation-icon">💡</span>
                <span className="explanation-title">Why this move?</span>
              </div>
              <p className="explanation-text">{explanation.explanation}</p>
            </div>
          )}
          
          <div className="analysis-footer">
            Depth: {analysis.depth} • Engine: Stockfish 18
          </div>
        </div>
      )}
    </div>
  );
};

export default MoveAnalyzer;
