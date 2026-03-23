/**
 * Move Explainer Service
 * Provides AI-powered explanations for chess moves
 */

class MoveExplainerService {
  /**
   * Explain a chess move with tactical and positional analysis
   * @param {string} fen - Position in FEN notation
   * @param {string} bestMove - Best move in UCI format (e.g., "e2e4")
   * @param {number|string} evaluation - Stockfish evaluation (centipawns or mate)
   * @returns {Object} - Explanation with move, eval, and text
   */
  explainMove(fen, bestMove, evaluation) {
    const from = bestMove.slice(0, 2);
    const to = bestMove.slice(2, 4);
    const promotion = bestMove.length > 4 ? bestMove[4] : null;
    
    const moveNotation = this.formatMove(from, to, promotion);
    const evalText = this.formatEvaluation(evaluation);
    const explanation = this.generateExplanation(fen, from, to, promotion, evaluation);
    
    return {
      bestMove: moveNotation,
      evaluation: evalText,
      explanation: explanation
    };
  }

  /**
   * Format move to readable notation
   */
  formatMove(from, to, promotion) {
    const piece = this.guessPiece(from);
    const capture = this.isCapture(to);
    const promoText = promotion ? `=${promotion.toUpperCase()}` : '';
    
    return `${from.toUpperCase()}-${to.toUpperCase()}${promoText}`;
  }

  /**
   * Format evaluation score
   */
  formatEvaluation(evaluation) {
    if (typeof evaluation === 'string') {
      return evaluation; // "Mate in 3"
    }
    if (evaluation === null || evaluation === undefined) {
      return "Equal";
    }
    
    const absEval = Math.abs(evaluation);
    const sign = evaluation >= 0 ? '+' : '';
    
    if (absEval > 3) {
      return evaluation > 0 ? "Winning for White" : "Winning for Black";
    } else if (absEval > 1.5) {
      return evaluation > 0 ? "White is better" : "Black is better";
    } else if (absEval > 0.5) {
      return evaluation > 0 ? "Slight advantage White" : "Slight advantage Black";
    }
    return "Equal position";
  }

  /**
   * Generate tactical and positional explanation
   */
  generateExplanation(fen, from, to, promotion, evaluation) {
    const explanations = [];
    
    // Evaluate position type
    const isOpening = this.isOpeningPosition(fen);
    const isMiddlegame = this.isMiddlegame(fen);
    const isEndgame = this.isEndgame(fen);
    
    // Central squares (e4, e5, d4, d5)
    const centralSquares = ['e4', 'e5', 'd4', 'd5'];
    if (centralSquares.includes(to)) {
      explanations.push("Controls the center");
    }
    
    // Check for common tactical patterns
    if (promotion) {
      explanations.push(`Promotes to ${promotion.toUpperCase()}, gaining material advantage`);
    }
    
    // File analysis
    const toFile = to[0];
    const fromFile = from[0];
    if (toFile === 'e' || toFile === 'd') {
      explanations.push("Develops toward center files");
    }
    
    // Rank advancement
    const fromRank = parseInt(from[1]);
    const toRank = parseInt(to[1]);
    if (Math.abs(toRank - fromRank) === 2 && fromRank === 2) {
      explanations.push("Advances pawn two squares, controlling space");
    }
    
    // Knight moves to good squares
    const goodKnightSquares = ['c3', 'f3', 'c6', 'f6', 'e5', 'd5'];
    if (goodKnightSquares.includes(to)) {
      explanations.push("Strong knight outpost");
    }
    
    // Evaluation-based explanations
    if (typeof evaluation === 'number') {
      const absEval = Math.abs(evaluation);
      if (absEval > 3) {
        explanations.push("This move creates a decisive advantage");
      } else if (absEval > 1.5) {
        explanations.push("Improves position significantly");
      }
    }
    
    // Phase-based advice
    if (isOpening) {
      explanations.push("Following opening principles: develop pieces, control center");
    } else if (isMiddlegame) {
      explanations.push("Active piece play in the middlegame");
    } else if (isEndgame) {
      explanations.push("Optimizes king and pawn endgame technique");
    }
    
    // Default explanation if none matched
    if (explanations.length === 0) {
      explanations.push("Best move according to engine analysis");
    }
    
    return explanations.join(". ") + ".";
  }

  /**
   * Helper: Detect opening phase
   */
  isOpeningPosition(fen) {
    const parts = fen.split(' ');
    const moveNumber = parseInt(parts[5] || 1);
    return moveNumber <= 10;
  }

  /**
   * Helper: Detect middlegame
   */
  isMiddlegame(fen) {
    const parts = fen.split(' ');
    const moveNumber = parseInt(parts[5] || 1);
    const board = parts[0];
    const pieceCount = (board.match(/[rnbqkp]/gi) || []).length;
    return moveNumber > 10 && pieceCount > 12;
  }

  /**
   * Helper: Detect endgame
   */
  isEndgame(fen) {
    const parts = fen.split(' ');
    const board = parts[0];
    const pieceCount = (board.match(/[rnbqkp]/gi) || []).length;
    return pieceCount <= 12;
  }

  /**
   * Helper: Guess piece type from starting square
   */
  guessPiece(square) {
    // Simple heuristic based on rank
    const rank = square[1];
    if (rank === '1' || rank === '8') {
      return 'piece'; // Back rank piece
    }
    return 'pawn';
  }

  /**
   * Helper: Check if move is likely a capture
   */
  isCapture(square) {
    // This is a simplified check - real implementation needs board state
    return false;
  }
}

// Export singleton instance
const moveExplainerService = new MoveExplainerService();
export default moveExplainerService;
