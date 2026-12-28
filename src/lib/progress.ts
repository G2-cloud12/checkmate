export interface RecordedGame {
  id: string;
  botId: string;
  botName: string;
  botRating: number;
  playerColor: "white" | "black";
  result: "win" | "loss" | "draw";
  reason: string;
  pgn: string;
  movesCount: number;
  playedAt: string;
}

export interface PlayerProgress {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  defeatedBotIds: string[];
  solvedPuzzleIds: string[];
  completedLessonIds: string[];
  puzzleStreak: number;
  recentGames: RecordedGame[];
}

const STORAGE_KEY = "checkmate_club_progress_v1";
const LAST_GAME_PGN_KEY = "checkmate_last_analysis_pgn";

const DEFAULT_PROGRESS: PlayerProgress = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  defeatedBotIds: [],
  solvedPuzzleIds: [],
  completedLessonIds: [],
  puzzleStreak: 0,
  recentGames: [],
};

export function loadProgress(): PlayerProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(next: PlayerProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordCompletedGame(game: Omit<RecordedGame, "id" | "playedAt">): PlayerProgress {
  const current = loadProgress();
  const entry: RecordedGame = {
    ...game,
    id: `game_${Date.now()}`,
    playedAt: new Date().toISOString(),
  };

  const defeated = new Set(current.defeatedBotIds);
  if (game.result === "win") {
    defeated.add(game.botId);
  }

  const next: PlayerProgress = {
    ...current,
    gamesPlayed: current.gamesPlayed + 1,
    wins: current.wins + (game.result === "win" ? 1 : 0),
    losses: current.losses + (game.result === "loss" ? 1 : 0),
    draws: current.draws + (game.result === "draw" ? 1 : 0),
    defeatedBotIds: Array.from(defeated),
    recentGames: [entry, ...current.recentGames].slice(0, 12),
  };

  saveProgress(next);
  setAnalysisPgn(game.pgn);
  return next;
}

export function recordPuzzleSolved(puzzleId: string): PlayerProgress {
  const current = loadProgress();
  const solved = new Set(current.solvedPuzzleIds);
  const isNew = !solved.has(puzzleId);
  solved.add(puzzleId);

  const next: PlayerProgress = {
    ...current,
    solvedPuzzleIds: Array.from(solved),
    puzzleStreak: isNew ? current.puzzleStreak + 1 : current.puzzleStreak,
  };
  saveProgress(next);
  return next;
}

export function recordLessonCompleted(lessonId: string): PlayerProgress {
  const current = loadProgress();
  const completed = new Set(current.completedLessonIds);
  completed.add(lessonId);

  const next: PlayerProgress = {
    ...current,
    completedLessonIds: Array.from(completed),
  };
  saveProgress(next);
  return next;
}

export function setAnalysisPgn(pgn: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_GAME_PGN_KEY, pgn);
  } catch {
    // Ignore
  }
}

export function getAnalysisPgn(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_GAME_PGN_KEY);
  } catch {
    return null;
  }
}
