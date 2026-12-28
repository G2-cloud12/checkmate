"use client";

import { useState, useMemo, useCallback } from "react";
import { Chess, type Square } from "chess.js";
import { Chessboard } from "react-chessboard";
import type { PieceDropHandlerArgs, SquareHandlerArgs } from "react-chessboard";
import { RotateCcw, ArrowUpDown, Sparkles } from "lucide-react";
import PromotionModal from "@/components/PromotionModal";
import {
  buildSquareStyles,
  isPromotionMove,
  resolveSquareClick,
} from "@/lib/chess-helpers";

const PRESET_OPENINGS = [
  {
    label: "Starting",
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    subtitle: "Standard Opening",
  },
  {
    label: "Ruy Lopez",
    fen: "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
    subtitle: "1. e4 e5 2. Nf3 Nc6 3. Bb5",
  },
  {
    label: "Queen's Gambit",
    fen: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
    subtitle: "1. d4 d5 2. c4",
  },
];

export default function ChessboardPreview() {
  const [game, setGame] = useState<Chess>(() => new Chess());
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [activePreset, setActivePreset] = useState<string>("Starting");
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null
  );
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const positionFen = game.fen();

  const statusText = useMemo(() => {
    if (game.isCheckmate()) {
      const winner = game.turn() === "w" ? "Black" : "White";
      return `Checkmate — ${winner} wins`;
    }
    if (game.isDraw()) {
      return "Draw";
    }
    if (game.isCheck()) {
      const side = game.turn() === "w" ? "White" : "Black";
      return `${side} is in check`;
    }
    return game.turn() === "w" ? "White to move" : "Black to move";
  }, [game]);

  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (!promotion && isPromotionMove(game, from, to)) {
        setPendingPromotion({ from, to });
        return false;
      }

      try {
        const nextGame = new Chess(game.fen());
        const move = nextGame.move({
          from,
          to,
          ...(promotion ? { promotion } : {}),
        });

        if (!move) return false;

        setGame(nextGame);
        setLastMove({ from: move.from, to: move.to });
        setSelectedSquare(null);
        setPendingPromotion(null);
        return true;
      } catch {
        return false;
      }
    },
    [game]
  );

  const handlePieceDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean => {
      if (!targetSquare) return false;
      return makeMove(sourceSquare, targetSquare);
    },
    [makeMove]
  );

  const handleSquareClick = useCallback(
    ({ square }: SquareHandlerArgs) => {
      if (pendingPromotion) return;
      resolveSquareClick({
        game,
        clickedSquare: square as Square,
        selectedSquare,
        attemptMove: makeMove,
        setSelectedSquare,
      });
    },
    [game, selectedSquare, makeMove, pendingPromotion]
  );

  const squareStyles = useMemo(
    () => buildSquareStyles(game, { selectedSquare, lastMove }),
    [game, lastMove, selectedSquare]
  );

  const loadPreset = (label: string, fen: string) => {
    setGame(new Chess(fen));
    setSelectedSquare(null);
    setLastMove(null);
    setPendingPromotion(null);
    setActivePreset(label);
  };

  const handleReset = () => {
    const preset =
      PRESET_OPENINGS.find((p) => p.label === activePreset) ??
      PRESET_OPENINGS[0];
    loadPreset(preset.label, preset.fen);
  };

  const moveNumber = Math.ceil((game.history().length + 1) / 2);

  return (
    <div
      id="hero-board"
      className="relative mx-auto w-full max-w-[500px] rounded-2xl border border-gold/25 bg-charcoal p-4 shadow-[0_30px_90px_rgba(0,0,0,0.85)] sm:p-5"
    >
      {/* Top Board Bar */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 rounded-full border border-gold/60 ${
              game.turn() === "w" ? "bg-ivory" : "bg-midnight"
            }`}
          />
          <span className="text-xs font-medium tracking-wider text-ivory uppercase">
            {statusText}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            id="board-flip-btn"
            onClick={() =>
              setOrientation((prev) => (prev === "white" ? "black" : "white"))
            }
            title="Flip board"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-elevated text-ivory-muted transition-colors hover:border-gold/40 hover:text-gold"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            id="board-reset-btn"
            onClick={handleReset}
            title="Reset board"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-elevated text-ivory-muted transition-colors hover:border-gold/40 hover:text-gold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Walnut & Ivory Chessboard */}
      <div className="relative overflow-hidden rounded-lg border border-gold/20 shadow-inner">
        <Chessboard
          options={{
            id: "checkmate-hero-board",
            position: positionFen,
            boardOrientation: orientation,
            onPieceDrop: handlePieceDrop,
            onSquareClick: handleSquareClick,
            squareStyles,
            darkSquareStyle: { backgroundColor: "#5C3A21" },
            lightSquareStyle: { backgroundColor: "#EADBC8" },
            dropSquareStyle: {
              boxShadow: "inset 0 0 0 2px #C5A059",
            },
            darkSquareNotationStyle: {
              color: "#EADBC8",
              fontSize: "10px",
              fontWeight: 500,
              opacity: 0.78,
            },
            lightSquareNotationStyle: {
              color: "#5C3A21",
              fontSize: "10px",
              fontWeight: 600,
              opacity: 0.85,
            },
            animationDurationInMs: 200,
            showNotation: true,
          }}
        />

        {pendingPromotion && (
          <PromotionModal
            color={game.turn()}
            onSelect={(piece) =>
              makeMove(pendingPromotion.from, pendingPromotion.to, piece)
            }
            onCancel={() => setPendingPromotion(null)}
          />
        )}
      </div>

      {/* Bottom Interactive Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
        <div className="flex items-center gap-1.5">
          {PRESET_OPENINGS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => loadPreset(preset.label, preset.fen)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                activePreset === preset.label
                  ? "border border-gold/40 bg-gold/15 text-gold-bright"
                  : "border border-white/[0.06] bg-elevated text-ivory-muted hover:text-ivory"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[11px] text-ivory-muted">
          <Sparkles className="h-3 w-3 text-gold" />
          <span>Move {moveNumber} · Interactive</span>
        </div>
      </div>
    </div>
  );
}
