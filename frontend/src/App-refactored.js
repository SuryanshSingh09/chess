import { useState, useEffect } from "react";
import { useSocket } from "./hooks/useSocket";
import { useGameState } from "./hooks/useGameState";
import { gameAPI, formatGameStatus } from "./utils/gameUtils";
import { GAME_MODES, INITIAL_FEN, SOCKET_EVENTS } from "./constants";
import MenuScreen from "./components/GameModes/MenuScreen";
import { OnlineGame } from "./components/GameModes/OnlineGame";
import { ComputerGame } from "./components/GameModes/ComputerGame";
import "./App.css";

function App() {
  const { socketReady, error: socketError, emit, on, off } = useSocket();
  const gameStateHooks = useGameState();
  const [gameMode, setGameMode] = useState(GAME_MODES.MENU);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(socketError);
  const [moveHistory, setMoveHistory] = useState([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);

  // Sync socket errors with local error state
  useEffect(() => {
    if (socketError) setError(socketError);
  }, [socketError]);

  // Socket event listeners for online gameplay
  useEffect(() => {
    if (!socketReady) return;

    const handlePlayerJoined = (data) => {
      console.log("Player joined as:", data.color);
      gameStateHooks.setPlayerColor(data.color);
      gameStateHooks.setGameState(data.gameState.fen);
      gameStateHooks.setCurrentPlayer(data.gameState.currentPlayer);
    };

    const handleMoveMade = (data) => {
      gameStateHooks.setGameState(data.fen);
      gameStateHooks.setCurrentPlayer(data.currentPlayer);
      const status = formatGameStatus(
        data.isCheckmate,
        data.isStalemate,
        data.isCheck,
        data.currentPlayer
      );
      gameStateHooks.setGameStatus(status);
    };

    const handleGameReset = (data) => {
      gameStateHooks.setGameState(data.fen);
      gameStateHooks.setCurrentPlayer(data.currentPlayer);
      gameStateHooks.setGameStatus("");
    };

    const handlePlayerDisconnected = (data) => {
      setError(data.message);
    };

    const handleSocketError = (message) => {
      console.error("Server error:", message);
      setError(message);
    };

    on(SOCKET_EVENTS.PLAYER_JOINED, handlePlayerJoined);
    on(SOCKET_EVENTS.MOVE_MADE, handleMoveMade);
    on(SOCKET_EVENTS.GAME_RESET, handleGameReset);
    on(SOCKET_EVENTS.PLAYER_DISCONNECTED, handlePlayerDisconnected);
    on(SOCKET_EVENTS.ERROR, handleSocketError);

    return () => {
      off(SOCKET_EVENTS.PLAYER_JOINED, handlePlayerJoined);
      off(SOCKET_EVENTS.MOVE_MADE, handleMoveMade);
      off(SOCKET_EVENTS.GAME_RESET, handleGameReset);
      off(SOCKET_EVENTS.PLAYER_DISCONNECTED, handlePlayerDisconnected);
      off(SOCKET_EVENTS.ERROR, handleSocketError);
    };
  }, [socketReady, on, off, gameStateHooks]);

  // Arrow key navigation for move history
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameMode !== GAME_MODES.COMPUTER || moveHistory.length === 0) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentMoveIndex(prev => Math.max(-1, prev - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentMoveIndex(prev => Math.min(moveHistory.length - 1, prev + 1));
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [gameMode, moveHistory.length]);

  const startNewGame = async () => {
    setLoading(true);
    setError(null);

    try {
      const gameData = await gameAPI.createGame();
      gameStateHooks.setGameId(gameData._id);
      gameStateHooks.setGameState(gameData.board);
      gameStateHooks.setCurrentPlayer("white");
      gameStateHooks.setPlayerColor(null);
      setGameMode(GAME_MODES.ONLINE);

      if (socketReady) {
        emit(SOCKET_EVENTS.JOIN_GAME, gameData._id);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const joinExistingGame = async (gameId) => {
    setLoading(true);
    setError(null);

    try {
      const gameData = await gameAPI.getGame(gameId);
      gameStateHooks.setGameId(gameId);
      gameStateHooks.setGameState(gameData.fen);
      gameStateHooks.setCurrentPlayer(gameData.currentPlayer);
      gameStateHooks.setPlayerColor(null);
      setGameMode(GAME_MODES.ONLINE);

      if (socketReady) {
        emit(SOCKET_EVENTS.JOIN_GAME, gameId);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const startComputerGame = () => {
    setLoading(true);
    setError(null);
    gameStateHooks.setGameId("computer_game");
    gameStateHooks.setGameState(INITIAL_FEN);
    gameStateHooks.setCurrentPlayer("white");
    gameStateHooks.setPlayerColor("white");
    gameStateHooks.setGameStatus("");
    setGameMode(GAME_MODES.COMPUTER);
    setMoveHistory([]);
    setCurrentMoveIndex(-1);
    setLoading(false);
  };

  const backToMenu = () => {
    setGameMode(GAME_MODES.MENU);
    gameStateHooks.resetGameState();
    setMoveHistory([]);
    setCurrentMoveIndex(-1);
    setError(null);
  };

  return (
    <div className="App">
      {error && <div className="error-message">{error}</div>}

      {gameMode === GAME_MODES.MENU && (
        <MenuScreen
          onStartNewGame={startNewGame}
          onStartComputer={startComputerGame}
          onJoinGame={joinExistingGame}
          loading={loading}
          error={error}
        />
      )}

      {gameMode === GAME_MODES.ONLINE && gameStateHooks.gameState && (
        <OnlineGame
          gameId={gameStateHooks.gameId}
          gameState={gameStateHooks.gameState}
          currentPlayer={gameStateHooks.currentPlayer}
          playerColor={gameStateHooks.playerColor}
          gameStatus={gameStateHooks.gameStatus}
          onMove={() => {}}
          onReset={() => {}}
          onBack={backToMenu}
          socket={{ emit }}
          socketReady={socketReady}
        />
      )}

      {gameMode === GAME_MODES.COMPUTER && gameStateHooks.gameState && (
        <ComputerGame
          gameState={gameStateHooks.gameState}
          currentPlayer={gameStateHooks.currentPlayer}
          gameStatus={gameStateHooks.gameStatus}
          moveHistory={moveHistory}
          currentMoveIndex={currentMoveIndex}
          onMove={() => {}}
          onGameStateUpdate={gameStateHooks.setGameState}
          onPlayerUpdate={gameStateHooks.setCurrentPlayer}
          onStatusUpdate={gameStateHooks.setGameStatus}
          onAddMove={(move) => {
            setMoveHistory([...moveHistory, move]);
            setCurrentMoveIndex(moveHistory.length);
          }}
          onSelectMove={(index) => setCurrentMoveIndex(index)}
          onBack={backToMenu}
        />
      )}
    </div>
  );
}

export default App;
