// Learning content for chess tactics and strategies

export const learningModules = [
  {
    id: 1,
    title: "Basic Chess Moves",
    icon: "♟️",
    category: "basics",
    lessons: [
      {
        id: "pawn-moves",
        title: "How Pawns Move",
        theory: `Pawns are the most numerous pieces on the board. They have unique movement rules:
        
• Move forward one square (two squares on their first move)
• Capture diagonally forward one square
• Cannot move backward
• En passant: Special capture move under specific conditions
• Promotion: When reaching the opposite end, transform into any piece (usually Queen)`,
        practicalExercises: [
          {
            id: 1,
            fen: "4k3/8/8/8/8/8/3P4/4K3 w - - 0 1",
            instruction: "Move the white pawn forward two squares",
            solution: { from: "d2", to: "d4" },
            explanation: "Pawns can move two squares forward on their first move!",
            hints: ["Pawns can move two squares on their first move", "The path must be clear"]
          },
          {
            id: 2,
            fen: "4k3/8/8/8/8/2p5/3P4/4K3 w - - 0 1",
            instruction: "Capture the black pawn on c3 with your white pawn",
            solution: { from: "d2", to: "d3" },
            explanation: "First move the pawn forward, then you can capture diagonally!",
            hints: ["Move the pawn forward one square first", "Pawns must move forward before capturing diagonally"]
          },
          {
            id: 3,
            fen: "4k3/8/8/8/8/2p1P3/8/4K3 w - - 0 1",
            instruction: "Capture the black pawn on c3 with your white pawn",
            solution: { from: "e3", to: "c3" },
            explanation: "Pawns capture diagonally forward one square. The pawn moved from e3 and captured on c3!",
            hints: ["Pawns capture one square diagonally forward", "Your pawn is on e3"]
          }
        ]
      },
      {
        id: "knight-moves",
        title: "How Knights Move",
        theory: `The Knight is the only piece that can jump over other pieces:
        
• Moves in an "L" shape: 2 squares in one direction, 1 square perpendicular
• Can jump over any piece (friendly or enemy)
• Controls up to 8 squares from the center
• Very powerful in closed positions
• Worth approximately 3 pawns`,
        practicalExercises: [
          {
            id: 1,
            fen: "4k3/8/8/8/8/8/8/N3K3 w - - 0 1",
            instruction: "Move the knight to b3 (centralizing it)",
            solution: { from: "a1", to: "b3" },
            alternativeSolutions: [{ from: "a1", to: "c2" }],
            explanation: "Knights move in an L-shape: 2 squares in one direction, then 1 square perpendicular!",
            hints: ["Knights move in an L-shape", "From a1, the knight can reach b3 or c2"]
          },
          {
            id: 2,
            fen: "4k3/8/8/8/8/8/2N5/4K3 w - - 0 1",
            instruction: "Jump the knight to e3 or e1",
            solution: { from: "c2", to: "e3" },
            alternativeSolutions: [{ from: "c2", to: "e1" }, { from: "c2", to: "a3" }, { from: "c2", to: "a1" }],
            explanation: "Knights can jump over pieces and move in multiple L-shaped patterns!",
            hints: ["Knights jump in L-shapes", "From c2, try e3, e1, a3, or a1"]
          }
        ]
      },
      {
        id: "bishop-moves",
        title: "How Bishops Move",
        theory: `Bishops are long-range diagonal pieces:
        
• Move any number of squares diagonally
• Cannot jump over pieces
• Each bishop stays on one color (light or dark)
• Two bishops work well together (bishop pair)
• Worth approximately 3 pawns (slightly more than a knight)`,
        practicalExercises: [
          {
            id: 1,
            fen: "4k3/8/8/8/8/8/8/B3K3 w - - 0 1",
            instruction: "Move the bishop to control the long diagonal (h8)",
            solution: { from: "a1", to: "h8" },
            explanation: "Bishops move diagonally as far as they want along open diagonals!",
            hints: ["Bishops move diagonally any number of squares", "The long diagonal goes from a1 to h8"]
          },
          {
            id: 2,
            fen: "4k3/8/8/3p4/8/8/8/B3K3 w - - 0 1",
            instruction: "Capture the black pawn on d5",
            solution: { from: "a1", to: "d4" },
            explanation: "The bishop can move to d4, but notice it can't reach d5 (wrong color square)!",
            hints: ["Bishops stay on one color", "This light-squared bishop can only reach light squares", "Try d4 instead"]
          }
        ]
      },
      {
        id: "rook-moves",
        title: "How Rooks Move",
        theory: `Rooks are powerful long-range pieces:
        
• Move any number of squares horizontally or vertically
• Cannot jump over pieces
• Very strong on open files (columns with no pawns)
• Work best when doubled on the same file
• Worth approximately 5 pawns`,
        practicalExercises: [
          {
            id: 1,
            fen: "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
            instruction: "Move the rook to control the 8th rank",
            solution: { from: "a1", to: "a8" },
            explanation: "Rooks move vertically (up/down) or horizontally (left/right) any number of squares!",
            hints: ["Rooks move vertically or horizontally", "Move up the a-file to a8"]
          },
          {
            id: 2,
            fen: "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
            instruction: "Move the rook to control the first rank",
            solution: { from: "a1", to: "h1" },
            explanation: "The rook controls the entire first rank horizontally!",
            hints: ["Move horizontally along the first rank", "Go all the way to h1"]
          }
        ]
      },
      {
        id: "queen-moves",
        title: "How the Queen Moves",
        theory: `The Queen is the most powerful piece:
        
• Combines the power of rook and bishop
• Moves any number of squares in any direction (horizontal, vertical, or diagonal)
• Cannot jump over pieces
• Worth approximately 9 pawns
• Be careful not to expose it early in the game`,
        practicalExercises: [
          {
            id: 1,
            fen: "4k3/8/8/8/8/8/8/Q3K3 w - - 0 1",
            instruction: "Move the queen to h8 using diagonal movement",
            solution: { from: "a1", to: "h8" },
            explanation: "The queen combines the power of rook and bishop - she can move in any direction!",
            hints: ["The queen can move like both a rook and a bishop", "Move diagonally to h8"]
          },
          {
            id: 2,
            fen: "4k3/8/8/8/8/8/8/Q3K3 w - - 0 1",
            instruction: "Move the queen to a8 using vertical movement",
            solution: { from: "a1", to: "a8" },
            explanation: "The queen can also move like a rook - vertically or horizontally!",
            hints: ["The queen moves in any direction", "Move straight up to a8"]
          }
        ]
      },
      {
        id: "king-moves",
        title: "How the King Moves",
        theory: `The King is the most important piece (you lose if it's checkmated):
        
• Moves one square in any direction
• Cannot move into check
• Castling: Special move with the rook (kingside or queenside)
• Keep it safe in the opening and middlegame
• Can become active in the endgame`,
        practicalExercises: [
          {
            id: 1,
            fen: "4k3/8/8/8/8/8/8/4K3 w - - 0 1",
            instruction: "Move the king one square forward",
            solution: { from: "e1", to: "e2" },
            explanation: "The king moves exactly one square in any direction!",
            hints: ["The king moves one square in any direction", "Move forward to e2"]
          },
          {
            id: 2,
            fen: "4k3/8/8/8/8/8/4K3/8 w - - 0 1",
            instruction: "Move the king diagonally",
            solution: { from: "e2", to: "f3" },
            alternativeSolutions: [{ from: "e2", to: "d3" }, { from: "e2", to: "f1" }, { from: "e2", to: "d1" }],
            explanation: "The king can move diagonally, horizontally, or vertically - but only one square!",
            hints: ["Kings move one square in any of 8 directions", "Try moving diagonally"]
          }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "Tactical Patterns - Fork",
    icon: "⚔️",
    category: "tactics",
    lessons: [
      {
        id: "fork-intro",
        title: "What is a Fork?",
        theory: `A fork is when one piece attacks two or more enemy pieces simultaneously.
        
Key Points:
• The opponent can only save one piece
• Usually wins material (captures a valuable piece)
• Knights are excellent forking pieces
• Pawns can also fork effectively
• Look for royal forks (attacking King and Queen)

Common Fork Patterns:
• Knight fork: Attacks king and queen/rook
• Pawn fork: Attacks two pieces simultaneously
• Bishop fork: Less common but powerful
• Queen fork: Multiple piece attacks`,
        practicalExercises: [
          {
            id: 1,
            fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1",
            instruction: "Find the knight fork that wins the black queen",
            solution: { from: "f3", to: "g5" },
            explanation: "Ng5 attacks both the queen on d8 and the f7 pawn, creating a royal fork!",
            hints: ["The knight can attack the king and queen simultaneously", "Look at g5"]
          },
          {
            id: 2,
            fen: "4k3/8/8/3r1r2/8/4N3/8/4K3 w - - 0 1",
            instruction: "Fork both black rooks with your knight",
            solution: { from: "e3", to: "d5" },
            alternativeSolutions: [{ from: "e3", to: "f5" }],
            explanation: "The knight on d5 or f5 attacks both rooks, winning one of them!",
            hints: ["Knights can attack pieces from a distance", "Try d5 or f5"]
          },
          {
            id: 3,
            fen: "4k3/8/8/3r1r2/4P3/8/8/4K3 w - - 0 1",
            instruction: "Use the pawn to fork both black rooks",
            solution: { from: "e4", to: "e5" },
            explanation: "e5 forks both rooks! The pawn attacks d6 and f6 diagonally, so black must lose a rook!",
            hints: ["Pawns attack diagonally forward", "Move your pawn to e5 to threaten both rooks"]
          },
          {
            id: 4,
            fen: "4k3/8/8/3q4/8/2N5/8/3QK3 w - - 0 1",
            instruction: "Execute a knight fork to win the black queen",
            solution: { from: "c3", to: "e4" },
            explanation: "Ne4 forks the king and queen, forcing the king to move and winning the queen!",
            hints: ["Look for a royal fork", "The king must move when in check"]
          },
          {
            id: 5,
            fen: "r1b2rk1/ppp2ppp/2n5/3q4/3P4/2N5/PPP2PPP/R1BQ1RK1 w - - 0 1",
            instruction: "Find the powerful knight fork",
            solution: { from: "c3", to: "e4" },
            explanation: "Ne4 attacks the queen and the c6 knight, winning material",
            hints: ["Attack the most valuable piece", "Check e4"]
          }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "Tactical Patterns - Pin",
    icon: "📌",
    category: "tactics",
    lessons: [
      {
        id: "pin-intro",
        title: "What is a Pin?",
        theory: `A pin is when a piece cannot move without exposing a more valuable piece behind it.
        
Types of Pins:
• Absolute Pin: Pinned piece cannot legally move (exposes the king)
• Relative Pin: Piece can move but would lose material
• Pins along ranks, files, or diagonals

Key Points:
• Bishops and rooks are the main pinning pieces
• Queens can pin but be careful exposing them
• Pinned pieces are virtually immobile
• Attack pinned pieces to win material
• Breaking pins can sometimes require tactical sequences`,
        practicalExercises: [
          {
            id: 1,
            fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 0 1",
            instruction: "Pin the white knight to the king with your bishop",
            solution: { from: "c8", to: "g4" },
            explanation: "Bg4 pins the knight on f3 to the white king. The knight cannot move!",
            hints: ["Use your dark-squared bishop", "Pin the knight to something valuable"]
          },
          {
            id: 2,
            fen: "r2qkb1r/ppp2ppp/2n5/3n4/3P4/2N2N2/PP3PPP/R1BQKB1R w KQkq - 0 1",
            instruction: "Pin the black knight on d5 to the queen",
            solution: { from: "c1", to: "f4" },
            explanation: "Bf4 pins the knight to the queen on d8. If the knight moves, you win the queen!",
            hints: ["Use your light-squared bishop", "The black queen is on d8"]
          },
          {
            id: 3,
            fen: "r1bq1rk1/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQR1K1 w - - 0 1",
            instruction: "Pin the black bishop to the king with your rook",
            solution: { from: "e1", to: "e5" },
            explanation: "Re5 pins the bishop on c5. This is an absolute pin - the bishop cannot move!",
            hints: ["Move your rook to pin the bishop", "The black king is on g8"]
          },
          {
            id: 4,
            fen: "r2qk2r/ppp2ppp/2n5/2bpP3/2B5/8/PPPP1PPP/RNBQK2R w KQkq d6 0 1",
            instruction: "Pin the black pawn and prepare to capture it",
            solution: { from: "c4", to: "b5" },
            explanation: "Bb5 pins the knight to the king. Now you can safely capture the knight!",
            hints: ["Pin the knight to the king", "Use your bishop"]
          },
          {
            id: 5,
            fen: "r2qkb1r/ppp2ppp/2n5/3np3/4P3/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 1",
            instruction: "Create a devastating pin along the e-file",
            solution: { from: "f1", to: "d3" },
            nextMove: { from: "d3", to: "a6" },
            explanation: "The setup allows powerful pins and attacks on multiple pieces",
            hints: ["Think about developing your pieces", "Prepare to pin along diagonals"]
          }
        ]
      }
    ]
  },
  {
    id: 4,
    title: "Tactical Patterns - Skewer",
    icon: "🎯",
    category: "tactics",
    lessons: [
      {
        id: "skewer-intro",
        title: "What is a Skewer?",
        theory: `A skewer is the reverse of a pin - a valuable piece is attacked and must move, exposing a less valuable piece behind it.
        
Key Points:
• Often called a "reverse pin"
• Forces a valuable piece to move
• Wins the piece behind it
• Bishops, rooks, and queens perform skewers
• Common in endgames (king and rook skewers)

Types of Skewers:
• Absolute Skewer: King must move, exposing piece behind
• Relative Skewer: Valuable piece moves, losing lesser piece
• Rank/File Skewers: Using rooks or queens
• Diagonal Skewers: Using bishops or queens`,
        practicalExercises: [
          {
            id: 1,
            fen: "4k2r/8/8/8/8/8/4Q3/4K3 w - - 0 1",
            instruction: "Skewer the black king to win the rook",
            solution: { from: "e2", to: "e8" },
            explanation: "Qe8+ checks the king. After the king moves, you capture the rook on h8!",
            hints: ["Give check to force the king to move", "The rook is behind the king"]
          },
          {
            id: 2,
            fen: "2kr4/8/8/8/8/8/8/R3K3 w - - 0 1",
            instruction: "Skewer the black king and rook on the 8th rank",
            solution: { from: "a1", to: "a8" },
            explanation: "Ra8+ checks the king. The king must move, allowing you to capture the rook!",
            hints: ["Use your rook to check the king", "Attack along the 8th rank"]
          },
          {
            id: 3,
            fen: "8/8/3k4/8/8/8/3R4/3K4 w - - 0 1",
            instruction: "Set up a skewer by checking the king",
            solution: { from: "d2", to: "d6" },
            explanation: "Rd6+ forces the king to move, and if there was a piece behind, you'd win it!",
            hints: ["Give check with your rook", "Control the 6th rank"]
          },
          {
            id: 4,
            fen: "1k6/8/1K6/8/8/8/q7/Q7 w - - 0 1",
            instruction: "Skewer the black king and queen",
            solution: { from: "a1", to: "a8" },
            explanation: "Qa8+ checks the king. After Kb7, Qxa2 wins the queen!",
            hints: ["Give check to the king", "The queen is behind the king"]
          },
          {
            id: 5,
            fen: "3r1k2/8/8/8/8/8/5B2/5K2 w - - 0 1",
            instruction: "Use a diagonal skewer to win the rook",
            solution: { from: "f2", to: "c5" },
            explanation: "Bc5+ checks the king. After the king moves, Bxd8 wins the rook!",
            hints: ["Give check with your bishop", "The rook is on the same diagonal"]
          }
        ]
      }
    ]
  },
  {
    id: 5,
    title: "Tactical Patterns - Discovered Attack",
    icon: "💥",
    category: "tactics",
    lessons: [
      {
        id: "discovered-intro",
        title: "What is a Discovered Attack?",
        theory: `A discovered attack occurs when moving one piece reveals an attack from another piece behind it.
        
Key Points:
• Creates two threats at once
• Very difficult to defend against
• Often wins material immediately
• Can be combined with checks (discovered check)
• Discovered checks are extremely powerful

Special Types:
• Discovered Check: Revealed attack gives check
• Double Check: Moving piece also gives check (only king move can respond)
• Discovered Attack on Queen: Often decisive

Strategy:
• Look for aligned pieces (rooks, bishops, queens)
• Check if moving a piece in front creates threats
• Discovered checks are forcing moves`,
        practicalExercises: [
          {
            id: 1,
            fen: "r3k2r/ppp2ppp/2n5/3q4/3B4/2N5/PPP2PPP/R3K2R w KQkq - 0 1",
            instruction: "Move the knight to create a discovered attack on the queen",
            solution: { from: "c3", to: "e4" },
            explanation: "Ne4 attacks the queen and discovers an attack on the queen from the bishop on d4!",
            hints: ["Move your knight and reveal your bishop's power", "The bishop can attack the queen"]
          },
          {
            id: 2,
            fen: "r3k2r/ppp2ppp/8/3q4/3B4/2N5/PPP2PPP/R3K2R w KQkq - 0 1",
            instruction: "Create a discovered check",
            solution: { from: "c3", to: "b5" },
            alternativeSolutions: [
              { from: "c3", to: "e4" },
              { from: "c3", to: "d5" }
            ],
            explanation: "Moving the knight gives check from the bishop! The king must move.",
            hints: ["Move the knight to reveal a check", "Any knight move creates discovered check"]
          },
          {
            id: 3,
            fen: "rnb1k2r/pppp1ppp/5n2/4p3/1b2P3/3B1N2/PPPP1PPP/RNBQK2R w KQkq - 0 1",
            instruction: "Find the double check",
            solution: { from: "f3", to: "g5" },
            explanation: "Ng5 gives check AND reveals check from the bishop on d3. Black must move the king!",
            hints: ["Both your knight and bishop can check", "Move the knight to g5"]
          },
          {
            id: 4,
            fen: "r1bqkb1r/pppp1ppp/2n5/4p3/3nP3/3B4/PPPP1PPP/RNBQK1NR w KQkq - 0 1",
            instruction: "Use discovered attack to win the knight",
            solution: { from: "d3", to: "b5" },
            explanation: "Bb5 pins the knight to the king and attacks it. The knight cannot escape!",
            hints: ["Move your bishop to attack the knight", "The black king is on e8"]
          },
          {
            id: 5,
            fen: "r2qk2r/ppp2ppp/2n5/3b4/3P4/2N1B3/PPP2PPP/R2QK2R w KQkq - 0 1",
            instruction: "Create a discovered attack on the black queen",
            solution: { from: "c3", to: "b5" },
            explanation: "Nb5 attacks c7 and discovers an attack on the d5 bishop!",
            hints: ["Move your knight to create multiple threats", "Your bishop on e3 is hidden"]
          }
        ]
      }
    ]
  },
  {
    id: 6,
    title: "Tactical Patterns - Removal of Defender",
    icon: "🛡️",
    category: "tactics",
    lessons: [
      {
        id: "removal-intro",
        title: "What is Removal of Defender?",
        theory: `Removal of the defender is a tactic where you eliminate or deflect a piece that's protecting another piece or square.
        
Key Points:
• Capture the defender, then capture the undefended piece
• Force the defender to move away
• Often involves sacrifices
• Very common in tactical combinations
• Look for overloaded pieces (defending multiple things)

Methods:
• Direct Capture: Take the defending piece
• Deflection: Force defender to leave its post
• Decoy: Lure defender away
• Overloading: Give defender too many jobs`,
        practicalExercises: [
          {
            id: 1,
            fen: "r1bqk2r/pppp1ppp/2n5/4p3/1bB1P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 0 1",
            instruction: "Remove the defender of the f7 pawn",
            solution: { from: "c4", to: "f7" },
            explanation: "Bxf7+ removes the defender and gives check. After Kxf7, you've won a pawn with tempo!",
            hints: ["The f7 pawn is defended by the king", "Capture with check"]
          },
          {
            id: 2,
            fen: "r1bq1rk1/ppp2ppp/2n5/3p4/3P4/2N1B3/PPP2PPP/R2Q1RK1 w - - 0 1",
            instruction: "Remove the knight defending d5, then capture the pawn",
            solution: { from: "c3", to: "d5" },
            explanation: "Nxd5 removes the defender. After recapture, you've improved your position!",
            hints: ["Capture the knight on c6", "Simplify the position"]
          },
          {
            id: 3,
            fen: "r2q1rk1/ppp2ppp/2n5/3N4/3P4/8/PPP2PPP/R2Q1RK1 w - - 0 1",
            instruction: "Remove the defender and win the queen",
            solution: { from: "d5", to: "f6" },
            explanation: "Nxf6+ removes the defender with check. After gxf6, Qxd8 wins the queen!",
            hints: ["Sacrifice your knight with check", "The queen will be undefended"]
          },
          {
            id: 4,
            fen: "r1bqk2r/ppp2ppp/2n5/3p4/1b1P4/2N1BN2/PPP2PPP/R2QKB1R w KQkq - 0 1",
            instruction: "Remove the bishop and win the knight",
            solution: { from: "e3", to: "b4" },
            nextMove: { from: "c3", to: "d5" },
            explanation: "After Bxb4, the knight on c6 is no longer defended by the bishop!",
            hints: ["Capture the bishop", "Then capture the knight"]
          },
          {
            id: 5,
            fen: "r2q1rk1/ppp1bppp/2n5/3p4/3P1B2/2N5/PPP2PPP/R2Q1RK1 w - - 0 1",
            instruction: "Deflect the bishop and win material",
            solution: { from: "f4", to: "h6" },
            explanation: "Bh6 attacks g7. If Bxh6, the bishop no longer defends d5. If g6, you've weakened the king!",
            hints: ["Attack something the bishop defends", "Create multiple threats"]
          }
        ]
      }
    ]
  },
  {
    id: 7,
    title: "Tactical Patterns - Back Rank Mate",
    icon: "🎭",
    category: "tactics",
    lessons: [
      {
        id: "backrank-intro",
        title: "What is Back Rank Mate?",
        theory: `A back rank mate occurs when a king is trapped on its own back rank by its own pieces and gets checkmated.
        
Key Points:
• King trapped by its own pawns
• Attacking rook or queen delivers checkmate
• One of the most common tactical patterns
• Always consider when enemy king lacks escape squares
• Defense: Give king "luft" (escape square)

Prevention:
• Move a pawn in front of king (h3, g3, etc.)
• Keep pieces defending back rank
• Be aware when exchanging defensive pieces

Attack:
• Look for opportunities when rooks are on 7th/8th rank
• Sacrifice to access back rank
• Coordinate rook and queen for mate threats`,
        practicalExercises: [
          {
            id: 1,
            fen: "6k1/5ppp/8/8/8/8/5PPP/5RK1 w - - 0 1",
            instruction: "Deliver back rank checkmate",
            solution: { from: "f1", to: "f8" },
            explanation: "Rf8# is checkmate! The black king has no escape squares.",
            hints: ["Move your rook to the 8th rank", "The black king is trapped"]
          },
          {
            id: 2,
            fen: "r4rk1/5ppp/8/8/8/8/5PPP/4RRK1 w - - 0 1",
            instruction: "Win the exchange with a back rank threat",
            solution: { from: "e1", to: "e8" },
            explanation: "Re8 threatens back rank mate! Black must give up the rook to prevent mate.",
            hints: ["Threaten back rank checkmate", "Black's rook must defend"]
          },
          {
            id: 3,
            fen: "2r3k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
            instruction: "Trade rooks and threaten back rank mate",
            solution: { from: "d1", to: "d8" },
            explanation: "Rd8+ forces Rxd8, then you have back rank mate threats. If Rxd8, then you need another rook!",
            hints: ["Trade rooks on the 8th rank", "Create back rank threats"]
          },
          {
            id: 4,
            fen: "6k1/5ppp/8/8/8/8/r4PPP/5RK1 w - - 0 1",
            instruction: "Defend against back rank mate threat",
            solution: { from: "g2", to: "g3" },
            alternativeSolutions: [{ from: "h2", to: "h3" }],
            explanation: "Creating an escape square for the king prevents back rank mate!",
            hints: ["Give your king an escape square", "Move a pawn forward"]
          },
          {
            id: 5,
            fen: "2rq2k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1",
            instruction: "Force a winning position with back rank tactics",
            solution: { from: "e1", to: "e8" },
            explanation: "Re8+ forces Qxe8 (or Rxe8), then Qd5 leads to back rank mate threats!",
            hints: ["Sacrifice your rook", "The queen will finish the job"]
          }
        ]
      }
    ]
  },
  {
    id: 8,
    title: "Chess Strategy - Opening Principles",
    icon: "🏁",
    category: "strategy",
    lessons: [
      {
        id: "opening-principles",
        title: "Opening Principles",
        theory: `The opening sets the foundation for the entire game. Follow these principles:
        
1. Control the Center:
   • Occupy center with pawns (e4, d4, e5, d5)
   • Control center with pieces
   • Center control = more space and options

2. Develop Your Pieces:
   • Knights before bishops
   • Don't move the same piece twice
   • Develop with threats when possible

3. King Safety:
   • Castle early (usually within first 10 moves)
   • Don't weaken pawn structure around king
   • Keep pieces defending king

4. Don't Move Pawns Unnecessarily:
   • Every pawn move creates weaknesses
   • Move pawns to control center or develop pieces
   • Don't attack too early without development

5. Connect Your Rooks:
   • Develop minor pieces first
   • Castle to connect rooks
   • Rooks work best on open files`,
        practicalExercises: [
          {
            id: 1,
            fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
            instruction: "Make a strong opening move controlling the center",
            solution: { from: "e2", to: "e4" },
            alternativeSolutions: [{ from: "d2", to: "d4" }],
            explanation: "e4 and d4 are the two best opening moves, controlling the center!",
            hints: ["Control the center with a pawn", "Move the e or d pawn"]
          },
          {
            id: 2,
            fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
            instruction: "Respond to e4 by controlling the center",
            solution: { from: "e7", to: "e5" },
            alternativeSolutions: [
              { from: "c7", to: "c5" },
              { from: "e7", to: "e6" }
            ],
            explanation: "e5 directly opposes white's center. c5 and e6 are also good!",
            hints: ["Challenge the center", "Move a central pawn"]
          },
          {
            id: 3,
            fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1",
            instruction: "Develop a piece to attack the e5 pawn",
            solution: { from: "g1", to: "f3" },
            explanation: "Nf3 develops a piece and attacks e5. Knights before bishops!",
            hints: ["Develop your knight", "Knights should develop before bishops"]
          },
          {
            id: 4,
            fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1",
            instruction: "Develop your bishop and prepare to castle",
            solution: { from: "f1", to: "c4" },
            alternativeSolutions: [{ from: "f1", to: "b5" }],
            explanation: "Bc4 or Bb5 develops the bishop and prepares castling!",
            hints: ["Develop your bishop", "Prepare to castle kingside"]
          },
          {
            id: 5,
            fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1",
            instruction: "Complete your development by castling",
            solution: { from: "e1", to: "g1" },
            explanation: "Castling kingside makes your king safe and connects your rooks!",
            hints: ["Make your king safe", "Castle kingside"]
          }
        ]
      }
    ]
  }
];

export const getCategoryIcon = (category) => {
  const icons = {
    basics: "♟️",
    tactics: "⚔️",
    strategy: "🎯",
    endgame: "👑"
  };
  return icons[category] || "📚";
};

export const getCategoryColor = (category) => {
  const colors = {
    basics: "#4CAF50",
    tactics: "#F44336",
    strategy: "#2196F3",
    endgame: "#FF9800"
  };
  return colors[category] || "#9E9E9E";
};
