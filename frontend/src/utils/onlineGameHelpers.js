/**
 * Get player data for online game
 */
export function getPlayerData(playerColor, currentUser = null, opponentData = null) {
  const username = currentUser?.username || "Player";
  const userRating = currentUser?.rating || 1200;
  const userAvatar = currentUser?.avatar || "👤";
  const userId = currentUser?.id || "player_001";
  
  const opponentUsername = opponentData?.username || "Opponent";
  const opponentRating = opponentData?.rating || 1200;
  const opponentAvatar = opponentData?.avatar || "👥";
  const opponentId = opponentData?.id || "player_002";
  
  return {
    white: {
      name: playerColor === "white" ? username : opponentUsername,
      id: playerColor === "white" ? userId : opponentId,
      rating: playerColor === "white" ? userRating : opponentRating,
      avatar: playerColor === "white" ? userAvatar : opponentAvatar
    },
    black: {
      name: playerColor === "black" ? username : opponentUsername,
      id: playerColor === "black" ? userId : opponentId,
      rating: playerColor === "black" ? userRating : opponentRating,
      avatar: playerColor === "black" ? userAvatar : opponentAvatar
    }
  };
}

/**
 * Create online game event handlers
 */
export function createOnlineGameHandlers({ emit, socketReady, gameId }) {
  const handleMove = (from, to, newFen, SOCKET_EVENTS) => {
    if (!socketReady) {
      console.error("Socket not connected");
      return;
    }

    emit(SOCKET_EVENTS.MAKE_MOVE, {
      gameId,
      from,
      to,
      fen: newFen
    });
  };

  const handleReset = (SOCKET_EVENTS) => {
    if (socketReady && gameId) {
      emit(SOCKET_EVENTS.RESET_GAME, gameId);
    }
  };

  const handleUndo = (moves) => {
    if (socketReady && gameId && moves.length > 0) {
      console.log("Undo requested - requires opponent approval in online mode");
    }
  };

  return {
    handleMove,
    handleReset,
    handleUndo
  };
}
