import { useState, useEffect } from "react";
import { useSocket } from "./hooks/useSocket";
import { useGameState } from "./hooks/useGameState";
import { gameAPI, formatGameStatus } from "./utils/gameUtils";
import { GAME_MODES, INITIAL_FEN, SOCKET_EVENTS } from "./constants";
import MenuScreen from "./components/GameModes/MenuScreen";
import { OnlineGame } from "./components/GameModes/OnlineGame";
import { ComputerGame } from "./components/GameModes/ComputerGame";
import DifficultySelection from "./components/GameModes/DifficultySelection";
import ColorSelection from "./components/GameModes/ColorSelection";
import Sidebar from "./components/Sidebar/Sidebar";
import CurrencyDisplay from "./components/CurrencyDisplay/CurrencyDisplay";
import Login from "./components/Auth/Login";
import Signup from "./components/Auth/Signup";
import Learn from "./components/Learn/Learn";
import authService from "./services/authService";
import "./App.css";

function App() {
  const { socketReady, error: socketError, emit, on, off } = useSocket();
  const gameStateHooks = useGameState();
  const [gameMode, setGameMode] = useState(GAME_MODES.MENU);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(socketError);
  const [moveHistory, setMoveHistory] = useState([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [activeSection, setActiveSection] = useState("play");
  const [userCurrency, setUserCurrency] = useState({ coins: 2500, gems: 150 });
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [opponentData, setOpponentData] = useState(null);
  
  // Computer game state
  const [showDifficultySelection, setShowDifficultySelection] = useState(false);
  const [showColorSelection, setShowColorSelection] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const [selectedColor, setSelectedColor] = useState('white');

  // Check if user is already logged in on mount
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setIsAuthenticated(true);
      setCurrentUser(user);
      setUserCurrency({ coins: user.coins, gems: user.gems });
    }
  }, []);

  // Check server health on mount
  useEffect(() => {
    gameAPI.checkHealth()
      .then(() => console.log("✅ Server is healthy"))
      .catch((err) => console.error("❌ Server health check failed:", err));
  }, []);

  // Sync socket errors with local error state
  useEffect(() => {
    if (socketError) setError(socketError);
  }, [socketError]);

  // Socket event listeners for online gameplay
  useEffect(() => {
    if (!socketReady) return;

    const handlePlayerAssigned = (data) => {
      console.log("✅ You are assigned as:", data.color);
      gameStateHooks.setPlayerColor(data.color);
      gameStateHooks.setGameState(data.gameState.fen);
      gameStateHooks.setCurrentPlayer(data.gameState.currentPlayer);
      
      // Set opponent data if available
      if (data.gameState.playerData) {
        const opponentColor = data.color === 'white' ? 'black' : 'white';
        if (data.gameState.playerData[opponentColor]) {
          setOpponentData(data.gameState.playerData[opponentColor]);
        }
      }
    };

    const handlePlayerJoined = (data) => {
      console.log("👥 Player joined as:", data.color);
      gameStateHooks.setGameState(data.gameState.fen);
      gameStateHooks.setCurrentPlayer(data.gameState.currentPlayer);
      
      // Set opponent data - get the opposite color of our player
      const myColor = gameStateHooks.playerColor;
      if (data.playerData && myColor && data.color !== myColor) {
        // Only set opponent if the joining player is not us
        const opponentColor = myColor === 'white' ? 'black' : 'white';
        if (data.playerData[opponentColor]) {
          setOpponentData(data.playerData[opponentColor]);
          console.log("🎯 Setting opponent data:", data.playerData[opponentColor]);
        }
      }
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
      // Track move history for online games
      setMoveHistory(prev => [
        ...prev,
        { from: data.from, to: data.to, fullNotation: `${data.from}${data.to}` }
      ]);
    };

    const handleGameReset = (data) => {
      gameStateHooks.setGameState(data.fen);
      gameStateHooks.setCurrentPlayer(data.currentPlayer);
      gameStateHooks.setGameStatus("");
      setMoveHistory([]);
    };

    const handlePlayerDisconnected = (data) => {
      setError(data.message);
    };

    const handleSocketError = (message) => {
      console.error("Server error:", message);
      setError(message);
    };

    on("playerAssigned", handlePlayerAssigned);
    on(SOCKET_EVENTS.PLAYER_JOINED, handlePlayerJoined);
    on(SOCKET_EVENTS.MOVE_MADE, handleMoveMade);
    on(SOCKET_EVENTS.GAME_RESET, handleGameReset);
    on(SOCKET_EVENTS.PLAYER_DISCONNECTED, handlePlayerDisconnected);
    on(SOCKET_EVENTS.ERROR, handleSocketError);

    return () => {
      off("playerAssigned", handlePlayerAssigned);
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
    setMoveHistory([]);
    setCurrentMoveIndex(-1);
    setOpponentData(null);

    try {
      const gameData = await gameAPI.createGame();
      gameStateHooks.setGameId(gameData._id);
      gameStateHooks.setGameState(gameData.board);
      gameStateHooks.setCurrentPlayer("white");
      gameStateHooks.setPlayerColor(null);
      setGameMode(GAME_MODES.ONLINE);

      if (socketReady) {
        emit(SOCKET_EVENTS.JOIN_GAME, {
          gameId: gameData._id,
          userData: {
            username: currentUser?.username || 'Player',
            rating: currentUser?.rating || 1200,
            avatar: currentUser?.avatar || '👤',
            id: currentUser?.id
          }
        });
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const joinExistingGame = async (gameId) => {
    setLoading(true);
    setError(null);
    setOpponentData(null);

    try {
      const gameData = await gameAPI.getGame(gameId);
      gameStateHooks.setGameId(gameId);
      gameStateHooks.setGameState(gameData.fen);
      gameStateHooks.setCurrentPlayer(gameData.currentPlayer);
      gameStateHooks.setPlayerColor(null);
      setGameMode(GAME_MODES.ONLINE);

      if (socketReady) {
        emit(SOCKET_EVENTS.JOIN_GAME, {
          gameId: gameId,
          userData: {
            username: currentUser?.username || 'Player',
            rating: currentUser?.rating || 1200,
            avatar: currentUser?.avatar || '👤',
            id: currentUser?.id
          }
        });
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const showDifficultyScreen = () => {
    setShowDifficultySelection(true);
    setShowColorSelection(false);
    setGameMode(GAME_MODES.MENU); // Keep in menu mode but show difficulty
  };

  const handleDifficultySelect = (difficulty) => {
    setSelectedDifficulty(difficulty);
    setShowDifficultySelection(false);
    setShowColorSelection(true);
  };

  const handleColorSelect = (color) => {
    setSelectedColor(color);
    startComputerGame(selectedDifficulty, color);
  };

  const backToColorSelection = () => {
    setShowColorSelection(true);
    setGameMode(GAME_MODES.MENU);
  };

  const startComputerGame = (difficulty, color) => {
    setLoading(true);
    setError(null);
    gameStateHooks.setGameId("computer_game");
    gameStateHooks.setGameState(INITIAL_FEN);
    gameStateHooks.setCurrentPlayer("white");
    gameStateHooks.setPlayerColor(color);
    gameStateHooks.setGameStatus("");
    setGameMode(GAME_MODES.COMPUTER);
    setMoveHistory([]);
    setCurrentMoveIndex(-1);
    setShowDifficultySelection(false);
    setShowColorSelection(false);
    setLoading(false);
  };

  const backToMenu = () => {
    setGameMode(GAME_MODES.MENU);
    gameStateHooks.resetGameState();
    setMoveHistory([]);
    setCurrentMoveIndex(-1);
    setError(null);
    setOpponentData(null);
    setShowDifficultySelection(false);
  };

  const backToDifficultySelection = () => {
    setGameMode(GAME_MODES.MENU);
    setShowDifficultySelection(true);
    gameStateHooks.resetGameState();
    setMoveHistory([]);
    setCurrentMoveIndex(-1);
  };

  const handleNavigate = (section) => {
    setActiveSection(section);
    if (section === "play") {
      backToMenu();
    }
    // Add handlers for other sections as needed
  };

  // Authentication handlers
  const handleLoginSuccess = (user) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
    setUserCurrency({ coins: user.coins, gems: user.gems });
  };

  const handleSignupSuccess = (user) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
    setUserCurrency({ coins: user.coins, gems: user.gems });
  };

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    backToMenu();
  };

  // Show login/signup if not authenticated
  if (!isAuthenticated) {
    if (showSignup) {
      return (
        <Signup
          onSignupSuccess={handleSignupSuccess}
          onSwitchToLogin={() => setShowSignup(false)}
        />
      );
    }
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onSwitchToSignup={() => setShowSignup(true)}
      />
    );
  }

  return (
    <div className="App">
      <Sidebar 
        activeSection={activeSection} 
        onNavigate={handleNavigate} 
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <CurrencyDisplay coins={userCurrency.coins} gems={userCurrency.gems} />
      
      <div className="app-content">
        {error && <div className="error-message">{error}</div>}

      {activeSection === "learn" ? (
        <Learn />
      ) : activeSection === "play" ? (
        <>
          {showColorSelection ? (
            <ColorSelection
              onSelectColor={handleColorSelect}
              onBack={() => {
                setShowColorSelection(false);
                setShowDifficultySelection(true);
              }}
              difficulty={selectedDifficulty}
            />
          ) : showDifficultySelection ? (
            <DifficultySelection
              onSelectDifficulty={handleDifficultySelect}
              onBack={backToMenu}
            />
          ) : gameMode === GAME_MODES.MENU ? (
            <MenuScreen
              onStartNewGame={startNewGame}
              onStartComputer={showDifficultyScreen}
              onJoinGame={joinExistingGame}
              loading={loading}
              error={error}
            />
          ) : null}

          {gameMode === GAME_MODES.ONLINE && gameStateHooks.gameState && (
            <OnlineGame
          gameId={gameStateHooks.gameId}
          gameState={gameStateHooks.gameState}
          currentPlayer={gameStateHooks.currentPlayer}
          playerColor={gameStateHooks.playerColor}
          gameStatus={gameStateHooks.gameStatus}
          moves={moveHistory}
          onMove={() => {}}
          onReset={() => {}}
          onBack={backToMenu}
          emit={emit}
          socketReady={socketReady}
          currentUser={currentUser}
          opponentData={opponentData}
        />
      )}

      {gameMode === GAME_MODES.COMPUTER && gameStateHooks.gameState && (
        <ComputerGame
          gameState={gameStateHooks.gameState}
          currentPlayer={gameStateHooks.currentPlayer}
          playerColor={gameStateHooks.playerColor}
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
          onBack={backToColorSelection}
          currentUser={currentUser}
          difficulty={selectedDifficulty}
        />
      )}
        </>
      ) : (
        <div className="coming-soon">
          <h2>🚧 Coming Soon!</h2>
          <p>This feature is under development.</p>
        </div>
      )}
      </div>
    </div>
  );
}

export default App;
