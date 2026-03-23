import ChessBoard from "../ChessBoard";
import MoveHistory from "../MoveHistory/MoveHistory";
import MoveAnalyzer from "../MoveAnalyzer";
import GameOverModal from "../GameOverModal";
import { DIFFICULTY_CONFIG } from "../../utils/aiEngine";
import { INITIAL_FEN } from "../../constants";
import { useStockfish } from "../../hooks/useStockfish";
import moveExplainerService from "../../services/moveExplainerService";
import gameService from "../../services/gameService";
import { useState, useEffect } from "react";
import "../../styles/OnlineGame.css";

export function ComputerGame({
  gameState,
  currentPlayer,
  playerColor = 'white',
  gameStatus,
  moveHistory,
  currentMoveIndex,
  onMove,
  onGameStateUpdate,
  onPlayerUpdate,
  onStatusUpdate,
  onAddMove,
  onSelectMove,
  onBack,
  currentUser,
  difficulty = 'medium'
}) {
  const username = currentUser?.username || "Player";
  const userRating = currentUser?.rating || 1200;
  const userAvatar = currentUser?.avatar || "👤";
  
  // Stockfish integration
  const { isReady, isAnalyzing, suggestion, getSuggestion, clearSuggestion } = useStockfish();
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [hintExplanation, setHintExplanation] = useState(null);
  
  // Game over modal state
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  const [gameWinner, setGameWinner] = useState(null);
  
  // Check for game over conditions
  useEffect(() => {
    if (gameStatus && (
      gameStatus.includes('Checkmate') || 
      gameStatus.includes('wins') ||
      gameStatus.includes('Draw')
    )) {
      // Determine winner
      let winner = null;
      if (gameStatus.includes('White wins') || gameStatus === 'Checkmate! You win!') {
        winner = 'You';
      } else if (gameStatus.includes('Black wins') || gameStatus === 'Checkmate! Computer wins!') {
        winner = 'Computer';
      } else if (gameStatus.includes('Draw')) {
        winner = 'Draw';
      }
      
      setGameWinner(winner);
      // Show modal after a short delay for dramatic effect
      setTimeout(() => setShowGameOverModal(true), 1000);
    }
  }, [gameStatus]);
  
  // Handle modal actions
  const handleAnalyzeGame = () => {
    setShowGameOverModal(false);
    // Scroll to move history to review the game
    alert('Review your game using the Move History panel on the right. Click any move to see the position. Use the "💡 Get Idea" button to analyze critical positions with Stockfish!');
  };
  
  const handleReplay = async () => {
    setShowGameOverModal(false);
    
    // Save the completed game to backend
    try {
      const result = gameWinner === 'You' ? playerColor : 
                     gameWinner === 'Computer' ? (playerColor === 'white' ? 'black' : 'white') : 'draw';
      
      await gameService.saveGame({
        gameMode: 'computer',
        playerColor: playerColor,
        moves: moveHistory,
        result: result,
        opponent: `Computer (${difficulty})`
      });
      
      console.log('✅ Game saved successfully');
    } catch (error) {
      console.error('❌ Failed to save game:', error);
    }
    
    // Switch colors for replay
    const newColor = playerColor === 'white' ? 'black' : 'white';
    
    // Reset the game state to initial position
    onGameStateUpdate(INITIAL_FEN);
    onPlayerUpdate('white');
    onStatusUpdate('');
    setHintExplanation(null);
    clearSuggestion();
    
    // Trigger color change by navigating back and restarting
    // This is a simple approach - the proper way would be to pass color state up
    alert(`Starting new game! You will now play as ${newColor === 'white' ? 'White' : 'Black'}. This will reload the game.`);
    onBack();
  };
  
  const handleNewGame = () => {
    setShowGameOverModal(false);
    // Navigate back to difficulty selection menu
    onBack();
  };
  
  // Get computer info based on difficulty
  const computerConfig = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.medium;
  const computerName = `Computer (${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)})`;
  const computerRating = computerConfig.rating;
  const computerAvatar = "🤖";

  // Determine players based on selected color
  const whitePlayer = playerColor === 'white' ? {
    name: username,
    rating: userRating,
    avatar: userAvatar
  } : {
    name: computerName,
    rating: computerRating,
    avatar: computerAvatar
  };
  
  const blackPlayer = playerColor === 'black' ? {
    name: username,
    rating: userRating,
    avatar: userAvatar
  } : {
    name: computerName,
    rating: computerRating,
    avatar: computerAvatar
  };

  // Handle suggestion request
  const handleGetSuggestion = async () => {
    if (currentPlayer !== playerColor) {
      return; // Only suggest on player's turn
    }
    
    if (suggestion) {
      clearSuggestion();
      setShowAnalysis(false);
      setHintExplanation(null);
    } else {
      // Get FEN from gameState
      const fen = gameState.fen();
      console.log('🔍 Requesting suggestion for position:', fen);
      const result = await getSuggestion(fen, 15, 20);
      if (result) {
        console.log('✅ Got suggestion:', result);
        setShowAnalysis(true);
        
        // Generate explanation
        const explanation = moveExplainerService.explainMove(
          fen, 
          result.notation, 
          result.score
        );
        setHintExplanation(explanation);
      } else {
        console.error('❌ Failed to get suggestion');
      }
    }
  };

  return (
    <div className="online-game-wrapper">
      {/* Top Player Bar - Computer (Black) */}
      <div className="player-bar-compact player-bar-top">
        <div className="player-compact-info">
          <span className="player-avatar-compact">{blackPlayer.avatar}</span>
          <div className="player-name-compact">{blackPlayer.name}</div>
          <div className="player-rating-compact">⭐ {blackPlayer.rating}</div>
          {currentPlayer === "black" && <span className="turn-dot">●</span>}
        </div>
      </div>

      {/* Main Game Area */}
      <div className="online-game-container">
        {/* Center: Chessboard - Maximum Space */}
        <div className="game-center-area">
          <ChessBoard
            gameState={gameState}
            onMove={null}
            playerColor={playerColor}
            currentPlayer={currentPlayer}
            gameMode="computer"
            onGameStateUpdate={onGameStateUpdate}
            onPlayerUpdate={onPlayerUpdate}
            onStatusUpdate={onStatusUpdate}
            onAddMove={onAddMove}
            currentMoveIndex={currentMoveIndex}
            moveHistory={moveHistory}
            difficulty={difficulty}
            suggestion={suggestion}
          />
        </div>

        {/* Right: Move History and Controls */}
        <div className="game-right-panel" style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          maxHeight: '100%',
          overflow: 'hidden'
        }}>
          {/* Scrollable content area */}
          <div style={{
            flex: '1',
            overflowY: 'auto',
            overflowX: 'hidden',
            paddingBottom: '10px'
          }}>
            <MoveHistory
              moves={moveHistory}
              currentMoveIndex={currentMoveIndex}
              onSelectMove={onSelectMove}
              isDarkTheme={true}
            />

            <MoveAnalyzer 
              gameState={gameState}
              currentPlayer={currentPlayer}
            />

            <div className="game-info-box compact" style={{ marginTop: '12px' }}>
              <div className="info-item">
                <label>Difficulty</label>
                <span className="difficulty-badge" style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontWeight: '600',
                  fontSize: '13px',
                  display: 'inline-block'
                }}>
                  {difficulty.toUpperCase()}
                </span>
              </div>
              <div className="info-item">
                <label>Your Color</label>
                <span className="color-badge white">WHITE</span>
              </div>
              {gameStatus && (
                <div className="info-item">
                  <label>Status</label>
                  <span className="status-text">{gameStatus}</span>
                </div>
              )}
            </div>

            <div className="move-nav" style={{
              textAlign: 'center',
              padding: '10px',
              background: '#16213e',
              borderRadius: '8px',
              color: '#a0a0a0',
              fontSize: '12px',
              border: '1px solid #0f3460',
              marginTop: '12px'
            }}>
              <small>← Arrow keys to navigate moves →</small>
            </div>

            {/* Stockfish Analysis */}
            {showAnalysis && suggestion && (
              <div className="game-info-box" style={{
                background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
                border: '2px solid #60a5fa',
                animation: 'pulse 2s infinite',
                marginTop: '12px'
              }}>
                <div className="info-item">
                  <label style={{ color: '#dbeafe' }}>💡 Best Move</label>
                  <div style={{
                    color: '#fff',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    marginTop: '5px'
                  }}>
                    {suggestion.from.toUpperCase()} → {suggestion.to.toUpperCase()}
                  </div>
                </div>
                <div className="info-item">
                  <label style={{ color: '#dbeafe' }}>Evaluation</label>
                  <div style={{
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    {typeof suggestion.score === 'number' 
                      ? `${suggestion.score > 0 ? '+' : ''}${suggestion.score.toFixed(2)}`
                      : suggestion.score}
                  </div>
                </div>
                
                {hintExplanation && (
                  <div className="info-item" style={{ marginTop: '12px' }}>
                    <label style={{ color: '#dbeafe', fontSize: '12px' }}>
                      💡 Why this move?
                      </label>
                    <div style={{
                      color: '#e0f2fe',
                      fontSize: '13px',
                      lineHeight: '1.5',
                      marginTop: '6px'
                    }}>
                      {hintExplanation.explanation}
                    </div>
                  </div>
                )}
                
                <small style={{ color: '#dbeafe', fontSize: '11px', display: 'block', marginTop: '10px' }}>
                  Depth: {suggestion.depth} • Powered by Stockfish
                </small>
              </div>
            )}
          </div>

          {/* Fixed button area at bottom */}
          <div style={{
            flexShrink: 0,
            paddingTop: '15px',
            borderTop: '1px solid #0f3460',
            background: '#1a1a2e'
          }}>
            <div className="button-group" style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              margin: 0
            }}>
              {/* Suggestion Button */}
              <button
                onClick={handleGetSuggestion}
                className="btn btn-hint"
                disabled={!isReady || currentPlayer !== "white" || isAnalyzing}
                style={{
                  background: suggestion 
                    ? 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)'
                    : isReady 
                    ? 'linear-gradient(135deg, #3b82f6 0%, #1e3a8a 100%)'
                    : 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                  color: 'white',
                  border: 'none',
                  opacity: (!isReady || currentPlayer !== "white" || isAnalyzing) ? 0.7 : 1,
                  cursor: (!isReady || currentPlayer !== "white" || isAnalyzing) ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '700',
                  padding: '14px 15px',
                  minHeight: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%'
                }}
                title={
                  !isReady ? '⏳ Stockfish engine is loading...' :
                  currentPlayer !== "white" ? "⏸️ Wait for your turn (you play as White)" :
                  isAnalyzing ? '🔄 Analyzing position...' :
                  suggestion ? '👁️ Click to hide the suggested move' : '💡 Get best move suggestion from Stockfish'
                }
              >
                {!isReady ? '⏳ Loading...' :
                 isAnalyzing ? '⏳ Analyzing...' : 
                 suggestion ? '👁️ Hide Hint' : 
                 '💡 Get Hint'}
              </button>

              <button
                onClick={onBack}
                className="btn btn-danger"
                title="Back to difficulty selection"
                style={{
                  fontSize: '14px',
                  padding: '14px 15px',
                  minHeight: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%'
                }}
              >
                ← Back
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Player Bar - User (White) */}
      <div className="player-bar-compact player-bar-bottom">
        <div className="player-compact-info">
          {currentPlayer === "white" && <span className="turn-dot">●</span>}
          <div className="player-rating-compact">⭐ {whitePlayer.rating}</div>
          <div className="player-name-compact">{whitePlayer.name}</div>
          <span className="player-avatar-compact">{whitePlayer.avatar}</span>
        </div>
      </div>
      
      {/* Game Over Modal */}
      <GameOverModal
        isOpen={showGameOverModal}
        winner={gameWinner}
        gameMode="computer"
        onAnalyze={handleAnalyzeGame}
        onReplay={handleReplay}
        onNewGame={handleNewGame}
        onClose={() => setShowGameOverModal(false)}
      />
    </div>
  );
}
