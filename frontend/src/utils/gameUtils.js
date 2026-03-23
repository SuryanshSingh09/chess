import axios from "axios";
import { API_URL } from "../constants";

export const gameAPI = {
  async createGame() {
    try {
      console.log("Creating game at:", `${API_URL}/games/create`);
      const response = await axios.post(`${API_URL}/games/create`);
      console.log("Game created:", response.data);
      return response.data;
    } catch (err) {
      console.error("Create game error:", err);
      console.error("Error message:", err.message);
      console.error("Error response:", err.response);
      console.error("Error config:", err.config);
      throw new Error("Failed to create game: " + (err.response?.status || err.message));
    }
  },

  async getGame(gameId) {
    try {
      console.log("Getting game:", gameId);
      const response = await axios.get(`${API_URL}/games/${gameId}`);
      console.log("Game data:", response.data);
      return response.data;
    } catch (err) {
      console.error("Get game error:", err);
      throw new Error("Game not found: " + (err.response?.status || err.message));
    }
  },

  async checkHealth() {
    try {
      console.log("Checking health at:", `${API_URL}/health`);
      const response = await axios.get(`${API_URL}/health`);
      console.log("Health check:", response.data);
      return response.data;
    } catch (err) {
      console.error("Health check error:", err);
      throw new Error("Server not reachable: " + err.message);
    }
  }
};

export const formatGameStatus = (isCheckmate, isStalemate, isCheck, currentPlayer) => {
  if (isCheckmate) {
    return `Checkmate! ${currentPlayer === "white" ? "Black" : "White"} wins!`;
  }
  if (isStalemate) {
    return "Stalemate!";
  }
  if (isCheck) {
    return "Check!";
  }
  return "";
};
