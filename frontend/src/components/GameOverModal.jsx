import React from 'react';
import '../styles/GameOverModal.css';

const GameOverModal = ({ 
  isOpen, 
  winner, 
  gameMode,
  onAnalyze, 
  onReplay, 
  onNewGame, 
  onClose 
}) => {
  if (!isOpen) return null;

  const isVictory = winner === 'You' || winner?.includes('Player');
  const isDraw = winner === 'Draw';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          {isDraw ? (
            <div className="trophy-animation">
              <span className="trophy-icon">🤝</span>
            </div>
          ) : (
            <div className="trophy-animation">
              <span className="trophy-icon">🏆</span>
            </div>
          )}
        </div>

        <h2 className="modal-title">
          {isVictory ? 'Victory!' : isDraw ? 'Draw!' : 'Game Over'}
        </h2>
        
        <p className="modal-subtitle">
          {isVictory 
            ? `Congratulations! You won by checkmate!` 
            : isDraw 
            ? 'The game ended in a draw'
            : 'Well played! Come better next time'}
        </p>

        <div className="modal-actions">
          <button 
            className="modal-btn analyze-btn"
            onClick={onAnalyze}
          >
            <span className="btn-icon">📊</span>
            <span className="btn-text">Analyze Game</span>
            <span className="btn-subtitle">Review with Stockfish</span>
          </button>

          <button 
            className="modal-btn replay-btn"
            onClick={onReplay}
          >
            <span className="btn-icon">🔄</span>
            <span className="btn-text">Replay</span>
            <span className="btn-subtitle">Switch colors</span>
          </button>

          <button 
            className="modal-btn newgame-btn"
            onClick={onNewGame}
          >
            <span className="btn-icon">🎮</span>
            <span className="btn-text">New Game</span>
            <span className="btn-subtitle">
              {gameMode === 'online' ? 'Find new opponent' : 'Start fresh'}
            </span>
          </button>
        </div>

        <button className="modal-close" onClick={onClose}>
          ✕
        </button>
      </div>
    </div>
  );
};

export default GameOverModal;
