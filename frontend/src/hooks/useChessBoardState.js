import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";

/**
 * Custom hook to manage chess board state
 */
export function useChessBoardState(gameState, playerColor, currentPlayer, currentMoveIndex, moveHistory, gameMode, isComputerThinking = false) {
  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState("");
  const [highlightedSquares, setHighlightedSquares] = useState({});
  const [canMove, setCanMove] = useState(false);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [gameReady, setGameReady] = useState(false);

  // Initialize board with game state
  useEffect(() => {
    if (gameState) {
      try {
        gameRef.current.load(gameState);
        setFen(gameState);
        setGameReady(true);
        console.log("✅ Board loaded with FEN:", gameState);
      } catch (error) {
        console.error("❌ Error loading board:", error);
      }
    }
  }, [gameState]);

  // Update canMove based on turn and player color
  useEffect(() => {
    const isViewingPastPosition = gameMode === "computer" && 
      currentMoveIndex !== -1 && 
      moveHistory && 
      currentMoveIndex < moveHistory.length - 1;
    
    const playerCanMove =
      playerColor &&
      currentPlayer &&
      playerColor.toLowerCase() === String(currentPlayer).toLowerCase() &&
      !isComputerThinking &&
      !isViewingPastPosition;

    setCanMove(playerCanMove);
    console.log(
      "Move check - playerColor:",
      playerColor,
      "currentPlayer:",
      currentPlayer,
      "canMove:",
      playerCanMove,
      "viewingPast:",
      isViewingPastPosition
    );
  }, [playerColor, currentPlayer, isComputerThinking, currentMoveIndex, moveHistory, gameMode]);

  return {
    gameRef,
    fen,
    setFen,
    highlightedSquares,
    setHighlightedSquares,
    canMove,
    gameReady,
    selectedSquare,
    setSelectedSquare
  };
}
