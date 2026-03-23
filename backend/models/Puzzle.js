const mongoose = require('mongoose');

const puzzleSchema = new mongoose.Schema({
  fen: {
    type: String,
    required: true
  },
  solution: [{
    from: String,
    to: String
  }],
  rating: {
    type: Number,
    required: true
  },
  themes: [String],
  solvedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    solvedAt: {
      type: Date,
      default: Date.now
    },
    attempts: {
      type: Number,
      default: 1
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Puzzle', puzzleSchema);
