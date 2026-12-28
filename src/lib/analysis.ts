import { Chess } from "chess.js";
import type { EngineAnalysisResult } from "./stockfish";

export type MoveClassification =
  | "Brilliant"
  | "Best"
  | "Good"
  | "Mistake"
  | "Blunder";

export interface AnalyzedMove {
  plyIndex: number; // 1-based index into fens
  san: string;
  uci: string;
  isWhite: boolean;
  evalLabel: string;
  cpLoss: number;
  classification: MoveClassification;
  bestMoveSan: string;
}

export interface SideSummary {
  accuracy: number;
  counts: Record<MoveClassification, number>;
}

export interface FullGameAnalysis {
  moves: AnalyzedMove[];
  white: SideSummary;
  black: SideSummary;
}

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

function materialForSide(fen: string, color: "w" | "b"): number {
  const chess = new Chess(fen);
  let total = 0;
  for (const row of chess.board()) {
    for (const sq of row) {
      if (sq && sq.color === color) {
        total += PIECE_VALUES[sq.type] ?? 0;
      }
    }
  }
  return total;
}

/**
 * Converts a White-relative engine evaluation (and optional mateIn)
 * into a bounded centipawn score from the moving player's perspective.
 */
export function toPlayerPerspectiveCp(
  evalCp: number,
  mateIn: number | null,
  isWhite: boolean,
  isCheckmateDelivered = false
): number {
  let whiteScore = evalCp;

  if (isCheckmateDelivered) {
    whiteScore = isWhite ? 10000 : -10000;
  } else if (mateIn !== null) {
    if (mateIn === 0) {
      whiteScore = isWhite ? 10000 : -10000;
    } else {
      whiteScore =
        mateIn > 0 ? 10000 - mateIn * 15 : -10000 - mateIn * 15;
    }
  }

  // Clamp extreme non-mate scores so single huge swings don't distort accuracy
  const boundedWhite = Math.max(-10000, Math.min(10000, whiteScore));
  return isWhite ? boundedWhite : -boundedWhite;
}

export function formatEvalLabel(res: EngineAnalysisResult): string {
  if (res.mateIn !== null) {
    if (res.mateIn === 0) return "#";
    return `M${Math.abs(res.mateIn)}`;
  }
  const pawns = (res.evalCp / 100).toFixed(1);
  return res.evalCp > 0 ? `+${pawns}` : pawns;
}

export function classifyEvaluatedMove(params: {
  plyIndex: number;
  san: string;
  uci: string;
  isWhite: boolean;
  fenBefore: string;
  fenAfter: string;
  evalBefore: EngineAnalysisResult;
  evalAfter: EngineAnalysisResult;
}): AnalyzedMove {
  const {
    plyIndex,
    san,
    uci,
    isWhite,
    fenBefore,
    fenAfter,
    evalBefore,
    evalAfter,
  } = params;

  const afterGame = new Chess(fenAfter);
  const deliveredMate = afterGame.isCheckmate();

  const scoreBefore = toPlayerPerspectiveCp(
    evalBefore.evalCp,
    evalBefore.mateIn,
    isWhite,
    false
  );
  const scoreAfter = toPlayerPerspectiveCp(
    evalAfter.evalCp,
    evalAfter.mateIn,
    isWhite,
    deliveredMate
  );

  // Cap single-move cpLoss at 600 for accuracy stability
  const rawLoss = Math.max(0, scoreBefore - scoreAfter);
  const cpLoss = Math.min(600, rawLoss);

  // Detect material sacrifice for Brilliant move identification
  const colorCode = isWhite ? "w" : "b";
  const oppCode = isWhite ? "b" : "w";
  const netMatBefore =
    materialForSide(fenBefore, colorCode) - materialForSide(fenBefore, oppCode);
  const netMatAfter =
    materialForSide(fenAfter, colorCode) - materialForSide(fenAfter, oppCode);
  const isMaterialSacrifice = netMatAfter <= netMatBefore - 150;

  const matchesBest =
    Boolean(evalBefore.bestMoveUci) && uci === evalBefore.bestMoveUci;

  let classification: MoveClassification;
  if (
    (matchesBest || cpLoss <= 12) &&
    isMaterialSacrifice &&
    (scoreAfter >= 100 || deliveredMate || (evalAfter.mateIn !== null && (isWhite ? evalAfter.mateIn > 0 : evalAfter.mateIn < 0)))
  ) {
    classification = "Brilliant";
  } else if (matchesBest || cpLoss <= 15) {
    classification = "Best";
  } else if (cpLoss <= 55) {
    classification = "Good";
  } else if (cpLoss <= 150) {
    classification = "Mistake";
  } else {
    classification = "Blunder";
  }

  return {
    plyIndex,
    san,
    uci,
    isWhite,
    evalLabel: deliveredMate ? "#" : formatEvalLabel(evalAfter),
    cpLoss,
    classification,
    bestMoveSan: evalBefore.bestMoveSan || evalBefore.bestMoveUci,
  };
}

export function summarizeFullGame(moves: AnalyzedMove[]): FullGameAnalysis {
  const buildSide = (isWhite: boolean): SideSummary => {
    const sideMoves = moves.filter((m) => m.isWhite === isWhite);
    const counts: Record<MoveClassification, number> = {
      Brilliant: 0,
      Best: 0,
      Good: 0,
      Mistake: 0,
      Blunder: 0,
    };

    if (sideMoves.length === 0) {
      return { accuracy: 100, counts };
    }

    let totalLoss = 0;
    for (const m of sideMoves) {
      counts[m.classification]++;
      totalLoss += m.cpLoss;
    }

    const avgLoss = totalLoss / sideMoves.length;
    const accuracy = Math.round(
      Math.max(0, Math.min(100, 100 * Math.exp(-0.0035 * avgLoss)))
    );

    return { accuracy, counts };
  };

  return {
    moves,
    white: buildSide(true),
    black: buildSide(false),
  };
}
