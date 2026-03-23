// eslint-disable-next-line no-unused-vars
import { Chess } from "chess.js";

// Difficulty configurations
export const DIFFICULTY_CONFIG = {
  beginner: {
    depth: 1,
    errorRate: 0.7, // 70% chance to make suboptimal move
    thinkTime: 1000, // 1 second delay
    rating: 600
  },
  easy: {
    depth: 1,
    errorRate: 0.5, // 50% chance to make suboptimal move
    thinkTime: 1000, // 1 second delay
    rating: 900
  },
  medium: {
    depth: 2,
    errorRate: 0.3, // 30% chance to make suboptimal move
    thinkTime: 1000, // 1 second delay
    rating: 1200
  },
  hard: {
    depth: 2,
    errorRate: 0.15, // 15% chance to make suboptimal move
    thinkTime: 1000, // 1 second delay
    rating: 1600
  },
  expert: {
    depth: 3,
    errorRate: 0.05, // 5% chance to make suboptimal move
    thinkTime: 1000, // 1 second delay
    rating: 2000
  },
  master: {
    depth: 3,
    errorRate: 0, // No errors, best move always
    thinkTime: 1000, // 1 second delay
    rating: 2400
  }
};

// Piece values for evaluation
const pieceValues = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0
};

// Square values for better positioning
const squareValues = {
  a: 1, b: 2, c: 3, d: 4, e: 4, f: 3, g: 2, h: 1
};

/**
 * Evaluate the board position
 * Positive score = good for black, negative = good for white
 */
function evaluateBoard(game) {
  let score = 0;
  const board = game.board();

  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const piece = board[i][j];
      if (piece) {
        const pieceValue = pieceValues[piece.type] || 0;
        const file = String.fromCharCode(97 + j);
        const squareValue = squareValues[file];
        
        // Add piece value and positional bonus
        const value = pieceValue + squareValue * 0.1;
        
        if (piece.color === "b") {
          score += value;
        } else {
          score -= value;
        }
      }
    }
  }

  // Bonus for checkmate
  if (game.isCheckmate()) {
    return game.turn() === "b" ? -999 : 999;
  }

  // Bonus for check
  if (game.isCheck()) {
    score += game.turn() === "b" ? 0.5 : -0.5;
  }

  return score;
}

/**
 * Minimax algorithm with alpha-beta pruning
 */
function minimax(game, depth, alpha, beta, isMaximizing) {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = game.moves({ verbose: true });
  
  // Limit moves evaluated at deeper levels for speed
  const maxMovesToEvaluate = depth >= 2 ? 15 : moves.length;
  const movesToEvaluate = moves.slice(0, Math.min(maxMovesToEvaluate, moves.length));

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of movesToEvaluate) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, false);
      game.undo();

      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of movesToEvaluate) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, true);
      game.undo();

      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

/**
 * Get the best move for the computer (black) based on difficulty level
 * @param {Chess} game - The chess game instance
 * @param {string} difficulty - The difficulty level (beginner, easy, medium, hard, expert, master)
 * @returns {object|null} - The best move {from, to, promotion}
 */
export function getComputerMove(game, difficulty = 'medium') {
  try {
    const config = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.medium;
    const moves = game.moves({ verbose: true });
    console.log(`🤖 Computing move for ${difficulty} level (depth: ${config.depth})`);

    if (moves.length === 0) {
      console.log("❌ No moves available");
      return null;
    }

    // For beginner/easy, sometimes just make a random move
    if (config.errorRate > 0.4 && Math.random() < config.errorRate * 0.5) {
      const randomMove = moves[Math.floor(Math.random() * moves.length)];
      console.log("🎲 Making random move (learning mode)");
      return {
        from: randomMove.from,
        to: randomMove.to,
        promotion: randomMove.promotion
      };
    }

    // Check for immediate checkmate (all levels should see this)
    if (difficulty !== 'beginner') {
      for (const move of moves) {
        game.move(move);
        if (game.isCheckmate()) {
          game.undo();
          console.log("🎯 Checkmate in one move!");
          return {
            from: move.from,
            to: move.to,
            promotion: move.promotion
          };
        }
        game.undo();
      }
    }

    // Sort moves: captures first, then center control (better moves likely)
    const sortedMoves = moves.sort((a, b) => {
      const aScore = (a.captured ? 10 : 0) + (a.promotion ? 5 : 0);
      const bScore = (b.captured ? 10 : 0) + (b.promotion ? 5 : 0);
      return bScore - aScore;
    });

    let bestMove = null;
    let bestValue = -Infinity;
    const movesWithScores = [];
    
    // Limit moves to evaluate for faster response (top 20 moves)
    const maxMovesToEvaluate = Math.min(20, sortedMoves.length);

    // Use minimax with difficulty-based depth
    for (let i = 0; i < maxMovesToEvaluate; i++) {
      const move = sortedMoves[i];
      game.move(move);
      const value = minimax(game, config.depth, -Infinity, Infinity, false);
      game.undo();

      movesWithScores.push({ move, value });
      
      if (value > bestValue) {
        bestValue = value;
        bestMove = {
          from: move.from,
          to: move.to,
          promotion: move.promotion
        };
      }
    }

    // Apply error rate - sometimes choose a suboptimal move
    if (config.errorRate > 0 && Math.random() < config.errorRate) {
      // Sort moves by value to pick a decent but not best move
      movesWithScores.sort((a, b) => b.value - a.value);
      
      // Pick a move from top 30-70% depending on difficulty
      const startIndex = Math.floor(movesWithScores.length * 0.2);
      const endIndex = Math.min(movesWithScores.length - 1, startIndex + Math.ceil(movesWithScores.length * 0.5));
      const randomIndex = startIndex + Math.floor(Math.random() * (endIndex - startIndex + 1));
      
      const suboptimalMove = movesWithScores[randomIndex].move;
      console.log("🎲 Making suboptimal move intentionally");
      
      return {
        from: suboptimalMove.from,
        to: suboptimalMove.to,
        promotion: suboptimalMove.promotion
      };
    }

    console.log(`✅ Best move selected with value ${bestValue}`);
    return bestMove;
  } catch (error) {
    console.error("❌ Error in getComputerMove:", error);
    return null;
  }
}
