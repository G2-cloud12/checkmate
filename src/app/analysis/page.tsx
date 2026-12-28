"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import type { PieceDropHandlerArgs } from "react-chessboard";
import {
  ChevronFirst,
  ChevronLeft,
  ChevronRight,
  ChevronLast,
  Cpu,
  RotateCcw,
  Sparkles,
  Loader2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { stockfish, type EngineAnalysisResult } from "@/lib/stockfish";
import { getAnalysisPgn } from "@/lib/progress";
import {
  classifyEvaluatedMove,
  summarizeFullGame,
  type AnalyzedMove,
  type FullGameAnalysis,
  type MoveClassification,
} from "@/lib/analysis";
import { useBoardTheme } from "@/lib/board-themes";

const SAMPLE_PGN =
  "1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#";

const BADGE_COLORS: Record<MoveClassification, string> = {
  Brilliant: "border-cyan-400/50 bg-cyan-500/15 text-cyan-300",
  Best: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  Good: "border-gold/30 bg-gold/10 text-gold-bright",
  Mistake: "border-amber-400/40 bg-amber-500/15 text-amber-300",
  Blunder: "border-red-400/45 bg-red-500/15 text-red-300",
};

export default function AnalysisPage() {
  const [boardTheme] = useBoardTheme();
  const [fens, setFens] = useState<string[]>([new Chess().fen()]);
  const [movesSan, setMovesSan] = useState<string[]>([]);
  const [movesUci, setMovesUci] = useState<string[]>([]);
  const [plyIndex, setPlyIndex] = useState<number>(0);
  const [pgnInput, setPgnInput] = useState<string>(SAMPLE_PGN);
  const [evalResult, setEvalResult] = useState<EngineAnalysisResult | null>(
    null
  );
  const [analyzedFen, setAnalyzedFen] = useState<string>("");

  // Full-game batch analysis state
  const [fullAnalysis, setFullAnalysis] = useState<FullGameAnalysis | null>(
    null
  );
  const [batchProgress, setBatchProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const batchRunIdRef = useRef(0);

  const loadFromPgn = useCallback((pgnText: string) => {
    const parser = new Chess();
    try {
      parser.loadPgn(pgnText);
      const history = parser.history({ verbose: true });
      const replay = new Chess();
      const timeline: string[] = [replay.fen()];
      const sans: string[] = [];
      const ucis: string[] = [];
      for (const m of history) {
        replay.move(m.san);
        timeline.push(replay.fen());
        sans.push(m.san);
        ucis.push(`${m.from}${m.to}${m.promotion ?? ""}`);
      }
      batchRunIdRef.current += 1;
      setBatchProgress(null);
      setBatchError(null);
      setFullAnalysis(null);
      setFens(timeline);
      setMovesSan(sans);
      setMovesUci(ucis);
      setPlyIndex(timeline.length - 1);
    } catch {
      setBatchError("Could not parse PGN. Please check the move notation.");
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      const saved = getAnalysisPgn();
      if (saved && saved.trim().length > 0) {
        setPgnInput(saved);
        loadFromPgn(saved);
      } else {
        loadFromPgn(SAMPLE_PGN);
      }
    });
  }, [loadFromPgn]);

  const currentFen = fens[plyIndex] ?? new Chess().fen();
  const isAnalyzing = analyzedFen !== currentFen;

  // Run Stockfish single-position evaluation whenever position changes
  useEffect(() => {
    let cancelled = false;
    stockfish
      .analyzePosition(currentFen, 11, 600)
      .then((res) => {
        if (!cancelled) {
          setEvalResult(res);
          setAnalyzedFen(currentFen);
        }
      })
      .catch(() => {
        if (!cancelled) setAnalyzedFen(currentFen);
      });

    return () => {
      cancelled = true;
    };
  }, [currentFen]);

  // Run full-game asynchronous Stockfish analysis across every move
  const runFullGameAnalysis = async () => {
    if (movesSan.length === 0 || batchProgress !== null) return;
    const runId = ++batchRunIdRef.current;
    setBatchError(null);
    setFullAnalysis(null);
    setBatchProgress({ done: 0, total: fens.length });

    try {
      const evals: EngineAnalysisResult[] = [];
      for (let i = 0; i < fens.length; i++) {
        if (batchRunIdRef.current !== runId) return;
        let res: EngineAnalysisResult;
        try {
          res = await stockfish.analyzePosition(fens[i], 9, 320);
        } catch {
          stockfish.terminate();
          res = await stockfish.analyzePosition(fens[i], 9, 320);
        }
        if (batchRunIdRef.current !== runId) return;
        evals.push(res);
        setBatchProgress({ done: i + 1, total: fens.length });
      }

      const classified: AnalyzedMove[] = [];
      for (let idx = 0; idx < movesSan.length; idx++) {
        classified.push(
          classifyEvaluatedMove({
            plyIndex: idx + 1,
            san: movesSan[idx],
            uci: movesUci[idx],
            isWhite: idx % 2 === 0,
            fenBefore: fens[idx],
            fenAfter: fens[idx + 1],
            evalBefore: evals[idx],
            evalAfter: evals[idx + 1],
          })
        );
      }

      setFullAnalysis(summarizeFullGame(classified));
      setBatchProgress(null);
    } catch {
      if (batchRunIdRef.current === runId) {
        setBatchProgress(null);
        setBatchError("Engine analysis encountered an error. Please try again.");
      }
    }
  };

  // Allow free exploration moves from current position
  const handleDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean => {
      if (!targetSquare) return false;
      const next = new Chess(currentFen);
      try {
        const move = next.move({
          from: sourceSquare,
          to: targetSquare,
          promotion: "q",
        });
        if (!move) return false;
        const slicedFens = fens.slice(0, plyIndex + 1);
        const slicedMoves = movesSan.slice(0, plyIndex);
        const slicedUcis = movesUci.slice(0, plyIndex);
        setFullAnalysis(null);
        setFens([...slicedFens, next.fen()]);
        setMovesSan([...slicedMoves, move.san]);
        setMovesUci([
          ...slicedUcis,
          `${move.from}${move.to}${move.promotion ?? ""}`,
        ]);
        setPlyIndex(slicedFens.length);
        return true;
      } catch {
        return false;
      }
    },
    [currentFen, fens, movesSan, movesUci, plyIndex]
  );

  // Evaluation bar percentage (White height %)
  const whitePercent = useMemo(() => {
    if (!evalResult) return 50;
    if (evalResult.mateIn !== null) {
      if (evalResult.mateIn === 0) {
        return evalResult.evalCp > 0 ? 98 : 2;
      }
      return evalResult.mateIn > 0 ? 96 : 4;
    }
    const clamped = Math.max(-800, Math.min(800, evalResult.evalCp));
    return Math.round(50 + (clamped / 800) * 45);
  }, [evalResult]);

  const evalLabel = useMemo(() => {
    if (!evalResult) return "0.0";
    if (evalResult.mateIn !== null) {
      if (evalResult.mateIn === 0) return "#";
      return `M${Math.abs(evalResult.mateIn)}`;
    }
    const pawns = (evalResult.evalCp / 100).toFixed(1);
    return evalResult.evalCp > 0 ? `+${pawns}` : pawns;
  }, [evalResult]);

  const bestMoveStyles = useMemo(() => {
    if (!evalResult?.bestMoveUci || evalResult.bestMoveUci.length < 4) return {};
    const from = evalResult.bestMoveUci.slice(0, 2);
    const to = evalResult.bestMoveUci.slice(2, 4);
    return {
      [from]: { backgroundColor: "rgba(197, 160, 89, 0.28)" },
      [to]: { backgroundColor: "rgba(197, 160, 89, 0.42)" },
    };
  }, [evalResult]);

  const activeAnalyzedMove =
    fullAnalysis && plyIndex > 0 ? fullAnalysis.moves[plyIndex - 1] : null;

  return (
    <div className="flex min-h-screen flex-col bg-forest text-ivory">
      <Navbar />
      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-gold/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.25em] text-gold uppercase">
                Post-Game Review
              </p>
              <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
                Stockfish Game Analysis
              </h1>
              <p className="mt-3 max-w-2xl text-base text-ivory-muted">
                Inspect individual positions or run a complete move-by-move
                Stockfish audit for accuracy, mistakes, blunders, and
                brilliancies.
              </p>
            </div>

            <button
              type="button"
              id="analyze-full-game-btn"
              onClick={runFullGameAnalysis}
              disabled={movesSan.length === 0 || batchProgress !== null}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-semibold text-walnut transition-colors hover:bg-gold-bright disabled:opacity-50"
            >
              {batchProgress !== null ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    Analyzing {batchProgress.done}/{batchProgress.total}…
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze Full Game</span>
                </>
              )}
            </button>
          </div>

          {/* Full-Game Accuracy & Performance Summary (shown only when complete) */}
          {fullAnalysis && (
            <div
              id="full-analysis-summary"
              className="mt-8 grid gap-5 rounded-2xl border border-gold/30 bg-walnut p-6 md:grid-cols-2"
            >
              {(
                [
                  { label: "White Performance", data: fullAnalysis.white },
                  { label: "Black Performance", data: fullAnalysis.black },
                ] as const
              ).map((side) => (
                <div
                  key={side.label}
                  className="rounded-xl border border-gold/15 bg-forest/60 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-wider text-gold uppercase">
                      {side.label}
                    </span>
                    <span className="font-serif text-3xl font-semibold text-gold-bright">
                      {side.data.accuracy}% Accuracy
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(
                      [
                        "Brilliant",
                        "Best",
                        "Good",
                        "Mistake",
                        "Blunder",
                      ] as const
                    ).map((cls) => (
                      <span
                        key={cls}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[11px] ${BADGE_COLORS[cls]}`}
                      >
                        {cls}: {side.data.counts[cls]}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {batchError && (
            <div className="mt-6 rounded-xl border border-red-400/35 bg-walnut px-5 py-3 text-sm text-red-300">
              {batchError}
            </div>
          )}

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Board + Eval Bar */}
            <div className="lg:col-span-7">
              <div className="mx-auto flex w-full max-w-[min(600px,calc(100vh-15.5rem))] gap-3 rounded-2xl border border-gold/25 bg-walnut p-3.5 sm:p-5">
                {/* Vertical Eval Bar */}
                <div className="flex w-8 flex-col items-center justify-end overflow-hidden rounded-lg border border-gold/30 bg-[#18181b]">
                  <div
                    className="w-full bg-ivory transition-all duration-500"
                    style={{ height: `${whitePercent}%` }}
                  />
                </div>

                <div className="flex-1">
                  <div className="overflow-hidden rounded-lg border border-gold/25">
                    <Chessboard
                      options={{
                        id: "checkmate-analysis-board",
                        position: currentFen,
                        onPieceDrop: handleDrop,
                        squareStyles: bestMoveStyles,
                        darkSquareStyle: { backgroundColor: boardTheme.dark },
                        lightSquareStyle: { backgroundColor: boardTheme.light },
                        showNotation: true,
                      }}
                    />
                  </div>

                  {/* Playback Controls */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        aria-label="First move"
                        onClick={() => setPlyIndex(0)}
                        className="rounded-lg border border-gold/25 bg-forest p-2.5 text-ivory hover:border-gold/60"
                      >
                        <ChevronFirst className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Previous move"
                        onClick={() => setPlyIndex((p) => Math.max(0, p - 1))}
                        className="rounded-lg border border-gold/25 bg-forest p-2.5 text-ivory hover:border-gold/60"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next move"
                        onClick={() =>
                          setPlyIndex((p) => Math.min(fens.length - 1, p + 1))
                        }
                        className="rounded-lg border border-gold/25 bg-forest p-2.5 text-ivory hover:border-gold/60"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Last move"
                        onClick={() => setPlyIndex(fens.length - 1)}
                        className="rounded-lg border border-gold/25 bg-forest p-2.5 text-ivory hover:border-gold/60"
                      >
                        <ChevronLast className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => loadFromPgn(SAMPLE_PGN)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-forest px-3 py-2 text-xs text-ivory-muted hover:text-ivory"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Load Classic Game</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Engine Evaluation & Move List */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {/* Stockfish Box */}
              <div className="rounded-2xl border border-gold/25 bg-walnut p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gold">
                    <Cpu className="h-4 w-4" />
                    <span className="font-mono text-xs tracking-wider uppercase">
                      Stockfish 19 Evaluation
                    </span>
                  </div>
                  <span className="rounded-md bg-forest px-3 py-1 font-mono text-sm font-semibold text-gold-bright">
                    {isAnalyzing ? "…" : evalLabel}
                  </span>
                </div>

                {activeAnalyzedMove && (
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-gold/20 bg-forest/70 px-4 py-2.5">
                    <span className="font-mono text-xs text-ivory">
                      Played:{" "}
                      <strong className="text-gold-bright">
                        {activeAnalyzedMove.san}
                      </strong>{" "}
                      (best: {activeAnalyzedMove.bestMoveSan})
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] ${BADGE_COLORS[activeAnalyzedMove.classification]}`}
                    >
                      {activeAnalyzedMove.classification}
                    </span>
                  </div>
                )}

                <div className="mt-4 rounded-xl border border-gold/15 bg-forest/60 p-4">
                  <p className="font-mono text-[11px] text-ivory-muted uppercase">
                    Best Continuation
                  </p>
                  <p className="mt-1.5 font-mono text-sm text-ivory">
                    {evalResult?.pvSan.length
                      ? evalResult.pvSan.join(" ")
                      : evalResult?.mateIn === 0
                        ? "Checkmate."
                        : "Calculating principal variation…"}
                  </p>
                </div>
              </div>

              {/* Interactive Move List */}
              <div className="rounded-2xl border border-gold/20 bg-walnut p-6">
                <h2 className="font-serif text-xl font-semibold text-ivory">
                  Game Moves
                </h2>
                <div className="mt-4 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
                  {movesSan.map((san, idx) => {
                    const moveNum = Math.floor(idx / 2) + 1;
                    const isWhite = idx % 2 === 0;
                    const active = plyIndex === idx + 1;
                    const analyzed = fullAnalysis?.moves[idx];
                    return (
                      <button
                        key={`${idx}-${san}`}
                        type="button"
                        onClick={() => setPlyIndex(idx + 1)}
                        className={`inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-xs transition-colors ${
                          active
                            ? "bg-gold font-semibold text-walnut"
                            : "bg-forest/60 text-ivory-muted hover:text-ivory"
                        }`}
                      >
                        <span>
                          {isWhite ? `${moveNum}. ` : ""}
                          {san}
                        </span>
                        {analyzed && !active && (
                          <span className="text-[10px] opacity-80">
                            ({analyzed.evalLabel})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PGN Import */}
              <div className="rounded-2xl border border-gold/20 bg-walnut p-6">
                <label
                  htmlFor="pgn-input"
                  className="block font-mono text-xs tracking-wider text-gold uppercase"
                >
                  Load Custom PGN
                </label>
                <textarea
                  id="pgn-input"
                  rows={3}
                  value={pgnInput}
                  onChange={(e) => setPgnInput(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-gold/20 bg-forest p-3 font-mono text-xs text-ivory focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => loadFromPgn(pgnInput)}
                  className="mt-3 w-full rounded-lg bg-gold px-4 py-2.5 text-xs font-semibold text-walnut hover:bg-gold-bright"
                >
                  Analyze PGN
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
