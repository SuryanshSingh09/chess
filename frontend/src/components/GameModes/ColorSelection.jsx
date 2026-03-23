import React from 'react';
import '../../styles/ColorSelection.css';

const ColorSelection = ({ onSelectColor, onBack, difficulty }) => {
  const handleRandomColor = () => {
    const colors = ['white', 'black'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    onSelectColor(randomColor);
  };

  return (
    <div className="color-selection-container">
      <div className="color-selection-card">
        <h2 className="color-selection-title">Choose Your Color</h2>
        <p className="color-selection-subtitle">
          Playing as <span className="difficulty-badge">{difficulty}</span>
        </p>

        <div className="color-options">
          <button 
            className="color-option white-option"
            onClick={() => onSelectColor('white')}
          >
            <div className="color-icon">♔</div>
            <div className="color-label">Play as White</div>
            <div className="color-description">You move first</div>
          </button>

          <button 
            className="color-option black-option"
            onClick={() => onSelectColor('black')}
          >
            <div className="color-icon">♚</div>
            <div className="color-label">Play as Black</div>
            <div className="color-description">Computer moves first</div>
          </button>

          <button 
            className="color-option random-option"
            onClick={handleRandomColor}
          >
            <div className="color-icon">🎲</div>
            <div className="color-label">Random</div>
            <div className="color-description">Surprise me!</div>
          </button>
        </div>

        <button className="back-button" onClick={onBack}>
          ← Back to Difficulty
        </button>
      </div>
    </div>
  );
};

export default ColorSelection;
