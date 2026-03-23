import React from 'react';
import '../../styles/DifficultySelection.css';

const DIFFICULTY_LEVELS = [
  {
    id: 'beginner',
    name: 'Beginner',
    icon: '🌱',
    rating: '400-800',
    description: 'Perfect for learning chess basics',
    color: '#27ae60'
  },
  {
    id: 'easy',
    name: 'Easy',
    icon: '🐣',
    rating: '800-1000',
    description: 'Good for practicing fundamentals',
    color: '#2ecc71'
  },
  {
    id: 'medium',
    name: 'Medium',
    icon: '⚔️',
    rating: '1000-1400',
    description: 'Balanced challenge for improving players',
    color: '#f39c12'
  },
  {
    id: 'hard',
    name: 'Hard',
    icon: '🔥',
    rating: '1400-1800',
    description: 'For experienced players',
    color: '#e67e22'
  },
  {
    id: 'expert',
    name: 'Expert',
    icon: '💀',
    rating: '1800-2200',
    description: 'Serious challenge for advanced players',
    color: '#e74c3c'
  },
  {
    id: 'master',
    name: 'Master',
    icon: '👑',
    rating: '2200+',
    description: 'Near-perfect play, extremely difficult',
    color: '#9b59b6'
  }
];

function DifficultySelection({ onSelectDifficulty, onBack }) {
  return (
    <div className="difficulty-selection-wrapper">
      <div className="difficulty-header">
        <h1>🤖 Choose Your Opponent</h1>
        <p>Select a difficulty level to start playing against the computer</p>
      </div>

      <div className="difficulty-grid">
        {DIFFICULTY_LEVELS.map((level) => (
          <div
            key={level.id}
            className="difficulty-card"
            onClick={() => onSelectDifficulty(level.id)}
            style={{ '--card-color': level.color }}
          >
            <div className="difficulty-icon">{level.icon}</div>
            <h3>{level.name}</h3>
            <div className="difficulty-rating">⭐ {level.rating}</div>
            <p className="difficulty-description">{level.description}</p>
            <div className="play-button">Play Now</div>
          </div>
        ))}
      </div>

      <div className="back-button-container">
        <button onClick={onBack} className="btn btn-back">
          ← Back to Menu
        </button>
      </div>
    </div>
  );
}

export default DifficultySelection;
