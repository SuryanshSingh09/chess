import { useEffect } from "react";
import { Chess } from "chess.js";

/**
 * Custom hook to handle move history replay
 */
export function useMoveReplay({ gameMode, moveHistory, currentMoveIndex, gameRef, setFen, setHighlightedSquares }) {
  useEffect(() => {
    if (gameMode !== "computer" || !moveHistory || moveHistory.length === 0) {
      return;
    }

    console.log("🔄 Position replay effect - currentMoveIndex:", currentMoveIndex, "moveHistory.length:", moveHistory?.length || 0);

    try {
      // Replay the game from the beginning up to the selected move
      const replayGame = new Chess();
      
      for (let i = 0; i <= currentMoveIndex && i < moveHistory.length; i++) {
        const move = moveHistory[i];
        // Parse the fullNotation which is "e2e4" format
        const fromSquare = move.fullNotation.substring(0, 2);
        const toSquare = move.fullNotation.substring(2, 4);
        const promotion = move.fullNotation.length > 4 ? move.fullNotation[4] : undefined;
        
        const result = replayGame.move({
          from: fromSquare,
          to: toSquare,
          promotion: promotion
        });
        
        if (!result) {
          console.error("Failed to replay move:", move);
          break;
        }
      }

      const replayedFen = replayGame.fen();
      gameRef.current.load(replayedFen);
      setFen(replayedFen);
      setHighlightedSquares({});
      console.log("✅ Position replayed to move", currentMoveIndex + 1, "FEN:", replayedFen);
    } catch (error) {
      console.error("❌ Error replaying position:", error);
    }
  }, [currentMoveIndex, moveHistory, gameMode, gameRef, setFen, setHighlightedSquares]);
}
