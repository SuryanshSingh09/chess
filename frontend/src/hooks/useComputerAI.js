import { useEffect, useRef } from "react";
import { getComputerMove, DIFFICULTY_CONFIG } from "../utils/aiEngine";
import { getGameStatus } from "../utils/chessHelpers";

/**
 * Custom hook to handle computer AI moves
 */
export function useComputerAI({
  gameMode,
  currentPlayer,
  playerColor = 'white',
  gameRef,
  setFen,
  setHighlightedSquares,
  setIsComputerThinking,
  onGameStateUpdate,
  onPlayerUpdate,
  onStatusUpdate,
  onAddMove,
  difficulty = 'medium',
  gameReady = true
}) {
  const computerMoveTimeoutRef = useRef(null);
  const isComputerThinkingRef = useRef(false);

  // Determine computer's color
  const computerColor = playerColor === 'white' ? 'black' : 'white';

  useEffect(() => {
    console.log("🤖 Computer AI Effect triggered:", { gameMode, currentPlayer, computerColor, gameReady });
    
    if (!gameReady) {
      console.log("❌ Game not ready yet");
      return;
    }
    if (gameMode !== "computer") {
      console.log("❌ Not computer mode");
      return;
    }
    if (currentPlayer !== computerColor) {
      console.log("❌ Not computer's turn, current player:", currentPlayer);
      return;
    }
    if (isComputerThinkingRef.current) {
      console.log("❌ Computer already thinking");
      return;
    }
    if (!gameRef.current) {
      console.log("❌ No game ref");
      return;
    }
    if (gameRef.current.isGameOver()) {
      console.log("❌ Game is over");
      return;
    }

    console.log("✅ Starting computer move with FEN:", gameRef.current.fen());
    isComputerThinkingRef.current = true;
    setIsComputerThinking(true);

    if (computerMoveTimeoutRef.current) {
      clearTimeout(computerMoveTimeoutRef.current);
    }

    const thinkTime = DIFFICULTY_CONFIG[difficulty]?.thinkTime || 800;
    
    computerMoveTimeoutRef.current = setTimeout(() => {
      try {
        const move = getComputerMove(gameRef.current, difficulty);
        console.log("🤖 Computer move calculated:", move);

        if (!move) {
          console.error("❌ No move returned from AI");
          isComputerThinkingRef.current = false;
          setIsComputerThinking(false);
          return;
        }

        const result = gameRef.current.move(move);
        console.log("📍 Move result:", result);
        
        if (!result) {
          console.error("❌ Computer move failed:", move);
          isComputerThinkingRef.current = false;
          setIsComputerThinking(false);
          return;
        }

        const newFen = gameRef.current.fen();
        console.log("✅ Computer moved. New FEN:", newFen);
        setFen(newFen);
        setHighlightedSquares({});

        // Capture computer's move for history
        if (onAddMove && result) {
          onAddMove({
            san: result.san,
            fullNotation: `${result.from}${result.to}`
          });
        }

        if (onGameStateUpdate) onGameStateUpdate(newFen);

        const newPlayer = gameRef.current.turn() === "w" ? "white" : "black";
        console.log("📋 New turn:", newPlayer);
        if (onPlayerUpdate) onPlayerUpdate(newPlayer);

        const status = getGameStatus(gameRef.current, "computer");
        if (onStatusUpdate) onStatusUpdate(status);
      } catch (error) {
        console.error("❌ Computer move error:", error);
      } finally {
        isComputerThinkingRef.current = false;
        setIsComputerThinking(false);
      }
    }, thinkTime); // Use difficulty-based think time

    return () => {
      if (computerMoveTimeoutRef.current) {
        clearTimeout(computerMoveTimeoutRef.current);
      }
    };
  }, [gameMode, currentPlayer, computerColor, difficulty, playerColor, gameReady]); // Include gameReady to trigger when game is loaded
}
