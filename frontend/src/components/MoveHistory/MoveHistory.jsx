import "./MoveHistory.css";

function MoveHistory({ moves = [], currentMoveIndex = -1, onSelectMove = null, isDarkTheme = false }) {
  // Group moves in pairs (white, black)
  const moveGroups = [];
  for (let i = 0; i < moves.length; i += 2) {
    moveGroups.push({
      moveNumber: Math.floor(i / 2) + 1,
      whiteMove: moves[i],
      blackMove: moves[i + 1] || null
    });
  }

  return (
    <div className={`move-history-container ${isDarkTheme ? 'dark-theme' : ''}`}>
      <h3>📜 Move History</h3>
      <div className="moves-list">
        {moveGroups.length === 0 ? (
          <p className="no-moves">No moves yet</p>
        ) : (
          moveGroups.map((group) => (
            <div key={group.moveNumber} className="move-group">
              <span className="move-number">{group.moveNumber}.</span>
              
              <button
                className={`move-button ${
                  onSelectMove && currentMoveIndex === group.moveNumber * 2 - 2 ? "active" : ""
                }`}
                onClick={() => onSelectMove && onSelectMove(group.moveNumber * 2 - 2)}
                title={group.whiteMove.fullNotation || group.whiteMove.san || `${group.whiteMove.from}-${group.whiteMove.to}`}
                disabled={!onSelectMove}
              >
                {group.whiteMove.san || group.whiteMove.fullNotation || `${group.whiteMove.from}-${group.whiteMove.to}`}
              </button>

              {group.blackMove && (
                <button
                  className={`move-button ${
                    onSelectMove && currentMoveIndex === group.moveNumber * 2 - 1 ? "active" : ""
                  }`}
                  onClick={() => onSelectMove && onSelectMove(group.moveNumber * 2 - 1)}
                  title={group.blackMove.fullNotation || group.blackMove.san || `${group.blackMove.from}-${group.blackMove.to}`}
                  disabled={!onSelectMove}
                >
                  {group.blackMove.san || group.blackMove.fullNotation || `${group.blackMove.from}-${group.blackMove.to}`}
                </button>
              )}
            </div>
          ))
        )}
      </div>
      {onSelectMove && currentMoveIndex < moves.length - 1 && (
        <p className="viewing-past">
          👀 Viewing move {currentMoveIndex + 1}. Click latest move to play.
        </p>
      )}
    </div>
  );
}

export default MoveHistory;
