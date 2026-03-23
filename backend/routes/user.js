const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Game = require('../models/Game');
const { verifyToken } = require('./auth');

// Get user stats
router.get('/stats', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get recent games
    const recentGames = await Game.find({
      $or: [
        { whitePlayer: req.userId },
        { blackPlayer: req.userId }
      ],
      status: 'completed'
    })
    .sort({ completedAt: -1 })
    .limit(10)
    .populate('whitePlayer', 'username rating avatar')
    .populate('blackPlayer', 'username rating avatar');

    res.json({
      stats: {
        rating: user.rating,
        gamesPlayed: user.gamesPlayed,
        gamesWon: user.gamesWon,
        gamesLost: user.gamesLost,
        gamesDraw: user.gamesDraw,
        puzzlesSolved: user.puzzlesSolved,
        coins: user.coins,
        gems: user.gems,
        winRate: user.gamesPlayed > 0 ? ((user.gamesWon / user.gamesPlayed) * 100).toFixed(1) : 0
      },
      recentGames: recentGames.map(game => ({
        id: game.gameId,
        whitePlayer: game.whitePlayer?.username || 'Guest',
        blackPlayer: game.blackPlayer?.username || 'Guest',
        result: game.result,
        completedAt: game.completedAt,
        wasWhite: game.whitePlayer?._id.toString() === req.userId,
        isWin: (game.whitePlayer?._id.toString() === req.userId && game.result === 'white') ||
               (game.blackPlayer?._id.toString() === req.userId && game.result === 'black')
      }))
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user currency
router.post('/currency', verifyToken, async (req, res) => {
  try {
    const { coins, gems } = req.body;
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (coins !== undefined) user.coins += coins;
    if (gems !== undefined) user.gems += gems;

    await user.save();

    res.json({
      coins: user.coins,
      gems: user.gems
    });
  } catch (error) {
    console.error('Currency error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark puzzle as solved
router.post('/puzzle-solved', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.puzzlesSolved += 1;
    user.coins += 10; // Reward for solving puzzle
    
    await user.save();

    res.json({
      puzzlesSolved: user.puzzlesSolved,
      coins: user.coins
    });
  } catch (error) {
    console.error('Puzzle solved error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Save completed game
router.post('/save-game', verifyToken, async (req, res) => {
  try {
    const { gameMode, playerColor, moves, result, opponent } = req.body;
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate unique game ID
    const gameId = `${gameMode}-${Date.now()}-${req.userId}`;
    
    // Create game record
    const game = new Game({
      gameId,
      whitePlayer: playerColor === 'white' ? req.userId : null,
      blackPlayer: playerColor === 'black' ? req.userId : null,
      moves: moves || [],
      status: 'completed',
      result: result,
      completedAt: new Date()
    });

    await game.save();

    // Update user stats
    user.gamesPlayed += 1;
    if (result === playerColor) {
      user.gamesWon += 1;
      user.coins += 50; // Reward for winning
    } else if (result === 'draw') {
      user.gamesDraw += 1;
      user.coins += 25; // Reward for draw
    } else {
      user.gamesLost += 1;
      user.coins += 10; // Consolation coins
    }

    await user.save();

    res.json({
      success: true,
      gameId: game.gameId,
      coins: user.coins,
      stats: {
        gamesPlayed: user.gamesPlayed,
        gamesWon: user.gamesWon,
        gamesLost: user.gamesLost,
        gamesDraw: user.gamesDraw
      }
    });
  } catch (error) {
    console.error('Save game error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
