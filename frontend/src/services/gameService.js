const API_URL = 'http://localhost:5000/api';

class GameService {
  // Save completed game
  async saveGame(gameData) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_URL}/user/save-game`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(gameData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save game');
      }

      return data;
    } catch (error) {
      console.error('Save game error:', error);
      throw error;
    }
  }

  // Get user's game history
  async getGameHistory() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_URL}/user/stats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch game history');
      }

      return data;
    } catch (error) {
      console.error('Get game history error:', error);
      throw error;
    }
  }
}

export default new GameService();
