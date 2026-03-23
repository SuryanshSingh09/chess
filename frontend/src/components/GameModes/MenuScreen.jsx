import { useState, useEffect } from "react";
import { gameAPI } from "../../utils/gameUtils";

function MenuScreen({ onStartNewGame, onStartComputer, onJoinGame, loading, error }) {
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [joinInput, setJoinInput] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState("checking...");

  useEffect(() => {
    gameAPI.checkHealth()
      .then(() => setServerStatus("✅ Connected"))
      .catch(() => setServerStatus("❌ Disconnected"));
  }, []);

  const handleJoinClick = async () => {
    if (!joinInput.trim()) {
      return; // Error will be shown in parent
    }

    setJoinLoading(true);
    try {
      await gameAPI.getGame(joinInput);
      onJoinGame(joinInput);
    } catch (err) {
      // Error handling in parent
    }
    setJoinLoading(false);
  };

  return (
    <div>
      <h1>♟️ Chess Game</h1>
      <div style={{ marginBottom: "20px", fontSize: "14px", color: "#666" }}>
        Server: {serverStatus}
      </div>
      <div className="menu">
        <button onClick={onStartNewGame} disabled={loading} className="btn btn-primary">
          🎮 Create New Game (Online)
        </button>
        <button onClick={onStartComputer} disabled={loading} className="btn btn-success">
          🤖 Play with Computer
        </button>
        <button onClick={() => setShowJoinInput(!showJoinInput)} className="btn btn-secondary">
          🔗 Join Game
        </button>

        {showJoinInput && (
          <div className="join-section">
            <input
              type="text"
              placeholder="Enter Game ID"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
            />
            <button onClick={handleJoinClick} disabled={joinLoading} className="btn btn-primary">
              Join
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MenuScreen;
