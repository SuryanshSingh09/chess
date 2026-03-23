import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";

function PracticalExercise({ exercise, onComplete, onNext, onPrevious, isLastExercise }) {
  const chessRef = useRef(null);
  const [gameState, setGameState] = useState(exercise.fen);
  const [moveFrom, setMoveFrom] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [status, setStatus] = useState(""); // "success", "error", ""
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [optionSquares, setOptionSquares] = useState({});

  // Initialize chess on first render
  useEffect(() => {
    if (!chessRef.current) {
      chessRef.current = new Chess(exercise.fen);
    }
  }, []);

  useEffect(() => {
    // Reset chess instance when exercise changes
    try {
      chessRef.current = new Chess(exercise.fen);
      setGameState(exercise.fen);
      setMoveFrom("");
      setShowHint(false);
      setHintIndex(0);
      setStatus("");
      setMessage("");
      setCompleted(false);
      setAttempts(0);
      setOptionSquares({});
    } catch (error) {
      console.error("Error initializing chess position:", error);
      setMessage("Error loading exercise position");
      setStatus("error");
    }
  }, [exercise]);

  function getMoveOptions(square) {
    if (!chessRef.current) return false;
    
    try {
      const moves = chessRef.current.moves({
        square,
        verbose: true
      });
      
      if (moves.length === 0) {
        setOptionSquares({});
        return false;
      }

      const newSquares = {};
      moves.forEach((move) => {
        const piece = chessRef.current.get(move.to);
        newSquares[move.to] = {
          background:
            piece && piece.color !== chessRef.current.get(square).color
              ? "radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)"
              : "radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)",
          borderRadius: "50%"
        };
      });
      
      newSquares[square] = {
        background: "rgba(255, 255, 0, 0.4)"
      };
      
      setOptionSquares(newSquares);
      return true;
    } catch (error) {
      console.error("Error getting move options:", error);
      return false;
    }
  }

  function onSquareClick(square) {
    if (completed || !chessRef.current) return;

    // First click - select piece
    if (!moveFrom) {
      const hasMoveOptions = getMoveOptions(square);
      if (hasMoveOptions) setMoveFrom(square);
      return;
    }

    // Second click - attempt move
    try {
      const moves = chessRef.current.moves({
        square: moveFrom,
        verbose: true
      });
      
      const foundMove = moves.find(
        (m) => m.from === moveFrom && m.to === square
      );

      // Invalid move - select different piece
      if (!foundMove) {
        const hasMoveOptions = getMoveOptions(square);
        setMoveFrom(hasMoveOptions ? square : "");
        return;
      }

      // Valid move - make it
      const move = chessRef.current.move({
        from: moveFrom,
        to: square,
        promotion: "q"
      });

      if (move) {
        setGameState(chessRef.current.fen());
        checkSolution(move);
      }
    } catch (error) {
      console.error("Error making move:", error);
    }

    setMoveFrom("");
    setOptionSquares({});
  }

  function onPieceDrop(sourceSquare, targetSquare) {
    if (completed || !chessRef.current) return false;

    try {
      const move = chessRef.current.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: "q"
      });

      if (move === null) {
        return false;
      }

      setGameState(chessRef.current.fen());
      checkSolution(move);
      return true;
    } catch (error) {
      console.error("Error making move:", error);
      return false;
    }
  }

  const checkSolution = (move) => {
    const { solution, alternativeSolutions, explanation } = exercise;
    
    // Check if it's the correct solution
    const isCorrect = 
      (move.from === solution.from && move.to === solution.to) ||
      (alternativeSolutions && alternativeSolutions.some(
        alt => move.from === alt.from && move.to === alt.to
      ));

    setAttempts(prev => prev + 1);

    if (isCorrect) {
      setStatus("success");
      setMessage(explanation || "Perfect! You found the right move!");
      setCompleted(true);
      
      // Award points based on attempts
      const points = Math.max(100 - (attempts * 20), 20);
      setTimeout(() => {
        onComplete && onComplete(points);
      }, 2000);
    } else {
      // It's a legal move but not the best one
      setStatus("warning");
      setMessage(`That's a legal move, but there's a better one! Try moving ${solution.from} to ${solution.to}`);
      
      // Don't reset immediately, give them time to see the position
      setTimeout(() => {
        chessRef.current = new Chess(exercise.fen);
        setGameState(exercise.fen);
        setStatus("");
        setMessage("");
        setOptionSquares({});
      }, 2500);
    }
  };

  const handleHint = () => {
    if (hintIndex < exercise.hints.length) {
      setShowHint(true);
      setTimeout(() => {
        setHintIndex(prev => Math.min(prev + 1, exercise.hints.length - 1));
      }, 100);
    }
  };

  const handleReset = () => {
    chessRef.current = new Chess(exercise.fen);
    setGameState(exercise.fen);
    setMoveFrom("");
    setOptionSquares({});
    setStatus("");
    setMessage("");
    setCompleted(false);
  };

  const handleSkip = () => {
    setCompleted(true);
    setStatus("info");
    setMessage("Exercise skipped. Moving to next...");
    setTimeout(() => {
      onNext && onNext();
    }, 1000);
  };

  return (
    <div className="practical-exercise">
      <div className="exercise-header">
        <h3>Exercise {exercise.id}</h3>
        <div className="exercise-attempts">
          {attempts > 0 && <span>Attempts: {attempts}</span>}
        </div>
      </div>

      <div className="exercise-instruction">
        <p>{exercise.instruction}</p>
      </div>

      <div className="exercise-board-container">
        <Chessboard
          position={gameState}
          onPieceDrop={onPieceDrop}
          onSquareClick={onSquareClick}
          customSquareStyles={{
            ...optionSquares
          }}
          boardOrientation="white"
          arePiecesDraggable={true}
          customBoardStyle={{
            borderRadius: "4px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
          }}
        />
      </div>

      {message && (
        <div className={`exercise-message ${status}`}>
          {message}
        </div>
      )}

      {showHint && (
        <div className="exercise-hint">
          <strong>💡 Hint:</strong> {exercise.hints[hintIndex]}
        </div>
      )}

      <div className="exercise-controls">
        <button 
          onClick={handleReset} 
          className="btn btn-secondary"
          disabled={completed}
        >
          🔄 Reset
        </button>
        
        <button 
          onClick={handleHint} 
          className="btn btn-info"
          disabled={completed || hintIndex >= exercise.hints.length}
        >
          💡 Hint ({hintIndex + 1}/{exercise.hints.length})
        </button>

        <button 
          onClick={handleSkip} 
          className="btn btn-warning"
          disabled={completed}
        >
          ⏭️ Skip
        </button>

        {completed && (
          <div className="exercise-navigation">
            {onPrevious && (
              <button onClick={onPrevious} className="btn btn-secondary">
                ← Previous
              </button>
            )}
            {onNext && !isLastExercise && (
              <button onClick={onNext} className="btn btn-primary">
                Next →
              </button>
            )}
            {isLastExercise && (
              <button onClick={onNext} className="btn btn-success">
                Complete Lesson ✓
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PracticalExercise;
