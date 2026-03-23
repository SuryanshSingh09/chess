import { useState } from "react";

export function useGameState() {
  const [gameState, setGameState] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [gameId, setGameId] = useState(null);
  const [playerColor, setPlayerColor] = useState(null);
  const [gameStatus, setGameStatus] = useState("");

  const resetGameState = () => {
    setGameState(null);
    setCurrentPlayer(null);
    setGameId(null);
    setPlayerColor(null);
    setGameStatus("");
  };

  return {
    gameState,
    setGameState,
    currentPlayer,
    setCurrentPlayer,
    gameId,
    setGameId,
    playerColor,
    setPlayerColor,
    gameStatus,
    setGameStatus,
    resetGameState
  };
}
