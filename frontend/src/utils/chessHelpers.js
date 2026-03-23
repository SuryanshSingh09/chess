/**
 * Get game status message based on current game state
 */
export function getGameStatus(game, context = "computer") {
  if (game.isCheckmate()) {
    if (context === "computer") {
      return game.turn() === "w" ? "Checkmate! Computer wins! 🎉" : "Checkmate! You win! 🎉";
    }
    return "Checkmate!";
  }
  
  if (game.isStalemate()) {
    return "Stalemate!";
  }
  
  if (game.isDraw()) {
    return "Draw!";
  }
  
  if (game.isCheck()) {
    return "Check!";
  }
  
  return "";
}

/**
 * Validate if a move is legal
 */
export function isValidMove(game, from, to, promotion = "q") {
  const testGame = new game.constructor(game.fen());
  const testMove = testGame.move({
    from,
    to,
    promotion
  });
  return testMove !== null;
}

/**
 * Get all legal moves for a square
 */
export function getLegalMoves(game, square) {
  return game.moves({ square, verbose: true });
}

/**
 * Create highlight styles for legal moves
 */
export function createMoveHighlights(moves, selectedSquare) {
  const squares = {};
  
  moves.forEach((move) => {
    squares[move.to] = {
      background: "#7cb342",
      borderRadius: "50%"
    };
  });
  
  if (selectedSquare) {
    squares[selectedSquare] = {
      background: "#baca44"
    };
  }
  
  return squares;
}

/**
 * Parse move notation (e.g., "e2e4" to from/to)
 */
export function parseMoveNotation(notation) {
  return {
    from: notation.substring(0, 2),
    to: notation.substring(2, 4),
    promotion: notation.length > 4 ? notation[4] : undefined
  };
}
