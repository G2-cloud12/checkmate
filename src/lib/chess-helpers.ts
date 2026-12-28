import type { CSSProperties } from "react";
import { Chess, type Square } from "chess.js";

/**
 * Returns true if moving from `from` to `to` is a legal pawn promotion move.
 */
export function isPromotionMove(
  game: Chess,
  from: string,
  to: string
): boolean {
  const piece = game.get(from as Square);
  if (!piece || piece.type !== "p") return false;

  const isTargetPromotionRank =
    (piece.color === "w" && to[1] === "8") ||
    (piece.color === "b" && to[1] === "1");

  if (!isTargetPromotionRank) return false;

  return game
    .moves({ square: from as Square, verbose: true })
    .some((m) => m.to === to && Boolean(m.promotion));
}

/**
 * Builds consistent walnut-and-gold square highlight styles for any board.
 */
export function buildSquareStyles(
  game: Chess,
  options: {
    selectedSquare?: Square | null;
    lastMove?: { from: string; to: string } | null;
    hintSquare?: string | null;
    extraStyles?: Record<string, CSSProperties>;
  }
): Record<string, CSSProperties> {
  const { selectedSquare, lastMove, hintSquare, extraStyles } = options;
  const styles: Record<string, CSSProperties> = { ...(extraStyles ?? {}) };

  if (lastMove) {
    styles[lastMove.from] = { backgroundColor: "rgba(197, 160, 89, 0.24)" };
    styles[lastMove.to] = { backgroundColor: "rgba(197, 160, 89, 0.34)" };
  }

  if (hintSquare) {
    styles[hintSquare] = { backgroundColor: "rgba(197, 160, 89, 0.48)" };
  }

  if (selectedSquare) {
    styles[selectedSquare] = { backgroundColor: "rgba(197, 160, 89, 0.44)" };
    const moves = game.moves({ square: selectedSquare, verbose: true });
    for (const move of moves) {
      const hasPiece = Boolean(game.get(move.to));
      styles[move.to] = hasPiece
        ? {
            background:
              "radial-gradient(circle, transparent 58%, rgba(197, 160, 89, 0.7) 60%)",
          }
        : {
            background:
              "radial-gradient(circle, rgba(197, 160, 89, 0.6) 20%, transparent 22%)",
          };
    }
  }

  return styles;
}

/**
 * Shared click-to-move square click handler:
 * - First click selects a friendly piece (if allowed).
 * - Clicking the same square deselects it.
 * - Clicking a legal destination invokes `attemptMove(from, to)`.
 * - Clicking another friendly piece switches selection if the move wasn't a capture/castling target.
 * - Clicking an illegal empty/enemy square clears selection without throwing.
 */
export function resolveSquareClick(params: {
  game: Chess;
  clickedSquare: Square;
  selectedSquare: Square | null;
  allowedColor?: "w" | "b";
  attemptMove: (from: string, to: string) => boolean;
  setSelectedSquare: (sq: Square | null) => void;
}): void {
  const {
    game,
    clickedSquare,
    selectedSquare,
    allowedColor,
    attemptMove,
    setSelectedSquare,
  } = params;

  const activeTurn = allowedColor ?? game.turn();

  if (selectedSquare) {
    if (selectedSquare === clickedSquare) {
      setSelectedSquare(null);
      return;
    }

    // Check if clickedSquare is a legal destination from selectedSquare
    const isLegalDest = game
      .moves({ square: selectedSquare, verbose: true })
      .some((m) => m.to === clickedSquare);

    if (isLegalDest) {
      attemptMove(selectedSquare, clickedSquare);
      return;
    }
  }

  const piece = game.get(clickedSquare);
  if (piece && piece.color === activeTurn && game.turn() === activeTurn) {
    setSelectedSquare(clickedSquare);
  } else {
    setSelectedSquare(null);
  }
}
