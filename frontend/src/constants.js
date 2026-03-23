// API and Socket Configuration
export const API_URL = "http://localhost:5000/api";
export const SOCKET_URL = "http://localhost:5000";

// Game Modes
export const GAME_MODES = {
  MENU: "menu",
  ONLINE: "online",
  COMPUTER: "computer"
};

// Player Colors
export const PLAYER_COLORS = {
  WHITE: "white",
  BLACK: "black"
};

// Socket Events
export const SOCKET_EVENTS = {
  CONNECT: "connect",
  CONNECT_ERROR: "connect_error",
  DISCONNECT: "disconnect",
  PLAYER_JOINED: "playerJoined",
  MOVE_MADE: "moveMade",
  GAME_RESET: "gameReset",
  PLAYER_DISCONNECTED: "playerDisconnected",
  ERROR: "error",
  JOIN_GAME: "joinGame",
  MAKE_MOVE: "makeMove",
  RESET_GAME: "resetGame"
};

// Initial FEN
export const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
