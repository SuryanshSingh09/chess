import ChessBoard from "../ChessBoard";
import MoveHistory from "../MoveHistory/MoveHistory";
import GameOverModal from "../GameOverModal";
import { SOCKET_EVENTS } from "../../constants";
import { useState, useEffect } from "react";
import { getPlayerData, createOnlineGameHandlers } from "../../utils/onlineGameHelpers";
import "../../styles/OnlineGame.css";

export function OnlineGame({
  gameId,
  gameState,
  currentPlayer,
  playerColor,
  gameStatus,
  moves = [],
  onMove,
  onReset,
  onBack,
  emit,
  socketReady,
  currentUser,
  opponentData
}) {
  const [gameStarted, setGameStarted] = useState(false);
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  const [gameWinner, setGameWinner] = useState(null);

  // Get player data
  const players = getPlayerData(playerColor, currentUser, opponentData);

  // Create event handlers
  const { handleMove, handleReset } = createOnlineGameHandlers({
    emit,
    socketReady,
    gameId
  });

  useEffect(() => {
    if (playerColor && !gameStarted) {
      setGameStarted(true);
    }
  }, [playerColor, gameStarted]);

  // Check for game over conditions
  useEffect(() => {
    if (gameStatus && (
      gameStatus.includes('Checkmate') || 
      gameStatus.includes('wins') ||
      gameStatus.includes('Draw')
    )) {
      // Determine winner
      let winner = null;
      if (gameStatus.includes('White wins') || (gameStatus.includes('Checkmate') && currentPlayer === 'black')) {
        winner = playerColor === 'white' ? 'You' : 'Opponent';
      } else if (gameStatus.includes('Black wins') || (gameStatus.includes('Checkmate') && currentPlayer === 'white')) {
        winner = playerColor === 'black' ? 'You' : 'Opponent';
      } else if (gameStatus.includes('Draw')) {
        winner = 'Draw';
      }
      
      setGameWinner(winner);
      setTimeout(() => setShowGameOverModal(true), 1000);
    }
  }, [gameStatus, currentPlayer, playerColor]);

  // Handle modal actions
  const handleAnalyzeGame = () => {
    setShowGameOverModal(false);
    // Review game using move history
    alert('Review your game using the Move History panel. Click any move to see how the position evolved!');
  };
  
  const handleReplay = () => {
    setShowGameOverModal(false);
    // Reset game for rematch with same opponent
    onResetWrapper();
  };
  
  const handleNewGame = () => {
    setShowGameOverModal(false);
    // Exit to find new opponent
    onBack();
  };

  const onMoveWrapper = (from, to, newFen) => {
    handleMove(from, to, newFen, SOCKET_EVENTS);
  };

  const onResetWrapper = () => {
    handleReset(SOCKET_EVENTS);
  };

  return (
    <div className="online-game-wrapper">
      {/* Top Player Bar - Opponent (Compact) */}
      <div className="player-bar-compact player-bar-top">
        <div className="player-compact-info">
          <span className="player-avatar-compact">{players.black.avatar}</span>
          <div className="player-name-compact">{players.black.name}</div>
          <div className="player-rating-compact">⭐ {players.black.rating}</div>
          {currentPlayer === "black" && <span className="turn-dot">●</span>}
        </div>
      </div>

      {/* Main Game Area */}
      <div className="online-game-container">
        {/* Center: Chessboard - Maximum Space */}
        <div className="game-center-area">
          <ChessBoard
            gameState={gameState}
            onMove={onMoveWrapper}
            playerColor={playerColor}
            currentPlayer={currentPlayer}
            gameMode="online"
            onGameStateUpdate={() => {}}
            onPlayerUpdate={() => {}}
            onStatusUpdate={() => {}}
            moveHistory={[]}
            currentMoveIndex={-1}
          />
        </div>

        {/* Right: Move History and Controls */}
        <div className="game-right-panel">
          <MoveHistory
            moves={moves}
            isDarkTheme={true}
          />

          <div className="game-info-box compact">
            <div className="info-item">
              <label>Game ID</label>
              <code>{gameId}</code>
            </div>
            <div className="info-item">
              <label>Your Color</label>
              <span className={`color-badge ${playerColor}`}>
                {playerColor ? playerColor.toUpperCase() : "..."}
              </span>
            </div>
            {gameStatus && (
              <div className="info-item">
                <label>Status</label>
                <span className="status-text">{gameStatus}</span>
              </div>
            )}
          </div>

          <div className="button-group">
            <button
              onClick={onResetWrapper}
              className="btn btn-secondary"
              title="Reset the game"
            >
              🔄 Reset
            </button>
            <button
              onClick={onBack}
              className="btn btn-danger"
              title="Leave game"
            >
              ← Exit
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Player Bar - User (Compact) */}
      <div className="player-bar-compact player-bar-bottom">
        <div className="player-compact-info">
          {currentPlayer === "white" && <span className="turn-dot">●</span>}
          <div className="player-rating-compact">⭐ {players.white.rating}</div>
          <div className="player-name-compact">{players.white.name}</div>
          <span className="player-avatar-compact">{players.white.avatar}</span>
        </div>
      </div>
      
      {/* Game Over Modal */}
      <GameOverModal
        isOpen={showGameOverModal}
        winner={gameWinner}
        gameMode="online"
        onAnalyze={handleAnalyzeGame}
        onReplay={handleReplay}
        onNewGame={handleNewGame}
        onClose={() => setShowGameOverModal(false)}
      />
    </div>
  );
}
