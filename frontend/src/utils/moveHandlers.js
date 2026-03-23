import { Chess } from "chess.js";
import { getGameStatus, getLegalMoves, createMoveHighlights } from "./chessHelpers";

/**
 * Handle piece drop on the board
 */
export function handlePieceDrop({
  sourceSquare,
  targetSquare,
  canMove,
  isComputerThinking,
  gameMode,
  fen,
  gameRef,
  setFen,
  setHighlightedSquares,
  onMove,
  onGameStateUpdate,
  onPlayerUpdate,
  onStatusUpdate,
  onAddMove
}) {
  console.log(`Attempting move: ${sourceSquare} -> ${targetSquare}`);
  console.log("canMove:", canMove, "gameMode:", gameMode);

  try {
    // Check if player can move
    if (!canMove) {
      console.warn("❌ Cannot move - not your turn or computer is thinking");
      return false;
    }

    // Computer thinking - no moves allowed
    if (isComputerThinking && gameMode === "computer") {
      console.warn("❌ Computer is thinking...");
      return false;
    }

    // Validate move with test game
    const testGame = new Chess(fen);
    const testMove = testGame.move({
      from: sourceSquare,
      to: targetSquare,
      promotion: "q"
    });

    if (!testMove) {
      console.warn("❌ Invalid move - not allowed in chess rules");
      return false;
    }

    // Apply to actual game
    const move = gameRef.current.move({
      from: sourceSquare,
      to: targetSquare,
      promotion: "q"
    });

    if (!move) {
      console.error("❌ Move application failed on main game");
      gameRef.current.load(fen);
      return false;
    }

    console.log("✅ Move successful:", move);

    const newFen = gameRef.current.fen();
    setFen(newFen);
    setHighlightedSquares({});

    // Handle based on game mode
    if (gameMode === "online") {
      console.log("📤 Sending move to server");
      if (onMove) {
        onMove(sourceSquare, targetSquare, newFen);
      } else {
        console.error("❌ onMove callback not provided!");
        return false;
      }
    } else if (gameMode === "computer") {
      // Local game update
      if (onGameStateUpdate) onGameStateUpdate(newFen);

      const newPlayer = gameRef.current.turn() === "w" ? "white" : "black";
      if (onPlayerUpdate) onPlayerUpdate(newPlayer);

      // Capture the move for history tracking
      if (onAddMove) {
        onAddMove({
          san: move.san,
          fullNotation: `${sourceSquare}${targetSquare}`
        });
      }

      const status = getGameStatus(gameRef.current, "computer");
      if (onStatusUpdate) onStatusUpdate(status);
    }

    return true;
  } catch (error) {
    console.error("❌ Move error:", error);
    gameRef.current.load(fen);
    return false;
  }
}

/**
 * Handle square click on the board
 */
export function handleSquareClickLogic({
  square,
  canMove,
  selectedSquare,
  gameRef,
  setHighlightedSquares,
  setSelectedSquare,
  onPieceDrop
}) {
  if (!canMove) {
    setHighlightedSquares({});
    setSelectedSquare(null);
    return;
  }

  // If no square selected, select the clicked square if it has our piece
  if (!selectedSquare) {
    const piece = gameRef.current.get(square);
    if (!piece || piece.color !== gameRef.current.turn()) {
      setHighlightedSquares({});
      return;
    }

    // Get legal moves for this piece
    const moves = getLegalMoves(gameRef.current, square);
    if (moves.length === 0) return;

    const squares = createMoveHighlights(moves, square);
    setHighlightedSquares(squares);
    setSelectedSquare(square);
    return;
  }

  // If destination is same as selected, deselect
  if (selectedSquare === square) {
    setHighlightedSquares({});
    setSelectedSquare(null);
    return;
  }

  // Check if clicking on another piece of the same color - reselect
  const clickedPiece = gameRef.current.get(square);
  if (clickedPiece && clickedPiece.color === gameRef.current.turn()) {
    // Select the new piece
    const moves = getLegalMoves(gameRef.current, square);
    if (moves.length > 0) {
      const squares = createMoveHighlights(moves, square);
      setHighlightedSquares(squares);
      setSelectedSquare(square);
    } else {
      // If no legal moves, just deselect
      setHighlightedSquares({});
      setSelectedSquare(null);
    }
    return;
  }

  // Try to make the move
  const moveResult = onPieceDrop(selectedSquare, square);
  if (moveResult) {
    setHighlightedSquares({});
    setSelectedSquare(null);
  } else {
    // If move failed and it's not a valid move, deselect
    setHighlightedSquares({});
    setSelectedSquare(null);
  }
}
