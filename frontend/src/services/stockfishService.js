/**
 * Stockfish Chess Engine Service
 * Provides move suggestions and game analysis
 */

class StockfishService {
  constructor() {
    this.engine = null;
    this.isReady = false;
    this.messageQueue = [];
    this.listeners = new Map();
    this.initPromise = null;
  }

  /**
   * Initialize Stockfish engine
   */
  async init() {
    // Return existing initialization promise if already initializing
    if (this.initPromise) {
      return this.initPromise;
    }

    // Already initialized
    if (this.engine && this.isReady) {
      return true;
    }

    // Create new initialization promise
    this.initPromise = this._initEngine();
    return this.initPromise;
  }

  async _initEngine() {
    try {
      console.log('🔄 Starting Stockfish initialization...');
      
      // Use ASM.js version instead of WASM (doesn't require SharedArrayBuffer)
      const workerPath = `${process.env.PUBLIC_URL || ''}/stockfish/stockfish-18-asm.js`;
      console.log('📁 Loading Stockfish worker from:', workerPath);
      
      const engine = new Worker(workerPath);

      if (!engine) {
        throw new Error('Failed to create Stockfish worker');
      }

      this.engine = engine;
      console.log('✅ Stockfish worker created');

      // Set up message handler
      this.engine.onmessage = (event) => {
        const message = event.data;
        console.log('📊 Stockfish:', message);
        
        // Check if engine is ready
        if (message === 'uciok' || (typeof message === 'string' && message.includes('readyok'))) {
          this.isReady = true;
        }

        // Notify all listeners
        this.listeners.forEach((callback) => callback(message));
      };

      this.engine.onerror = (error) => {
        console.error('❌ Stockfish worker error:', error);
      };

      // Initialize UCI protocol
      console.log('📤 Sending UCI command...');
      this.engine.postMessage('uci');
      
      console.log('⏳ Waiting for engine ready...');
      await this.waitForReady();

      console.log('✅ Stockfish fully initialized and ready');
      return true;
    } catch (error) {
      console.error('❌ Stockfish init error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        type: error.constructor?.name || typeof error
      });
      this.initPromise = null;
      return false;
    }
  }

  /**
   * Wait for engine to be ready
   */
  waitForReady() {
    return new Promise((resolve, reject) => {
      if (this.isReady) {
        console.log('✅ Engine already ready');
        resolve();
        return;
      }

      let listenerId = null;
      const timeout = setTimeout(() => {
        if (listenerId) this.removeListener(listenerId);
        console.error('❌ Timeout waiting for engine ready');
        reject(new Error('Stockfish ready timeout - engine did not respond within 5 seconds'));
      }, 5000);

      const checkReady = (message) => {
        if (message === 'uciok' || message.includes('readyok')) {
          clearTimeout(timeout);
          if (listenerId) this.removeListener(listenerId);
          console.log('✅ Engine ready signal received');
          resolve();
        }
      };

      listenerId = this.addListener(checkReady);
      console.log('📤 Sending isready command...');
      this.engine.postMessage('isready');
    });
  }

  /**
   * Add message listener
   */
  addListener(callback) {
    const id = Date.now() + Math.random();
    this.listeners.set(id, callback);
    return id;
  }

  /**
   * Remove message listener
   */
  removeListener(id) {
    this.listeners.delete(id);
  }

  /**
   * Get best move suggestion for a position
   * @param {string} fen - Position in FEN notation
   * @param {number} depth - Search depth (default: 15)
   * @param {number} skillLevel - Skill level 0-20 (default: 20)
   * @returns {Promise<{move: string, score: number, depth: number}>}
   */
  async getBestMove(fen, depth = 15, skillLevel = 20) {
    if (!this.engine || !this.isReady) {
      console.log('⏳ Engine not ready, initializing...');
      await this.init();
    }

    console.log('🎯 Getting best move for FEN:', fen);
    console.log('📊 Search parameters - Depth:', depth, 'Skill:', skillLevel);

    return new Promise((resolve, reject) => {
      let bestMove = null;
      let score = null;
      let searchDepth = 0;
      const timeout = setTimeout(() => {
        console.error('❌ Stockfish timeout after 10 seconds');
        this.removeListener(listenerId);
        reject(new Error('Stockfish timeout - no response within 10 seconds'));
      }, 10000);

      const listener = (message) => {
        console.log('📨 Received:', message);
        
        // Parse best move
        if (message.startsWith('bestmove')) {
          const parts = message.split(' ');
          bestMove = parts[1];
          
          console.log('✅ Best move found:', bestMove, 'Score:', score, 'Depth:', searchDepth);
          clearTimeout(timeout);
          this.removeListener(listenerId);
          
          resolve({
            move: bestMove,
            score: score || 0,
            depth: searchDepth
          });
        }

        // Parse evaluation score
        if (message.includes('score')) {
          const match = message.match(/score (cp|mate) (-?\d+)/);
          if (match) {
            if (match[1] === 'cp') {
              score = parseInt(match[2]) / 100; // Convert centipawns to pawns
            } else if (match[1] === 'mate') {
              score = parseInt(match[2]); // Mate in X moves
            }
          }
        }

        // Parse depth
        if (message.includes('depth')) {
          const match = message.match(/depth (\d+)/);
          if (match) {
            searchDepth = parseInt(match[1]);
          }
        }
      };

      const listenerId = this.addListener(listener);

      // Set skill level (0-20, where 20 is maximum strength)
      console.log('📤 Setting skill level:', skillLevel);
      this.engine.postMessage(`setoption name Skill Level value ${skillLevel}`);
      
      // Set position
      console.log('📤 Setting position');
      this.engine.postMessage(`position fen ${fen}`);
      
      // Start search
      console.log('📤 Starting search with depth:', depth);
      this.engine.postMessage(`go depth ${depth}`);
    });
  }

  /**
   * Analyze a position and get multiple best moves
   * @param {string} fen - Position in FEN notation
   * @param {number} lines - Number of variations to analyze (default: 3)
   * @param {number} depth - Search depth (default: 15)
   * @returns {Promise<Array>}
   */
  async analyzePosition(fen, lines = 3, depth = 15) {
    if (!this.engine || !this.isReady) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const variations = [];
      const timeout = setTimeout(() => {
        reject(new Error('Analysis timeout'));
      }, 15000);

      const listener = (message) => {
        // Parse multi-pv lines
        if (message.includes('multipv')) {
          const pvMatch = message.match(/multipv (\d+)/);
          const scoreMatch = message.match(/score (cp|mate) (-?\d+)/);
          const moveMatch = message.match(/pv (.+)/);
          
          if (pvMatch && moveMatch) {
            const lineNum = parseInt(pvMatch[1]) - 1;
            let score = 0;
            
            if (scoreMatch) {
              if (scoreMatch[1] === 'cp') {
                score = parseInt(scoreMatch[2]) / 100;
              } else if (scoreMatch[1] === 'mate') {
                score = `M${scoreMatch[2]}`;
              }
            }

            const moves = moveMatch[1].split(' ');
            variations[lineNum] = {
              bestMove: moves[0],
              score: score,
              line: moves.slice(0, 5).join(' ') // First 5 moves
            };
          }
        }

        // Done when bestmove received
        if (message.startsWith('bestmove')) {
          clearTimeout(timeout);
          this.removeListener(listenerId);
          resolve(variations.filter(v => v)); // Remove undefined entries
        }
      };

      const listenerId = this.addListener(listener);

      // Set multi-pv mode
      this.engine.postMessage(`setoption name MultiPV value ${lines}`);
      this.engine.postMessage(`setoption name Skill Level value 20`);
      
      // Set position and analyze
      this.engine.postMessage(`position fen ${fen}`);
      this.engine.postMessage(`go depth ${depth}`);
    });
  }

  /**
   * Evaluate current position
   * @param {string} fen - Position in FEN notation
   * @returns {Promise<number>} - Evaluation in pawns
   */
  async evaluatePosition(fen) {
    if (!this.engine || !this.isReady) {
      await this.init();
    }

    const result = await this.getBestMove(fen, 12);
    return result.score;
  }

  /**
   * Stop current analysis
   */
  stop() {
    if (this.engine && this.isReady) {
      this.engine.postMessage('stop');
    }
  }

  /**
   * Terminate engine
   */
  terminate() {
    if (this.engine) {
      this.engine.postMessage('quit');
      this.engine = null;
      this.isReady = false;
      this.listeners.clear();
    }
  }
}

// Export singleton instance
const stockfishService = new StockfishService();
export default stockfishService;
