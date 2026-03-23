import "./styles/MoveHistoryPanel.css";

export function MoveHistoryPanel({ moves, onUndo, canUndo, lastMove }) {
  return (
    <div className="move-history-panel">
      <div className="panel-header">
        <h3>📋 Move History</h3>
        <button
          className="undo-button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo last move"
        >
          ↶ Undo
        </button>
      </div>

      <div className="moves-list">
        {moves.length === 0 ? (
          <p className="no-moves">No moves yet</p>
        ) : (
          <ol className="moves-ol">
            {moves.map((move, index) => (
              <li key={index} className={index === moves.length - 1 ? "last-move" : ""}>
                <span className="move-number">{Math.floor(index / 2) + 1}.</span>
                <span className={`move-notation ${index % 2 === 0 ? "white-move" : "black-move"}`}>
                  {move.fullNotation || move.san || `${move.from}-${move.to}`}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {lastMove && (
        <div className="last-move-info">
          <small>Last: {lastMove.fullNotation || lastMove.san || `${lastMove.from}-${lastMove.to}`}</small>
        </div>
      )}
    </div>
  );
}
