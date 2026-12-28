import { assetPath } from "@/lib/assets";

export type SkillTier = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export type BotStyleBias =
  | "forgiving"
  | "aggressive"
  | "defensive"
  | "positional"
  | "tactical"
  | "balanced"
  | "grandmaster";

export interface BotProfile {
  id: string;
  name: string;
  title: string;
  rating: number;
  tier: SkillTier;
  personality: string;
  playingStyle: string;
  avatar: string;
  bio: string;
  greeting: string;
  engine: {
    skillLevel: number;
    depth: number;
    moveTimeMs: number;
    multiPv: number;
    styleBias: BotStyleBias;
  };
}

export const AI_BOTS: BotProfile[] = [
  {
    id: "clara",
    name: "Clara Vance",
    title: "Club Hostess",
    rating: 600,
    tier: "Beginner",
    personality: "Beginner-Friendly",
    playingStyle: "Natural, forgiving development with gentle tactical oversights.",
    avatar: assetPath("/images/bots/clara.jpg"),
    bio: "A warm-hearted club regular who loves teaching newcomers the rhythm of the board. Clara develops naturally and leaves occasional openings for you to spot.",
    greeting: "Take your time—every grandmaster started with their very first pawn push.",
    engine: {
      skillLevel: 1,
      depth: 4,
      moveTimeMs: 350,
      multiPv: 5,
      styleBias: "forgiving",
    },
  },
  {
    id: "viktor",
    name: "Viktor Volkov",
    title: "The Tactician of St. Petersburg",
    rating: 1100,
    tier: "Intermediate",
    personality: "Aggressive Attacker",
    playingStyle: "Gambits, early queen sorties, and relentless king-side pressure.",
    avatar: assetPath("/images/bots/viktor.jpg"),
    bio: "Impatient with quiet maneuvers, Viktor seeks open files and sacrifices at the first opportunity. Guard your king carefully when he sits across the walnut board.",
    greeting: "A quiet game is a wasted evening. Let us see how well you defend.",
    engine: {
      skillLevel: 5,
      depth: 7,
      moveTimeMs: 450,
      multiPv: 4,
      styleBias: "aggressive",
    },
  },
  {
    id: "eleanor",
    name: "Eleanor Sterling",
    title: "The Iron Bastion",
    rating: 1350,
    tier: "Intermediate",
    personality: "Defensive",
    playingStyle: "Rock-solid pawn structures, early castling, and patient prophylaxis.",
    avatar: assetPath("/images/bots/eleanor.jpg"),
    bio: "A meticulous London club veteran who rarely concedes a weakness. Eleanor neutralizes premature attacks and waits for you to overextend.",
    greeting: "Patience is the quietest weapon in chess. Show me your plan.",
    engine: {
      skillLevel: 8,
      depth: 9,
      moveTimeMs: 550,
      multiPv: 4,
      styleBias: "defensive",
    },
  },
  {
    id: "arthur",
    name: "Arthur Pendelton",
    title: "Senior Strategist",
    rating: 1600,
    tier: "Advanced",
    personality: "Positional Strategist",
    playingStyle: "Center control, knight outposts, and disciplined endgame technique.",
    avatar: assetPath("/images/bots/arthur.jpg"),
    bio: "Arthur has spent forty years studying classical masters. He accumulates tiny structural advantages until the endgame feels effortless.",
    greeting: "A weak square in the middlegame is a debt paid in the endgame.",
    engine: {
      skillLevel: 11,
      depth: 11,
      moveTimeMs: 650,
      multiPv: 3,
      styleBias: "positional",
    },
  },
  {
    id: "mateo",
    name: "Mateo Navarro",
    title: "Madrid Combinationist",
    rating: 1850,
    tier: "Advanced",
    personality: "Tactical Specialist",
    playingStyle: "Sharp forcing lines, pins, skewers, and dynamic piece activity.",
    avatar: assetPath("/images/bots/mateo.jpg"),
    bio: "Brilliant in complex middlegames, Mateo thrives when the board is on fire. One careless move allows him to unleash a decisive tactical sequence.",
    greeting: "Tactics flow from a superior position—watch your diagonals.",
    engine: {
      skillLevel: 14,
      depth: 12,
      moveTimeMs: 750,
      multiPv: 3,
      styleBias: "tactical",
    },
  },
  {
    id: "sofia",
    name: "Sofia Lindqvist",
    title: "Nordic Master",
    rating: 2100,
    tier: "Expert",
    personality: "Strong Balanced",
    playingStyle: "Universal master-level play balancing sharp calculation and calm endgame precision.",
    avatar: assetPath("/images/bots/sofia.jpg"),
    bio: "Composed and adaptable, Sofia switches seamlessly between tactical calculation and quiet positional squeezing. A true test of complete chess understanding.",
    greeting: "I adapt to whatever the position demands. Good luck.",
    engine: {
      skillLevel: 17,
      depth: 14,
      moveTimeMs: 900,
      multiPv: 2,
      styleBias: "balanced",
    },
  },
  {
    id: "konstantin",
    name: "GM Konstantin",
    title: "Club Grandmaster",
    rating: 2600,
    tier: "Expert",
    personality: "Expert Grandmaster",
    playingStyle: "Relentless Stockfish precision across opening, middlegame, and endgame.",
    avatar: assetPath("/images/bots/konstantin.jpg"),
    bio: "The reigning patriarch of the CHECKMATE salon. Konstantin plays with near-full Stockfish strength, punishing the slightest inaccuracy.",
    greeting: "Sit down. Every move from here will be tested.",
    engine: {
      skillLevel: 20,
      depth: 16,
      moveTimeMs: 1100,
      multiPv: 1,
      styleBias: "grandmaster",
    },
  },
];

export function getBotById(id: string | null | undefined): BotProfile {
  return AI_BOTS.find((b) => b.id === id) ?? AI_BOTS[0];
}
