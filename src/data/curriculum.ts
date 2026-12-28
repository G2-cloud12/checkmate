import type { SkillTier } from "./bots";

export interface LessonItem {
  id: string;
  tier: SkillTier;
  category: string;
  title: string;
  summary: string;
  instruction: string;
  fen: string;
  targetMove: { from: string; to: string };
  explanation: string;
}

export interface PuzzleItem {
  id: string;
  title: string;
  tier: SkillTier;
  theme: string;
  isDaily?: boolean;
  fen: string;
  solutionSan: string[];
  hintSquare: string;
  description: string;
  explanation: string;
}

export const LESSONS: LessonItem[] = [
  // BEGINNER (4)
  {
    id: "beg-1",
    tier: "Beginner",
    category: "Piece Movement",
    title: "The Knight's Leap",
    summary: "Master how the knight jumps in an L-shape over other pieces.",
    instruction: "Move the White knight from g1 to f3 to control the center.",
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1",
    targetMove: { from: "g1", to: "f3" },
    explanation:
      "Knights are strongest near the center of the board. Developing to f3 attacks e5 and prepares kingside castling.",
  },
  {
    id: "beg-2",
    tier: "Beginner",
    category: "Checkmate Basics",
    title: "Back-Rank Checkmate",
    summary: "Deliver checkmate when the enemy king is trapped behind its pawns.",
    instruction: "Play Re8# to deliver a classic back-rank checkmate.",
    fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
    targetMove: { from: "e1", to: "e8" },
    explanation:
      "Because Black's pawns on f7, g7, and h7 block the king's escape, the rook on e8 delivers immediate checkmate.",
  },
  {
    id: "beg-3",
    tier: "Beginner",
    category: "Special Rules",
    title: "Kingside Castling",
    summary: "Tuck your king to safety and activate your rook in a single move.",
    instruction: "Move your king from e1 to g1 to castle kingside.",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    targetMove: { from: "e1", to: "g1" },
    explanation:
      "Castling moves the king two squares toward the rook and jumps the rook over to f1, connecting your back rank.",
  },
  {
    id: "beg-4",
    tier: "Beginner",
    category: "Special Rules",
    title: "En Passant Capture",
    summary: "Capture an enemy pawn that just jumped two squares past yours.",
    instruction: "Capture the Black d5 pawn en passant by moving e5 to d6.",
    fen: "rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3",
    targetMove: { from: "e5", to: "d6" },
    explanation:
      "En passant allows a pawn on the 5th rank to capture an adjacent enemy pawn that just advanced two squares, as if it had moved only one.",
  },

  // INTERMEDIATE (4)
  {
    id: "int-1",
    tier: "Intermediate",
    category: "Tactics",
    title: "The Royal Knight Fork",
    summary: "Attack the king and rook simultaneously with a single knight.",
    instruction: "Jump with the knight from d5 to c7 to fork the king and rook.",
    fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1",
    targetMove: { from: "d5", to: "c7" },
    explanation:
      "A knight fork forces the king to move out of check, winning the undefended rook on a8 on the very next turn.",
  },
  {
    id: "int-2",
    tier: "Intermediate",
    category: "Opening Fundamentals",
    title: "Rapid Development & Safety",
    summary: "Connect your rooks and safeguard your king before launching an attack.",
    instruction: "Castle kingside (e1 to g1) to complete your opening setup.",
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    targetMove: { from: "e1", to: "g1" },
    explanation:
      "Castling early protects your king behind three pawns while activating the h1 rook toward the center.",
  },
  {
    id: "int-3",
    tier: "Intermediate",
    category: "Tactics",
    title: "The Ruy Lopez Pin",
    summary: "Pin an enemy defender against their king to exert lasting pressure.",
    instruction: "Move your bishop from f1 to b5 to pin the c6 knight.",
    fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
    targetMove: { from: "f1", to: "b5" },
    explanation:
      "Bb5 pins the c6 knight along the diagonal toward the Black king, indirectly pressuring the e5 pawn.",
  },
  {
    id: "int-4",
    tier: "Intermediate",
    category: "Checkmate Patterns",
    title: "The Ladder Checkmate",
    summary: "Use two rooks together to push the enemy king to the edge of the board.",
    instruction: "Move your rook from a1 to a8 to deliver the ladder checkmate.",
    fen: "6k1/1R6/8/8/8/8/8/R5K1 w - - 0 1",
    targetMove: { from: "a1", to: "a8" },
    explanation:
      "The b7 rook seals off the entire 7th rank, allowing the a1 rook to deliver checkmate on the 8th rank.",
  },

  // ADVANCED (4)
  {
    id: "adv-1",
    tier: "Advanced",
    category: "Middlegame Strategy",
    title: "The Outpost Knight",
    summary: "Plant a knight on a permanent square that enemy pawns cannot attack.",
    instruction: "Anchor the knight from c3 to d5, a commanding central outpost.",
    fen: "r2q1rk1/pp2bppp/2n1pn2/2pp4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 10",
    targetMove: { from: "c3", to: "d5" },
    explanation:
      "From d5, the knight radiates pressure across the kingside and queenside, restricting Black's minor pieces.",
  },
  {
    id: "adv-2",
    tier: "Advanced",
    category: "Endgame Studies",
    title: "Rook Behind the Passed Pawn",
    summary: "Place your rook behind your passed pawn to support its advance.",
    instruction: "Move the rook from d1 to a1 behind your passed a-pawn.",
    fen: "8/8/8/8/P7/6k1/8/3R2K1 w - - 0 1",
    targetMove: { from: "d1", to: "a1" },
    explanation:
      "Tarrasch's Rule: rooks belong behind passed pawns—yours or your opponent's—so their scope grows as the pawn advances.",
  },
  {
    id: "adv-3",
    tier: "Advanced",
    category: "Opening Preparation",
    title: "The Greek Gift Sacrifice",
    summary: "Sacrifice your bishop on h7 to expose a castled king.",
    instruction: "Play Bxh7+ (d3 to h7) to shatter Black's kingside shelter.",
    fen: "r1bq1rk1/pppn1ppp/4pn2/3p4/1b1P4/2NBPN2/PP3PPP/R1BQK2R w KQ - 0 8",
    targetMove: { from: "d3", to: "h7" },
    explanation:
      "After Bxh7+ Kxh7, White follows with Ng5+ and Qh5, launching a classic mating attack.",
  },
  {
    id: "adv-4",
    tier: "Advanced",
    category: "Tactics",
    title: "Discovered Attack on the Queen",
    summary: "Move a blocking piece with check to uncover an attack on a high-value target.",
    instruction: "Play Bxh7+ (e4 to h7) to win the Black queen on e7.",
    fen: "6k1/4qppp/8/8/4B3/8/8/4R1K1 w - - 0 1",
    targetMove: { from: "e4", to: "h7" },
    explanation:
      "Bxh7+ gives check while clearing the e-file so your e1 rook captures the Black queen on the next turn.",
  },

  // EXPERT (4)
  {
    id: "exp-1",
    tier: "Expert",
    category: "Complex Endgames",
    title: "Key Squares & Opposition",
    summary: "Use king opposition to escort a pawn to promotion.",
    instruction: "Advance your king from d4 to d5 to seize direct opposition.",
    fen: "8/3k4/8/8/3KP3/8/8/8 w - - 0 1",
    targetMove: { from: "d4", to: "d5" },
    explanation:
      "By stepping to d5, White seizes the key squares in front of the pawn and forces the Black king to give way.",
  },
  {
    id: "exp-2",
    tier: "Expert",
    category: "Calculation",
    title: "Smothered Mate Motif",
    summary: "Coordinate queen and knight to trap the king inside its own pieces.",
    instruction: "Play Nf7+ (g5 to f7) to begin the classic smothered mate sequence.",
    fen: "5r1k/6pp/8/6N1/8/1Q6/8/6K1 w - - 0 1",
    targetMove: { from: "g5", to: "f7" },
    explanation:
      "Nf7+ forces Kg8, setting up Nh6+ (double check) and Qg8+ Rxg8 Nf7#—one of chess's most celebrated finishes.",
  },
  {
    id: "exp-3",
    tier: "Expert",
    category: "Endgame Studies",
    title: "Rook & Pawn Cutoff",
    summary: "Stop a dangerous passed a-pawn by delivering checkmate with your rook.",
    instruction: "Play Rc3# (c1 to c3) to deliver an unexpected mating finish.",
    fen: "8/8/8/8/8/k7/p7/K1R5 w - - 0 1",
    targetMove: { from: "c1", to: "c3" },
    explanation:
      "Even though Black threatens to promote on a1, Rc3# uses the White king on a1 to cover b2 and deliver instant mate.",
  },
  {
    id: "exp-4",
    tier: "Expert",
    category: "Calculation",
    title: "Boden's Diagonal Mate",
    summary: "Use crisscrossing bishops to checkmate a queenside-castled king.",
    instruction: "Play Ba6# (f1 to a6) to seal the mating net.",
    fen: "2kr4/p1p5/2n5/8/8/8/PPP5/2K2B2 w - - 0 1",
    targetMove: { from: "f1", to: "a6" },
    explanation:
      "Boden's Mate: the bishop on a6 delivers mate because Black's own rook on d8 and pawns on c7/a7 block every escape.",
  },
];

