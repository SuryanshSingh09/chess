const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const { Chess } = require("chess.js");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/chess-game';
mongoose.connect(MONGODB_URI)
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Auth Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3001",
      "http://127.0.0.1:3002"
    ],
    methods: ["GET", "POST"]
  }
});

const games = new Map();
const socketToGame = new Map();

class GameState {
  constructor() {
    this.chess = new Chess();
    this.players = {};
    this.playerData = {};
    this.currentPlayer = "white";
  }

  addPlayer(color, socketId, userData = null) {
    this.players[color] = socketId;
    if (userData) {
      this.playerData[color] = userData;
    }
  }

  makeMove(from, to) {
    const move = this.chess.move({ from, to, promotion: "q" }, { sloppy: true });
    if (move) {
      this.currentPlayer = this.chess.turn() === "w" ? "white" : "black";
      return {
        success: true,
        fen: this.chess.fen(),
        move,
        currentPlayer: this.currentPlayer
      };
    }
    return { success: false, error: "Invalid move" };
  }

  getState() {
    return {
      fen: this.chess.fen(),
      currentPlayer: this.currentPlayer,
      isCheckmate: this.chess.isCheckmate(),
      isStalemate: this.chess.isStalemate(),
      isCheck: this.chess.isCheck(),
      players: this.players,
      playerData: this.playerData
    };
  }

  reset() {
    this.chess.reset();
    this.currentPlayer = "white";
  }
}

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinGame", (data) => {
    const gameId = typeof data === 'string' ? data : data.gameId;
    const userData = typeof data === 'object' ? data.userData : null;
    
    let game = games.get(gameId);
    if (!game) {
      socket.emit("error", "Game not found");
      return;
    }

    let color;
    if (!game.players.white) {
      color = "white";
    } else if (!game.players.black) {
      color = "black";
    } else {
      socket.emit("error", "Game is full");
      return;
    }

    game.addPlayer(color, socket.id, userData);
    socketToGame.set(socket.id, { gameId, color });
    socket.join(gameId);

    // Send personal confirmation to the joining player
    socket.emit("playerAssigned", {
      color,
      gameState: game.getState()
    });

    // Notify OTHER players in the game room (not the one who just joined)
    socket.to(gameId).emit("playerJoined", {
      color,
      gameState: game.getState(),
      players: game.players,
      playerData: game.playerData
    });

    console.log(`Player ${userData?.username || 'Guest'} joined as ${color} in game ${gameId}`);
    console.log(`Game ${gameId} players:`, game.players);
  });

  socket.on("makeMove", (data) => {
    const gameInfo = socketToGame.get(socket.id);
    if (!gameInfo) {
      socket.emit("error", "Not in a game");
      return;
    }

    const { gameId, color } = gameInfo;
    const game = games.get(gameId);

    if (!game) {
      socket.emit("error", "Game not found");
      return;
    }

    if (game.currentPlayer !== color) {
      socket.emit("error", "Not your turn");
      return;
    }

    const result = game.makeMove(data.from, data.to);

    if (!result.success) {
      socket.emit("error", result.error);
      return;
    }

    io.to(gameId).emit("moveMade", {
      from: data.from,
      to: data.to,
      fen: result.fen,
      currentPlayer: result.currentPlayer,
      isCheckmate: game.chess.isCheckmate(),
      isStalemate: game.chess.isStalemate(),
      isCheck: game.chess.isCheck()
    });
  });

  socket.on("resetGame", (gameId) => {
    const game = games.get(gameId);
    if (game) {
      game.reset();
      io.to(gameId).emit("gameReset", {
        fen: game.chess.fen(),
        currentPlayer: "white"
      });
    }
  });

  socket.on("disconnect", () => {
    const gameInfo = socketToGame.get(socket.id);
    if (gameInfo) {
      const { gameId } = gameInfo;
      io.to(gameId).emit("playerDisconnected", {
        message: "Opponent disconnected"
      });
    }
    socketToGame.delete(socket.id);
    console.log("User disconnected:", socket.id);
  });
});


app.get("/api/health", (req, res) => {
  console.log("Health check requested");
  res.json({ status: "Server running", timestamp: new Date() });
});

app.post("/api/games/create", (req, res) => {
  console.log("Create game requested");
  const gameId = "game_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
  const game = new GameState();
  games.set(gameId, game);

  console.log("Game created with ID:", gameId);
  res.status(200).json({
    _id: gameId,
    board: game.chess.fen(),
    currentPlayer: "white",
    players: {},
    message: "Game created"
  });
});

app.get("/api/games/:gameId", (req, res) => {
  console.log("Get game requested:", req.params.gameId);
  const game = games.get(req.params.gameId);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }
  res.json(game.getState());
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
