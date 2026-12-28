"use client";

import { Suspense, useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Chess, type Square } from "chess.js";
import { Chessboard } from "react-chessboard";
import type { PieceDropHandlerArgs, SquareHandlerArgs } from "react-chessboard";
import { CheckCircle2, RotateCcw, BookOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PromotionModal from "@/components/PromotionModal";
import { LESSONS, type LessonItem } from "@/data/curriculum";
import type { SkillTier } from "@/data/bots";
import { loadProgress, recordLessonCompleted } from "@/lib/progress";
import {
  buildSquareStyles,
  isPromotionMove,
  resolveSquareClick,
} from "@/lib/chess-helpers";
import { useBoardTheme } from "@/lib/board-themes";
import { playChessSound } from "@/lib/sound";

const LEVELS: SkillTier[] = ["Beginner", "Intermediate", "Advanced", "Expert"];

function LearnContent() {
  const [boardTheme] = useBoardTheme();
  const searchParams = useSearchParams();
  const levelParam = searchParams.get("level");

  const initialTier: SkillTier =
    LEVELS.find((l) => l.toLowerCase() === levelParam?.toLowerCase()) ??
    "Beginner";

  const [activeTier, setActiveTier] = useState<SkillTier>(initialTier);
  const tierLessons = LESSONS.filter((l) => l.tier === activeTier);
  const [selectedLesson, setSelectedLesson] = useState<LessonItem>(
    tierLessons[0]
  );
  const [game, setGame] = useState<Chess>(() => new Chess(tierLessons[0].fen));
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null
  );
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const [status, setStatus] = useState<"idle" | "correct" | "try_again">("idle");
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    Promise.resolve().then(() => {
      setCompletedIds(loadProgress().completedLessonIds);
    });
  }, []);

  const selectLesson = useCallback((lesson: LessonItem) => {
    setSelectedLesson(lesson);
    setGame(new Chess(lesson.fen));
    setSelectedSquare(null);
    setLastMove(null);
    setPendingPromotion(null);
    setStatus("idle");
  }, []);

  const handleTierChange = (tier: SkillTier) => {
    setActiveTier(tier);
    const first = LESSONS.find((l) => l.tier === tier) ?? LESSONS[0];
    selectLesson(first);
  };

  const attemptLessonMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (status === "correct") return false;

      if (!promotion && isPromotionMove(game, from, to)) {
        setPendingPromotion({ from, to });
        return false;
      }

      const next = new Chess(selectedLesson.fen);
      try {
        const moved = next.move({
          from,
          to,
          ...(promotion ? { promotion } : {}),
        });
        if (!moved) return false;
      } catch {
        return false;
      }

      const isTarget =
        from === selectedLesson.targetMove.from &&
        to === selectedLesson.targetMove.to;

      setSelectedSquare(null);
      setPendingPromotion(null);

      if (isTarget) {
        setGame(next);
        setLastMove({ from, to });
        setStatus("correct");
        playChessSound("move");
        const updated = recordLessonCompleted(selectedLesson.id);
        setCompletedIds(updated.completedLessonIds);
        return true;
      } else {
        setStatus("try_again");
        return false;
      }
    },
    [game, selectedLesson, status]
  );

  const handleDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean => {
      if (!targetSquare) return false;
      return attemptLessonMove(sourceSquare, targetSquare);
    },
    [attemptLessonMove]
  );

  const handleSquareClick = useCallback(
    ({ square }: SquareHandlerArgs) => {
      if (status === "correct") return;
      resolveSquareClick({
        game,
        clickedSquare: square as Square,
        selectedSquare,
        attemptMove: attemptLessonMove,
        setSelectedSquare,
      });
    },
    [game, selectedSquare, attemptLessonMove, status]
  );

  const squareStyles = useMemo(
    () => buildSquareStyles(game, { selectedSquare, lastMove }),
    [game, selectedSquare, lastMove]
  );

  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-10">
      {/* Header */}
      <div className="border-b border-gold/15 pb-8">
        <p className="font-mono text-xs font-medium tracking-[0.25em] text-gold uppercase">
          Academy &amp; Curriculum
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
          Learn by Doing
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ivory-muted">
          Progress through four structured skill tiers—from your very first
          knight leap to grandmaster endgame opposition.
        </p>

        {/* Four Skill Level Tabs */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          {LEVELS.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => handleTierChange(tier)}
              className={`rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${
                activeTier === tier
                  ? "bg-gold font-semibold text-walnut"
                  : "border border-gold/20 bg-walnut text-ivory-muted hover:border-gold/50 hover:text-ivory"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left: Lesson List */}
        <div className="space-y-4 lg:col-span-5">
          {tierLessons.map((lesson) => {
            const isSelected = lesson.id === selectedLesson.id;
            const isDone = completedIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => selectLesson(lesson)}
                className={`w-full rounded-2xl border p-6 text-left transition-all ${
                  isSelected
                    ? "border-gold/60 bg-walnut-elevated"
                    : "border-gold/15 bg-walnut hover:border-gold/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] tracking-widest text-gold uppercase">
                    {lesson.category}
                  </span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-gold-bright">
                      <CheckCircle2 className="h-4 w-4" />
                      Completed
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-ivory">
                  {lesson.title}
                </h2>
                <p className="mt-2 text-sm text-ivory-muted">{lesson.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Right: Interactive Practice Board */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-gold/25 bg-walnut p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-gold">
                <BookOpen className="h-4 w-4" />
                <span className="font-mono text-xs uppercase tracking-wider">
                  {selectedLesson.tier} · {selectedLesson.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => selectLesson(selectedLesson)}
                className="inline-flex items-center gap-1.5 rounded-md border border-gold/25 bg-forest px-3 py-1.5 text-xs text-ivory hover:border-gold/60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <p className="mb-5 text-base font-medium text-ivory">
              {selectedLesson.instruction}
            </p>

            <div className="relative mx-auto max-w-[460px] overflow-hidden rounded-lg border border-gold/25">
              <Chessboard
                options={{
                  id: "checkmate-learn-board",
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
                    attemptLessonMove(
                      pendingPromotion.from,
                      pendingPromotion.to,
                      piece
                    )
                  }
                  onCancel={() => setPendingPromotion(null)}
                />
              )}
            </div>

            {status === "correct" && (
              <div className="mt-5 rounded-xl border border-gold/40 bg-forest-light p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-serif text-lg font-semibold text-gold-bright">
                    Excellent! Lesson Complete.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = tierLessons.findIndex(
                        (l) => l.id === selectedLesson.id
                      );
                      selectLesson(tierLessons[(idx + 1) % tierLessons.length]);
                    }}
                    className="rounded-lg bg-gold px-4 py-1.5 text-xs font-semibold text-walnut hover:bg-gold-bright"
                  >
                    Next Lesson →
                  </button>
                </div>
                <p className="mt-1 text-sm text-ivory-muted">
                  {selectedLesson.explanation}
                </p>
              </div>
            )}

            {status === "try_again" && (
              <div className="mt-5 rounded-xl border border-red-400/30 bg-forest/70 p-4">
                <p className="text-sm font-medium text-red-300">
                  Not quite that move—try again following the instruction above.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LearnPage() {
  return (
    <div className="flex min-h-screen flex-col bg-forest text-ivory">
      <Navbar />
      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-6 py-20 text-center text-ivory-muted">
              Loading Curriculum…
            </div>
          }
        >
          <LearnContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
