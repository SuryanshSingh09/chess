import "./styles/PlayerCard.css";

export function PlayerCard({ player, color, isCurrentTurn }) {
  const defaultAvatars = {
    white: "👤",
    black: "🤖"
  };

  const playerAvatar = player?.avatar || defaultAvatars[color];
  const playerName = player?.name || (color === "white" ? "Player 1" : "Player 2");
  const playerId = player?.id || `player_${color}`;
  const playerRating = player?.rating || 1200;

  return (
    <div className={`player-card ${color} ${isCurrentTurn ? "active-turn" : ""}`}>
      <div className="player-header">
        <div className="player-avatar-large">{playerAvatar}</div>
        {isCurrentTurn && <div className="turn-indicator">●</div>}
      </div>
      
      <div className="player-details">
        <h3 className="player-name">{playerName}</h3>
        <div className="player-info">
          <p className="player-id">ID: {playerId}</p>
          <p className="player-rating">⭐ {playerRating}</p>
        </div>
      </div>

      <div className="player-status">
        <span className={`status-badge ${color}`}>
          {color.charAt(0).toUpperCase() + color.slice(1)}
        </span>
      </div>
    </div>
  );
}
