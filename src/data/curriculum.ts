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
  // BEGINNER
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
  // INTERMEDIATE
  {
    id: "int-1",
    tier: "Intermediate",
    category: "Tactics",
    title: "The Royal Knight Fork",
    summary: "Attack the king and queen simultaneously with a single knight.",
    instruction: "Jump with the knight to c7 to fork the Black king and rook.",
    fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1",
    targetMove: { from: "d5", to: "c7" },
    explanation:
      "A knight fork forces the king to move out of check, winning the undefended rook on a8 on the very next turn.",
  },
  {
    id: "int-2",
    tier: "Intermediate",
    category: "Opening Fundamentals",
    title: "Seize the Center & Castle",
    summary: "Connect your rooks and tuck your king to safety early.",
    instruction: "Castle kingside (e1 to g1) to safeguard your king.",
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    targetMove: { from: "e1", to: "g1" },
    explanation:
      "Castling early protects your king behind three pawns while activating the h1 rook toward the center.",
  },
  // ADVANCED
  {
    id: "adv-1",
    tier: "Advanced",
    category: "Middlegame Strategy",
    title: "The Outpost Knight",
    summary: "Plant a knight on a permanent square that enemy pawns cannot attack.",
    instruction: "Anchor the knight on d5, a commanding central outpost.",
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
    instruction: "Move the rook to a1 behind your passed a-pawn.",
    fen: "8/8/8/8/P7/6k1/8/3R2K1 w - - 0 1",
    targetMove: { from: "d1", to: "a1" },
    explanation:
      "Tarrasch's Rule: rooks belong behind passed pawns—yours or your opponent's—so their scope grows as the pawn advances.",
  },
  // EXPERT
  {
    id: "exp-1",
    tier: "Expert",
    category: "Complex Endgames",
    title: "Key Squares & Opposition",
    summary: "Use king opposition to escort a pawn to promotion.",
    instruction: "Advance your king to d5 to seize direct opposition.",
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
    instruction: "Play Nf7+ to begin the classic smothered mate sequence.",
    fen: "6rk/6pp/8/6N1/8/8/1Q6/6K1 w - - 0 1",
    targetMove: { from: "g5", to: "f7" },
    explanation:
      "Nf7+ forces Kg8, setting up Nh6++ (double check) and Qg8+ Rxg8 Nf7#—one of chess's most celebrated finishes.",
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
    title: "Bishop Skewer",
    tier: "Intermediate",
    theme: "Skewer",
    fen: "4k3/8/8/1q6/8/8/4B3/4K3 w - - 0 1",
    solutionSan: ["Bxb5+"],
    hintSquare: "e2",
    description:
      "Win material immediately using a diagonal pin and capture.",
    explanation:
      "Bxb5+ captures the queen with check, leaving Black no time to counterattack.",
  },
  {
    id: "puz-4",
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
    id: "puz-5",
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
    id: "puz-6",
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
    id: "puz-7",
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
    id: "puz-8",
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
];
