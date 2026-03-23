import { Chessboard } from "react-chessboard";
import { useState, useEffect } from "react";
import { useChessBoardState } from "../hooks/useChessBoardState";
import { useComputerAI } from "../hooks/useComputerAI";
import { useMoveReplay } from "../hooks/useMoveReplay";
import { handlePieceDrop, handleSquareClickLogic } from "../utils/moveHandlers";
import "./ChessBoard.css";

function ChessBoard({
  gameState,
  onMove,
  playerColor,
  currentPlayer,
  gameMode,
  onGameStateUpdate,
  onPlayerUpdate,
  onStatusUpdate,
  onAddMove,
  currentMoveIndex,
  moveHistory,
  difficulty = 'medium',
  suggestion = null
}) {
  // Track computer thinking state separately
  const [isComputerThinking, setIsComputerThinking] = useState(false);
  const [displayHighlights, setDisplayHighlights] = useState({});
  const [customArrows, setCustomArrows] = useState([]);

  // Custom hooks for state management
  const {
    gameRef,
    fen,
    setFen,
    highlightedSquares,
    setHighlightedSquares,
    canMove,
    selectedSquare,
    setSelectedSquare,
    gameReady
  } = useChessBoardState(
    gameState,
    playerColor,
    currentPlayer,
    currentMoveIndex,
    moveHistory,
    gameMode,
    isComputerThinking
  );

  // Merge suggestion highlights with regular highlights and add arrows
  useEffect(() => {
    const merged = { ...highlightedSquares };
    const arrows = [];

    // Add suggestion arrow and highlights
    if (suggestion && suggestion.from && suggestion.to) {
      // Add arrow from source to destination
      arrows.push([suggestion.from, suggestion.to, 'rgb(59, 130, 246)']);
      
      // Add subtle highlights
      merged[suggestion.from] = {
        background: 'rgba(59, 130, 246, 0.3)',
        borderRadius: '50%'
      };
      merged[suggestion.to] = {
        background: 'rgba(59, 130, 246, 0.3)',
        borderRadius: '50%',
        border: '2px solid #3b82f6'
      };
    }

    setDisplayHighlights(merged);
    setCustomArrows(arrows);
  }, [highlightedSquares, suggestion]);

  // Computer AI logic
  useComputerAI({
    gameMode,
    currentPlayer,
    playerColor,
    gameRef,
    setFen,
    setHighlightedSquares,
    setIsComputerThinking,
    onGameStateUpdate,
    onPlayerUpdate,
    onStatusUpdate,
    onAddMove,
    difficulty,
    gameReady
  });

  // Move replay logic
  useMoveReplay({
    gameMode,
    moveHistory,
    currentMoveIndex,
    gameRef,
    setFen,
    setHighlightedSquares
  });

  // Move handlers
  const onDrop = (sourceSquare, targetSquare) => {
    return handlePieceDrop({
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
    });
  };

  const handleSquareClick = (square) => {
    handleSquareClickLogic({
      square,
      canMove,
      selectedSquare,
      gameRef,
      setHighlightedSquares,
      setSelectedSquare,
      onPieceDrop: onDrop
    });
  };

  return (
    <div className="board-wrapper">
      <Chessboard
        position={fen}
        onPieceDrop={onDrop}
        onSquareClick={handleSquareClick}
        customSquareStyles={displayHighlights}
        customArrows={customArrows}
        boardOrientation={playerColor === "black" ? "black" : "white"}
        arePiecesDraggable={canMove && !isComputerThinking}
      />
    </div>
  );
}

export default ChessBoard;
