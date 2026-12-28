"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Chess, type Square } from "chess.js";
import { Chessboard } from "react-chessboard";
import type { PieceDropHandlerArgs, SquareHandlerArgs } from "react-chessboard";
import { Lightbulb, RotateCcw, CheckCircle2, Flame, Eye } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PromotionModal from "@/components/PromotionModal";
import { PUZZLES, type PuzzleItem } from "@/data/curriculum";
import { loadProgress, recordPuzzleSolved } from "@/lib/progress";
import {
  buildSquareStyles,
  isPromotionMove,
  resolveSquareClick,
} from "@/lib/chess-helpers";
import { useBoardTheme } from "@/lib/board-themes";
import { playChessSound } from "@/lib/sound";

export default function PuzzlesPage() {
  const [boardTheme] = useBoardTheme();
  const [selectedPuzzle, setSelectedPuzzle] = useState<PuzzleItem>(PUZZLES[0]);
  const [game, setGame] = useState<Chess>(() => new Chess(PUZZLES[0].fen));
  const [moveIndex, setMoveIndex] = useState<number>(0);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null
  );
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const [status, setStatus] = useState<
    "solving" | "opponent_reply" | "solved" | "wrong"
  >("solving");
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);

  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      const p = loadProgress();
      setSolvedIds(p.solvedPuzzleIds);
      setStreak(p.puzzleStreak);
    });
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  const loadPuzzle = (puzzle: PuzzleItem) => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setSelectedPuzzle(puzzle);
    setGame(new Chess(puzzle.fen));
    setMoveIndex(0);
    setSelectedSquare(null);
    setLastMove(null);
    setPendingPromotion(null);
    setStatus("solving");
    setShowHint(false);
    setShowSolution(false);
  };

  const attemptPuzzleMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (status === "solved" || status === "opponent_reply") return false;

      if (!promotion && isPromotionMove(game, from, to)) {
        setPendingPromotion({ from, to });
        return false;
      }

      const next = new Chess(game.fen());
      try {
        const move = next.move({
          from,
          to,
          ...(promotion ? { promotion } : {}),
        });
        if (!move) return false;

        setSelectedSquare(null);
        setPendingPromotion(null);

        const expectedSan = selectedPuzzle.solutionSan[moveIndex];
        if (move.san === expectedSan) {
          setGame(next);
          setLastMove({ from, to });
          setShowHint(false);

          const nextIndex = moveIndex + 1;
          if (nextIndex >= selectedPuzzle.solutionSan.length) {
            setMoveIndex(nextIndex);
            setStatus("solved");
            playChessSound("gameover");
            const updated = recordPuzzleSolved(selectedPuzzle.id);
            setSolvedIds(updated.solvedPuzzleIds);
            setStreak(updated.puzzleStreak);
          } else {
            playChessSound(move.captured ? "capture" : "move");
            // Play automatic opponent reply
            setStatus("opponent_reply");
            const replySan = selectedPuzzle.solutionSan[nextIndex];
            replyTimerRef.current = setTimeout(() => {
              const afterReply = new Chess(next.fen());
              try {
                const replyMove = afterReply.move(replySan);
                if (replyMove) {
                  setGame(afterReply);
                  setLastMove({ from: replyMove.from, to: replyMove.to });
                  setMoveIndex(nextIndex + 1);
                  setStatus("solving");
                  playChessSound(replyMove.captured ? "capture" : "move");
                }
              } catch {
                setStatus("solving");
              }
            }, 350);
          }
          return true;
        } else {
          setStatus("wrong");
          return false;
        }
      } catch {
        return false;
      }
    },
    [game, selectedPuzzle, moveIndex, status]
  );

  const handleDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean => {
      if (!targetSquare) return false;
      return attemptPuzzleMove(sourceSquare, targetSquare);
    },
    [attemptPuzzleMove]
  );

  const handleSquareClick = useCallback(
    ({ square }: SquareHandlerArgs) => {
      if (status === "solved" || status === "opponent_reply") return;
      resolveSquareClick({
        game,
        clickedSquare: square as Square,
        selectedSquare,
        attemptMove: attemptPuzzleMove,
        setSelectedSquare,
      });
    },
    [game, selectedSquare, attemptPuzzleMove, status]
  );

  const dynamicHintSquare = useMemo(() => {
    if (!showHint || status === "solved") return null;
    const expectedSan = selectedPuzzle.solutionSan[moveIndex];
    if (!expectedSan) return selectedPuzzle.hintSquare;
    try {
      const probe = new Chess(game.fen());
      const m = probe.move(expectedSan);
      return m?.from ?? selectedPuzzle.hintSquare;
    } catch {
      return selectedPuzzle.hintSquare;
    }
  }, [showHint, status, selectedPuzzle, moveIndex, game]);

  const squareStyles = useMemo(
    () =>
      buildSquareStyles(game, {
        selectedSquare,
        lastMove,
        hintSquare: dynamicHintSquare,
      }),
    [game, selectedSquare, lastMove, dynamicHintSquare]
  );

  const totalPlayerMoves = Math.ceil(selectedPuzzle.solutionSan.length / 2);
  const currentPlayerStep = Math.min(
    totalPlayerMoves,
    Math.floor(moveIndex / 2) + 1
  );

  return (
    <div className="flex min-h-screen flex-col bg-forest text-ivory">
      <Navbar />

      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-gold/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.25em] text-gold uppercase">
                Tactical Training
              </p>
              <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
                Puzzles &amp; Daily Challenge
              </h1>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-xl border border-gold/30 bg-walnut px-5 py-3">
              <Flame className="h-5 w-5 text-gold" />
              <div>
                <p className="font-mono text-[10px] tracking-widest text-ivory-muted uppercase">
                  Solved Streak
                </p>
                <p className="font-serif text-xl font-semibold text-gold-bright">
                  {streak} {streak === 1 ? "Puzzle" : "Puzzles"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Puzzle Selector List */}
            <div className="max-h-[600px] space-y-3 overflow-y-auto pr-1.5 lg:col-span-5">
              {PUZZLES.map((puz) => {
                const isActive = puz.id === selectedPuzzle.id;
                const isSolved = solvedIds.includes(puz.id);
                return (
                  <button
                    key={puz.id}
                    type="button"
                    onClick={() => loadPuzzle(puz)}
                    className={`w-full rounded-2xl border p-5 text-left transition-all ${
                      isActive
                        ? "border-gold/60 bg-walnut-elevated"
                        : "border-gold/15 bg-walnut hover:border-gold/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] tracking-widest text-gold uppercase">
                        {puz.isDaily ? "★ Daily Challenge" : puz.tier} ·{" "}
                        {puz.theme}
                      </span>
                      {isSolved && (
                        <CheckCircle2 className="h-4 w-4 text-gold-bright" />
                      )}
                    </div>
                    <h2 className="mt-1.5 font-serif text-xl font-semibold text-ivory">
                      {puz.title}
                    </h2>
                  </button>
                );
              })}
            </div>

            {/* Interactive Puzzle Board */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-gold/25 bg-walnut p-5 sm:p-7">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs text-gold uppercase">
                      {selectedPuzzle.tier} · {selectedPuzzle.theme}
                      {totalPlayerMoves > 1
                        ? ` · Move ${currentPlayerStep} of ${totalPlayerMoves}`
                        : ""}
                    </span>
                    <h2 className="font-serif text-2xl font-semibold text-ivory">
                      {selectedPuzzle.title}
                    </h2>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-forest px-3 py-2 text-xs text-ivory hover:border-gold/60"
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-gold" />
                      <span>Hint</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSolution((s) => !s)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-forest px-3 py-2 text-xs text-ivory hover:border-gold/60"
                    >
                      <Eye className="h-3.5 w-3.5 text-gold" />
                      <span>Solution</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPuzzle(selectedPuzzle)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-forest px-3 py-2 text-xs text-ivory hover:border-gold/60"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                <p className="mb-5 text-sm text-ivory-muted">
                  {selectedPuzzle.description}
                </p>

                <div className="relative mx-auto max-w-[460px] overflow-hidden rounded-lg border border-gold/25">
                  <Chessboard
                    options={{
                      id: "checkmate-puzzle-board",
                      position: game.fen(),
                      onPieceDrop: handleDrop,
                      onSquareClick: handleSquareClick,
                      squareStyles,
                      darkSquareStyle: { backgroundColor: boardTheme.dark },
                      lightSquareStyle: { backgroundColor: boardTheme.light },
                      dropSquareStyle: { boxShadow: "inset 0 0 0 2px #C5A059" },
                      showNotation: true,
                    }}
                  />

                  {pendingPromotion && (
                    <PromotionModal
                      color={game.turn()}
                      onSelect={(piece) =>
                        attemptPuzzleMove(
                          pendingPromotion.from,
                          pendingPromotion.to,
                          piece
                        )
                      }
                      onCancel={() => setPendingPromotion(null)}
                    />
                  )}
                </div>

                {showSolution && (
                  <div className="mt-4 rounded-lg border border-gold/25 bg-forest/70 px-4 py-3 font-mono text-xs text-gold-bright">
                    Solution: {selectedPuzzle.solutionSan.join(" ")}
                  </div>
                )}

                {status === "opponent_reply" && (
                  <div className="mt-4 rounded-xl border border-gold/30 bg-forest/70 p-4">
                    <p className="font-mono text-xs text-gold">
                      Correct! Opponent is responding…
                    </p>
                  </div>
                )}

                {status === "solved" && (
                  <div className="mt-4 rounded-xl border border-gold/50 bg-forest-light p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-serif text-lg font-semibold text-gold-bright">
                        Brilliant! Puzzle Solved.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const idx = PUZZLES.findIndex(
                            (p) => p.id === selectedPuzzle.id
                          );
                          loadPuzzle(PUZZLES[(idx + 1) % PUZZLES.length]);
                        }}
                        className="rounded-lg bg-gold px-4 py-1.5 text-xs font-semibold text-walnut hover:bg-gold-bright"
                      >
                        Next Puzzle →
                      </button>
                    </div>
                    <p className="mt-1 text-sm text-ivory-muted">
                      {selectedPuzzle.explanation}
                    </p>
                  </div>
                )}

                {status === "wrong" && (
                  <div className="mt-4 rounded-xl border border-red-400/30 bg-forest/70 p-4">
                    <p className="text-sm font-medium text-red-300">
                      Not the strongest continuation—look for a more forcing
                      check, capture, or mating threat.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