export const PUZZLES: PuzzleItem[] = [
  {
    id: "daily-1",
    title: "Daily Challenge: Back-Rank Precision",
    tier: "Intermediate",
    theme: "Back-Rank Mate",
    isDaily: true,
    fen: "6k1/5ppp/8/8/8/2Q5/5PPP/3R2K1 w - - 0 1",
    solutionSan: ["Rd8#"],
    hintSquare: "d1",
    description:
      "White to move and find the cleanest finishing blow on the back rank.",
    explanation:
      "Rd8# uses the unguarded 8th rank while Black's pawns on f7, g7, and h7 block the king's escape.",
  },
  {
    id: "puz-2",
    title: "Arabian Checkmate",
    tier: "Beginner",
    theme: "Rook & Knight Mate",
    fen: "7k/8/5N2/8/8/8/8/6KR w - - 0 1",
    solutionSan: ["Rh7#"],
    hintSquare: "h1",
    description:
      "The knight on f6 covers g8 and defends h7. Move your rook to deliver checkmate in one move.",
    explanation:
      "The rook and knight form a self-sustaining mating net: the knight protects h7 and takes away g8.",
  },
  {
    id: "puz-3",
    title: "Scholar's Strike",
    tier: "Beginner",
    theme: "Checkmate in 1",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
    solutionSan: ["Qxf7#"],
    hintSquare: "h5",
    description:
      "Black neglected the f7 square. Deliver immediate checkmate.",
    explanation:
      "Protected by the c4 bishop, Qxf7# attacks the king directly with no legal escape.",
  },
  {
    id: "puz-4",
    title: "Fool's Mate Pattern",
    tier: "Beginner",
    theme: "Diagonal Mate",
    fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
    solutionSan: ["Qh4#"],
    hintSquare: "d8",
    description:
      "Black to move. Punish White's weakened kingside diagonal immediately.",
    explanation:
      "Advancing the f- and g-pawns opens the e1-h4 diagonal for Qh4#.",
  },
  {
    id: "puz-5",
    title: "Knight Fork on c7",
    tier: "Beginner",
    theme: "Fork",
    fen: "r3k2r/ppp2ppp/8/3N4/8/8/PPP2PPP/R3K2R w KQkq - 0 1",
    solutionSan: ["Nxc7+"],
    hintSquare: "d5",
    description:
      "Find the forcing knight jump that attacks both the king and the a8 rook.",
    explanation:
      "Nxc7+ wins a pawn with check and forks the rook on a8.",
  },
  {
    id: "puz-6",
    title: "Bishop Skewer",
    tier: "Intermediate",
    theme: "Skewer",
    fen: "4k3/8/8/1q6/8/8/4B3/4K3 w - - 0 1",
    solutionSan: ["Bxb5+"],
    hintSquare: "e2",
    description:
      "Win material immediately using a diagonal check and capture.",
    explanation:
      "Bxb5+ captures the queen with check, leaving Black no time to counterattack.",
  },
  {
    id: "puz-7",
    title: "Back-Rank Deflection (2 Moves)",
    tier: "Intermediate",
    theme: "Deflection · Multi-Move",
    fen: "3r2k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
    solutionSan: ["Qe8+", "Rxe8", "Rxe8#"],
    hintSquare: "e2",
    description:
      "Black's rook on d8 defends the back rank. Sacrifice to deflect it and deliver checkmate.",
    explanation:
      "1. Qe8+ forces 1... Rxe8, removing the sole defender of e8 so 2. Rxe8# delivers checkmate.",
  },
  {
    id: "puz-8",
    title: "Decoy & Mate (2 Moves)",
    tier: "Intermediate",
    theme: "Decoy · Multi-Move",
    fen: "6k1/5p1p/6p1/8/8/8/3Q2PP/4R1K1 w - - 0 1",
    solutionSan: ["Re8+", "Kg7", "Qd4+"],
    hintSquare: "e1",
    description:
      "Drive the Black king onto an exposed diagonal with a forcing rook check.",
    explanation:
      "1. Re8+ forces 1... Kg7, walking into 2. Qd4+ which seizes the long diagonal.",
  },
  {
    id: "puz-9",
    title: "Queen & Knight Harmony",
    tier: "Advanced",
    theme: "Tactical Strike",
    fen: "r1b2rk1/pppp1ppp/8/4N3/2B1n3/8/PPPP1PPP/R1BQK2R w KQ - 0 1",
    solutionSan: ["Bxf7+"],
    hintSquare: "c4",
    description:
      "Target the vulnerable f7 square to disrupt Black's king safety.",
    explanation:
      "Bxf7+ strips the king's shelter and forces Rxf7 or Kh8, seizing the initiative.",
  },
  {
    id: "puz-10",
    title: "Anastasia's Mate (2 Moves)",
    tier: "Advanced",
    theme: "Sacrifice · Multi-Move",
    fen: "5rk1/4N1pp/8/8/8/8/7R/3Q2K1 w - - 0 1",
    solutionSan: ["Rxh7+", "Kxh7", "Qh5#"],
    hintSquare: "h2",
    description:
      "Sacrifice the rook on h7 to drag the Black king into a mating net.",
    explanation:
      "1. Rxh7+ Kxh7 clears the h-file for 2. Qh5#, while the knight on e7 seals off g8 and g6.",
  },
  {
    id: "puz-11",
    title: "Back-Rank Opera Finish",
    tier: "Advanced",
    theme: "Back-Rank Mate",
    fen: "3r1k2/4nppp/8/4B3/8/8/5PPP/3R2K1 w - - 0 1",
    solutionSan: ["Rxd8#"],
    hintSquare: "d1",
    description:
      "Deliver checkmate on the back rank with your rook.",
    explanation:
      "The e5 bishop covers f6 and d6 while Rxd8# delivers immediate back-rank checkmate.",
  },
  {
    id: "puz-12",
    title: "Knight & Queen Double Attack (2 Moves)",
    tier: "Advanced",
    theme: "Fork · Multi-Move",
    fen: "6k1/5p1p/6p1/8/6N1/8/5Q2/6K1 w - - 0 1",
    solutionSan: ["Nh6+", "Kg7", "Qxf7+"],
    hintSquare: "g4",
    description:
      "Use a forcing knight check to expose the f7 pawn and invade.",
    explanation:
      "1. Nh6+ drives the king to g7, allowing 2. Qxf7+ with a decisive kingside attack.",
  },
  {
    id: "puz-13",
    title: "Anastasia's Opening Blow",
    tier: "Expert",
    theme: "Forcing Finish",
    fen: "5rk1/4N1pp/8/8/8/8/7R/6K1 w - - 0 1",
    solutionSan: ["Rxh7+"],
    hintSquare: "h2",
    description:
      "The knight on e7 cuts off the king's escape to g8 and g6. Open the h-file decisively.",
    explanation:
      "Rxh7+ forces the king onto the h-file, where White's pieces dominate.",
  },
  {
    id: "puz-14",
    title: "Classic Smothered Mate (4 Moves)",
    tier: "Expert",
    theme: "Smothered Mate · Multi-Move",
    fen: "5r1k/6pp/8/6N1/8/1Q6/8/6K1 w - - 0 1",
    solutionSan: ["Nf7+", "Kg8", "Nh6+", "Kh8", "Qg8+", "Rxg8", "Nf7#"],
    hintSquare: "g5",
    description:
      "Find the famous 4-move smothered mate sequence using your knight and queen.",
    explanation:
      "After 1. Nf7+ Kg8 2. Nh6+ Kh8, the queen sacrifice 3. Qg8+ forces 3... Rxg8, trapping the king for 4. Nf7#!",
  },
  {
    id: "puz-15",
    title: "Rook & Bishop Trap (2 Moves)",
    tier: "Expert",
    theme: "Mating Net · Multi-Move",
    fen: "6k1/5p1p/6p1/8/8/1B6/5PPP/4R1K1 w - - 0 1",
    solutionSan: ["Re8+", "Kg7", "Re7"],
    hintSquare: "e1",
    description:
      "Seize the 7th rank with tempo to attack the f7 weakness.",
    explanation:
      "1. Re8+ forces 1... Kg7, allowing 2. Re7 to target f7 with both rook and bishop.",
  },
  {
    id: "puz-16",
    title: "Boden's Sacrifice Finish (2 Moves)",
    tier: "Expert",
    theme: "Sacrifice · Multi-Move",
    fen: "2kr4/p1p5/2n5/8/8/2Q5/PPP5/2K2B2 w - - 0 1",
    solutionSan: ["Qxc6", "Rd7", "Ba6+"],
    hintSquare: "c3",
    description:
      "Eliminate the c6 knight and unleash your bishop on the Black king.",
    explanation:
      "1. Qxc6 threatens Qa8# and Ba6+, forcing 1... Rd7 after which 2. Ba6+ wins on the spot.",
  },
];
