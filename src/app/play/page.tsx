"use client";

import {
  Suspense,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Chess, type Square } from "chess.js";
import { Chessboard } from "react-chessboard";
import type { PieceDropHandlerArgs, SquareHandlerArgs } from "react-chessboard";
import {
  Play,
  RotateCcw,
  Undo2,
  Flag,
  Clock,
  ArrowUpDown,
  LineChart,
  Crown,
  Volume2,
  VolumeX,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AI_BOTS, getBotById, type BotProfile } from "@/data/bots";
import { stockfish } from "@/lib/stockfish";
import { recordCompletedGame } from "@/lib/progress";
import { playChessSound } from "@/lib/sound";
import BoardThemePicker from "@/components/BoardThemePicker";
import { useBoardTheme } from "@/lib/board-themes";

type TimeControlOption = {
  id: string;
  label: string;
  seconds: number | null; // null = untimed
  increment: number;
};

const TIME_CONTROLS: TimeControlOption[] = [
  { id: "untimed", label: "Untimed", seconds: null, increment: 0 },
  { id: "blitz-5", label: "5 + 0", seconds: 300, increment: 0 },
  { id: "rapid-10", label: "10 + 0", seconds: 600, increment: 0 },
  { id: "classical-15", label: "15 + 10", seconds: 900, increment: 10 },
];

function formatClock(totalSeconds: number | null): string {
  if (totalSeconds === null) return "∞";
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function PlayArenaContent() {
  const searchParams = useSearchParams();
  const initialBotId = searchParams.get("bot");

  const [selectedBot, setSelectedBot] = useState<BotProfile>(() =>
    getBotById(initialBotId)
  );
  const [playerColor, setPlayerColor] = useState<"white" | "black">("white");
  const [boardOrientation, setBoardOrientation] = useState<"white" | "black">(
    "white"
  );
  const [timeControl, setTimeControl] = useState<TimeControlOption>(
    TIME_CONTROLS[2]
  );

  const [game, setGame] = useState<Chess>(() => new Chess());
  const [gameStarted, setGameStarted] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null
  );
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const [whiteTime, setWhiteTime] = useState<number | null>(
    TIME_CONTROLS[2].seconds
  );
  const [blackTime, setBlackTime] = useState<number | null>(
    TIME_CONTROLS[2].seconds
  );

  const [gameOverState, setGameOverState] = useState<{
    result: "win" | "loss" | "draw";
    reason: string;
  } | null>(null);

  const [boardTheme, setBoardTheme] = useBoardTheme();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const recordedRef = useRef(false);

  const triggerMoveSound = useCallback(
    (nextGame: Chess, moveObj?: { captured?: string; san?: string }) => {
      if (!soundEnabled) return;
      if (nextGame.isGameOver()) {
        playChessSound("gameover");
      } else if (nextGame.inCheck()) {
        playChessSound("check");
      } else if (moveObj?.san === "O-O" || moveObj?.san === "O-O-O") {
        playChessSound("castle");
      } else if (moveObj?.captured) {
        playChessSound("capture");
      } else {
        playChessSound("move");
      }
    },
    [soundEnabled]
  );

  const finishGame = useCallback(
    (result: "win" | "loss" | "draw", reason: string, finalGame: Chess) => {
      setGameOverState({ result, reason });
      setIsThinking(false);
      if (!recordedRef.current) {
        recordedRef.current = true;
        recordCompletedGame({
          botId: selectedBot.id,
          botName: selectedBot.name,
          botRating: selectedBot.rating,
          playerColor,
          result,
          reason,
          pgn: finalGame.pgn(),
          movesCount: Math.ceil(finalGame.history().length / 2),
        });
      }
    },
    [selectedBot, playerColor]
  );

  const checkChessGameOver = useCallback(
    (nextGame: Chess): boolean => {
      if (!nextGame.isGameOver()) return false;

      if (nextGame.isCheckmate()) {
        const winnerColor = nextGame.turn() === "w" ? "black" : "white";
        const result = winnerColor === playerColor ? "win" : "loss";
        finishGame(
          result,
          result === "win" ? "Checkmate — Victory!" : "Checkmate — Bot wins",
          nextGame
        );
      } else if (nextGame.isStalemate()) {
        finishGame("draw", "Draw by stalemate", nextGame);
      } else if (nextGame.isThreefoldRepetition()) {
        finishGame("draw", "Draw by threefold repetition", nextGame);
      } else if (nextGame.isInsufficientMaterial()) {
        finishGame("draw", "Draw by insufficient material", nextGame);
      } else {
        finishGame("draw", "Draw by 50-move rule", nextGame);
      }
      return true;
    },
    [playerColor, finishGame]
  );

  // Chess clock countdown
  useEffect(() => {
    if (!gameStarted || gameOverState || timeControl.seconds === null) return;

    const timer = setInterval(() => {
      const turn = game.turn();
      if (turn === "w") {
        setWhiteTime((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            finishGame(
              playerColor === "white" ? "loss" : "win",
              "White ran out of time",
              game
            );
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            finishGame(
              playerColor === "black" ? "loss" : "win",
              "Black ran out of time",
              game
            );
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameOverState, timeControl.seconds, game, playerColor, finishGame]);

  // Trigger Stockfish move when it's AI's turn
  useEffect(() => {
    if (!gameStarted || gameOverState || game.isGameOver()) return;

    const aiTurn =
      (playerColor === "white" && game.turn() === "b") ||
      (playerColor === "black" && game.turn() === "w");

    if (!aiTurn) return;

    let cancelled = false;
    let delayTimer: ReturnType<typeof setTimeout> | null = null;
    const thinkStart = Date.now();
    const baseDelay = selectedBot.rating >= 1600 ? 900 : 650;
    const targetThinkMs = baseDelay + Math.floor(Math.random() * 650);

    Promise.resolve().then(() => {
      if (!cancelled) setIsThinking(true);
    });

    stockfish
      .getBotMove(game.fen(), selectedBot)
      .then((moveSpec) => {
        if (cancelled) return;
        const elapsed = Date.now() - thinkStart;
        const remaining = Math.max(0, targetThinkMs - elapsed);

        const applyBotMove = () => {
          if (cancelled) return;
          const nextGame = new Chess();
          nextGame.loadPgn(game.pgn());
          const moved = nextGame.move({
            from: moveSpec.from,
            to: moveSpec.to,
            ...(moveSpec.promotion ? { promotion: moveSpec.promotion } : {}),
          });

          if (moved) {
            setGame(nextGame);
            setLastMove({ from: moved.from, to: moved.to });
            if (timeControl.increment > 0) {
              if (playerColor === "white") {
                setBlackTime((t) =>
                  t !== null ? t + timeControl.increment : null
                );
              } else {
                setWhiteTime((t) =>
                  t !== null ? t + timeControl.increment : null
                );
              }
            }
            checkChessGameOver(nextGame);
            triggerMoveSound(nextGame, moved);
          }
          setIsThinking(false);
        };

        if (remaining > 0) {
          delayTimer = setTimeout(applyBotMove, remaining);
        } else {
          applyBotMove();
        }
      })
      .catch((err) => {
        console.error("Stockfish bot move error:", err);
        if (cancelled) return;
        // Fallback legal move so the game never stalls
        const nextGame = new Chess();
        nextGame.loadPgn(game.pgn());
        const legal = nextGame.moves({ verbose: true });
        if (legal.length > 0) {
          const pick = legal[Math.floor(Math.random() * legal.length)];
          const moved = nextGame.move(pick);
          if (moved) {
            setGame(nextGame);
            setLastMove({ from: moved.from, to: moved.to });
            checkChessGameOver(nextGame);
            triggerMoveSound(nextGame, moved);
          }
        }
        setIsThinking(false);
      });

    return () => {
      cancelled = true;
      if (delayTimer) clearTimeout(delayTimer);
    };
  }, [
    gameStarted,
    gameOverState,
    game,
    playerColor,
    selectedBot,
    timeControl.increment,
    checkChessGameOver,
    triggerMoveSound,
  ]);

  const startNewGame = (
    overrideColor?: "white" | "black",
    overrideBot?: BotProfile,
    overrideTc?: TimeControlOption
  ) => {
    const color = overrideColor ?? playerColor;
    const tc = overrideTc ?? timeControl;
    if (overrideBot) setSelectedBot(overrideBot);

    recordedRef.current = false;
    setGame(new Chess());
    setGameStarted(true);
    setGameOverState(null);
    setIsThinking(false);
    setSelectedSquare(null);
    setLastMove(null);
    setPendingPromotion(null);
    setBoardOrientation(color);
    setWhiteTime(tc.seconds);
    setBlackTime(tc.seconds);
  };

  const executePlayerMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (!gameStarted || gameOverState || isThinking) return false;
      const isPlayerTurn =
        (playerColor === "white" && game.turn() === "w") ||
        (playerColor === "black" && game.turn() === "b");
      if (!isPlayerTurn) return false;

      // Check if promotion is needed
      const piece = game.get(from as Square);
      const isPawnPromotion =
        piece?.type === "p" &&
        ((piece.color === "w" && to[1] === "8") ||
          (piece.color === "b" && to[1] === "1"));

      if (isPawnPromotion && !promotion) {
        // Verify move is legal before showing modal
        const legal = game
          .moves({ square: from as Square, verbose: true })
          .some((m) => m.to === to);
        if (!legal) return false;
        setPendingPromotion({ from, to });
        return false;
      }

      try {
        const nextGame = new Chess();
        nextGame.loadPgn(game.pgn());
        const move = nextGame.move({
          from,
          to,
          promotion: promotion ?? "q",
        });
        if (!move) return false;

        setGame(nextGame);
        setLastMove({ from: move.from, to: move.to });
        setSelectedSquare(null);
        setPendingPromotion(null);

        if (timeControl.increment > 0) {
          if (playerColor === "white") {
            setWhiteTime((t) => (t !== null ? t + timeControl.increment : null));
          } else {
            setBlackTime((t) => (t !== null ? t + timeControl.increment : null));
          }
        }

        checkChessGameOver(nextGame);
        triggerMoveSound(nextGame, move);
        return true;
      } catch {
        return false;
      }
    },
    [
      gameStarted,
      gameOverState,
      isThinking,
      playerColor,
      game,
      timeControl.increment,
      checkChessGameOver,
      triggerMoveSound,
    ]
  );

  const handlePieceDrop = useCallback(
    ({ sourceSquare, targetSquare }: PieceDropHandlerArgs): boolean => {
      if (!targetSquare) return false;
      return executePlayerMove(sourceSquare, targetSquare);
    },
    [executePlayerMove]
  );

  const handleSquareClick = useCallback(
    ({ square }: SquareHandlerArgs) => {
      if (!gameStarted || gameOverState || isThinking) return;
      const clicked = square as Square;

      if (selectedSquare) {
        if (selectedSquare === clicked) {
          setSelectedSquare(null);
          return;
        }
        const moved = executePlayerMove(selectedSquare, clicked);
        if (moved) return;
      }

      const piece = game.get(clicked);
      const myCode = playerColor === "white" ? "w" : "b";
      if (piece && piece.color === myCode && game.turn() === myCode) {
        setSelectedSquare(clicked);
      } else {
        setSelectedSquare(null);
      }
    },
    [
      gameStarted,
      gameOverState,
      isThinking,
      selectedSquare,
      executePlayerMove,
      game,
      playerColor,
    ]
  );

  const handleUndo = () => {
    if (!gameStarted || isThinking || gameOverState) return;
    const history = game.history();
    if (history.length < 1) return;

    const nextGame = new Chess();
    nextGame.loadPgn(game.pgn());
    // Undo AI reply + player move if possible
    nextGame.undo();
    if (
      (playerColor === "white" && nextGame.turn() === "b") ||
      (playerColor === "black" && nextGame.turn() === "w")
    ) {
      nextGame.undo();
    }
    setGame(nextGame);
    setSelectedSquare(null);
    setLastMove(null);
  };

  const handleResign = () => {
    if (!gameStarted || gameOverState) return;
    finishGame("loss", "You resigned the game", game);
  };

  const squareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: "rgba(197, 160, 89, 0.24)" };
      styles[lastMove.to] = { backgroundColor: "rgba(197, 160, 89, 0.34)" };
    }
    if (selectedSquare) {
      styles[selectedSquare] = { backgroundColor: "rgba(197, 160, 89, 0.44)" };
      const moves = game.moves({ square: selectedSquare, verbose: true });
      for (const m of moves) {
        const hasPiece = Boolean(game.get(m.to));
        styles[m.to] = hasPiece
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
  }, [game, lastMove, selectedSquare]);

  // Pair move history into [moveNum, whiteSan, blackSan]
  const moveRows = useMemo(() => {
    const hist = game.history();
    const rows: Array<{ num: number; white: string; black?: string }> = [];
    for (let i = 0; i < hist.length; i += 2) {
      rows.push({
        num: i / 2 + 1,
        white: hist[i],
        black: hist[i + 1],
      });
    }
    return rows;
  }, [game]);

  const topPlayerIsBot = boardOrientation === playerColor;
  const topClock = boardOrientation === "white" ? blackTime : whiteTime;
  const bottomClock = boardOrientation === "white" ? whiteTime : blackTime;

  return (
    <div className="mx-auto max-w-7xl px-6 lg:px-10">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left/Center: Chessboard & Clocks */}
        <div className="lg:col-span-7">
          <div className="mx-auto w-full max-w-[min(640px,calc(100vh-11rem))] rounded-xl border border-gold/25 bg-walnut p-2 shadow-[0_28px_80px_rgba(0,0,0,0.65)] sm:p-2.5">
            {/* Top Player Bar */}
            <div className="mb-1.5 flex items-center justify-between rounded-lg border border-gold/15 bg-forest/70 px-3 py-1.5">
              <div className="flex min-w-0 items-center gap-2.5">
                {topPlayerIsBot ? (
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-gold/40">
                    <Image
                      src={selectedBot.avatar}
                      alt={selectedBot.name}
                      fill
                      sizes="28px"
                      className="object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-walnut text-gold">
                    <Crown className="h-3.5 w-3.5" />
                  </div>
                )}
                <div className="flex min-w-0 items-baseline gap-2 truncate">
                  <p className="truncate text-sm font-semibold text-ivory">
                    {topPlayerIsBot ? selectedBot.name : "You"}
                  </p>
                  <p className="hidden truncate font-mono text-[11px] text-ivory-muted sm:inline">
                    {topPlayerIsBot
                      ? `${selectedBot.rating} · ${selectedBot.personality}`
                      : `Playing ${playerColor}`}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                {isThinking && topPlayerIsBot && (
                  <span className="font-mono text-xs text-gold animate-pulse">
                    Thinking…
                  </span>
                )}
                <div className="flex items-center gap-1.5 rounded-md border border-gold/20 bg-walnut px-2.5 py-1 font-mono text-sm font-medium text-ivory">
                  <Clock className="h-3.5 w-3.5 text-gold" />
                  <span>{formatClock(topClock)}</span>
                </div>
              </div>
            </div>

            {/* Chessboard */}
            <div className="relative overflow-hidden rounded-md border border-gold/25">
              <Chessboard
                options={{
                  id: "checkmate-play-board",
                  position: game.fen(),
                  boardOrientation,
                  onPieceDrop: handlePieceDrop,
                  onSquareClick: handleSquareClick,
                  squareStyles,
                  darkSquareStyle: { backgroundColor: boardTheme.dark },
                  lightSquareStyle: { backgroundColor: boardTheme.light },
                  dropSquareStyle: {
                    boxShadow: "inset 0 0 0 2px #C5A059",
                  },
                  darkSquareNotationStyle: {
                    color: boardTheme.notationDark,
                    fontSize: "11px",
                    fontWeight: 500,
                    opacity: 0.85,
                  },
                  lightSquareNotationStyle: {
                    color: boardTheme.notationLight,
                    fontSize: "11px",
                    fontWeight: 600,
                    opacity: 0.9,
                  },
                  animationDurationInMs: 180,
                  showNotation: true,
                }}
              />

              {/* Promotion Modal */}
              {pendingPromotion && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-forest/80 backdrop-blur-sm">
                  <div className="rounded-xl border border-gold/40 bg-walnut p-5 text-center shadow-2xl">
                    <p className="font-serif text-lg font-semibold text-ivory">
                      Promote Pawn
                    </p>
                    <div className="mt-4 flex gap-3">
                      {(["q", "r", "b", "n"] as const).map((piece) => (
                        <button
                          key={piece}
                          type="button"
                          onClick={() =>
                            executePlayerMove(
                              pendingPromotion.from,
                              pendingPromotion.to,
                              piece
                            )
                          }
                          className="flex h-12 w-12 items-center justify-center rounded-lg border border-gold/30 bg-forest text-sm font-semibold uppercase text-gold-bright hover:border-gold hover:bg-gold hover:text-walnut"
                        >
                          {piece === "q"
                            ? "Q"
                            : piece === "r"
                              ? "R"
                              : piece === "b"
                                ? "B"
                                : "N"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Pre-game Overlay */}
              {!gameStarted && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-forest/60 backdrop-blur-[2px]">
                  <button
                    type="button"
                    id="start-match-overlay-btn"
                    onClick={() => startNewGame()}
                    className="inline-flex items-center gap-3 rounded-xl bg-gold px-7 py-4 text-sm font-semibold tracking-wide text-walnut shadow-2xl transition-transform hover:scale-105 hover:bg-gold-bright"
                  >
                    <Play className="h-4 w-4 fill-walnut" />
                    <span>Start Match vs. {selectedBot.name}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Player Bar */}
            <div className="mt-1.5 flex items-center justify-between rounded-lg border border-gold/15 bg-forest/70 px-3 py-1.5">
              <div className="flex min-w-0 items-center gap-2.5">
                {!topPlayerIsBot ? (
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-gold/40">
                    <Image
                      src={selectedBot.avatar}
                      alt={selectedBot.name}
                      fill
                      sizes="28px"
                      className="object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-walnut text-gold">
                    <Crown className="h-3.5 w-3.5" />
                  </div>
                )}
                <div className="flex min-w-0 items-baseline gap-2 truncate">
                  <p className="truncate text-sm font-semibold text-ivory">
                    {!topPlayerIsBot ? selectedBot.name : "You"}
                  </p>
                  <p className="hidden truncate font-mono text-[11px] text-ivory-muted sm:inline">
                    {!topPlayerIsBot
                      ? `${selectedBot.rating} Elo`
                      : `Playing ${playerColor}`}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 rounded-md border border-gold/20 bg-walnut px-2.5 py-1 font-mono text-sm font-medium text-ivory">
                <Clock className="h-3.5 w-3.5 text-gold" />
                <span>{formatClock(bottomClock)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Setup, Controls, Move History */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Opponent & Setup Panel */}
          <div className="rounded-2xl border border-gold/20 bg-walnut p-6">
            <div className="flex items-center justify-between">
              <h1 className="font-serif text-2xl font-semibold text-ivory">
                Match Setup
              </h1>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  id="sound-toggle-btn"
                  aria-label={soundEnabled ? "Mute sounds" : "Enable sounds"}
                  onClick={() => setSoundEnabled((s) => !s)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gold/20 bg-forest text-ivory-muted transition-colors hover:border-gold/50 hover:text-gold"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </button>
                <span className="font-mono text-xs text-gold">
                  Single-Player
                </span>
              </div>
            </div>

            {/* Bot Selector */}
            <div className="mt-5">
              <label
                htmlFor="bot-select"
                className="block font-mono text-xs tracking-wider text-ivory-muted uppercase"
              >
                AI Opponent
              </label>
              <select
                id="bot-select"
                value={selectedBot.id}
                onChange={(e) => {
                  const next = getBotById(e.target.value);
                  setSelectedBot(next);
                  if (gameStarted) startNewGame(playerColor, next);
                }}
                className="mt-2 w-full rounded-lg border border-gold/25 bg-forest px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
              >
                {AI_BOTS.map((bot) => (
                  <option key={bot.id} value={bot.id}>
                    {bot.name} ({bot.rating} · {bot.personality})
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs italic text-ivory-muted">
                &ldquo;{selectedBot.greeting}&rdquo;
              </p>
            </div>

            {/* Color & Time Control */}
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <span className="block font-mono text-xs tracking-wider text-ivory-muted uppercase">
                  Play As
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["white", "black"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setPlayerColor(c);
                        setBoardOrientation(c);
                        if (gameStarted) startNewGame(c);
                      }}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                        playerColor === c
                          ? "bg-gold text-walnut"
                          : "border border-gold/20 bg-forest text-ivory-muted hover:text-ivory"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block font-mono text-xs tracking-wider text-ivory-muted uppercase">
                  Time Control
                </span>
                <select
                  aria-label="Time Control"
                  value={timeControl.id}
                  onChange={(e) => {
                    const nextTc =
                      TIME_CONTROLS.find((t) => t.id === e.target.value) ??
                      TIME_CONTROLS[2];
                    setTimeControl(nextTc);
                    if (gameStarted) startNewGame(playerColor, selectedBot, nextTc);
                  }}
                  className="mt-2 w-full rounded-lg border border-gold/25 bg-forest px-3 py-2 text-xs text-ivory focus:border-gold focus:outline-none"
                >
                  {TIME_CONTROLS.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Board Theme Selector */}
            <div className="mt-4">
              <BoardThemePicker
                activeTheme={boardTheme}
                onSelect={setBoardTheme}
              />
            </div>

            {/* Action Buttons */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                id="play-new-game-btn"
                onClick={() => startNewGame()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gold px-3 py-2.5 text-xs font-semibold text-walnut transition-colors hover:bg-gold-bright"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{gameStarted ? "Restart" : "New Game"}</span>
              </button>

              <button
                type="button"
                id="play-undo-btn"
                onClick={handleUndo}
                disabled={!gameStarted || isThinking || Boolean(gameOverState)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gold/25 bg-forest px-3 py-2.5 text-xs font-medium text-ivory transition-colors hover:border-gold/60 disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Undo</span>
              </button>

              <button
                type="button"
                id="play-flip-btn"
                onClick={() =>
                  setBoardOrientation((o) => (o === "white" ? "black" : "white"))
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gold/25 bg-forest px-3 py-2.5 text-xs font-medium text-ivory transition-colors hover:border-gold/60"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>Flip</span>
              </button>

              <button
                type="button"
                id="play-resign-btn"
                onClick={handleResign}
                disabled={!gameStarted || Boolean(gameOverState)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gold/25 bg-forest px-3 py-2.5 text-xs font-medium text-ivory transition-colors hover:border-red-400/60 hover:text-red-300 disabled:opacity-40"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Resign</span>
              </button>
            </div>
          </div>

          {/* Game Over Banner */}
          {gameOverState && (
            <div className="rounded-2xl border border-gold/50 bg-forest-light p-6">
              <p className="font-mono text-xs tracking-widest text-gold uppercase">
                Match Complete
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ivory">
                {gameOverState.reason}
              </h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/analysis"
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-xs font-semibold text-walnut hover:bg-gold-bright"
                >
                  <LineChart className="h-4 w-4" />
                  <span>Review in Analysis</span>
                </Link>
                <button
                  type="button"
                  onClick={() => startNewGame()}
                  className="inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-walnut px-4 py-2.5 text-xs font-medium text-ivory hover:border-gold"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Rematch</span>
                </button>
              </div>
            </div>
          )}

          {/* Move History */}
          <div className="flex flex-1 flex-col rounded-2xl border border-gold/20 bg-walnut p-6">
            <div className="flex items-center justify-between border-b border-gold/15 pb-3">
              <h2 className="font-serif text-xl font-semibold text-ivory">
                Move History
              </h2>
              <span className="font-mono text-xs text-ivory-muted">
                {game.history().length} plies
              </span>
            </div>

            <div className="mt-4 max-h-64 flex-1 overflow-y-auto pr-1">
              {moveRows.length === 0 ? (
                <p className="py-8 text-center text-sm text-ivory-muted">
                  Moves will appear here once the match begins.
                </p>
              ) : (
                <div className="space-y-1 font-mono text-xs">
                  {moveRows.map((row) => (
                    <div
                      key={row.num}
                      className="grid grid-cols-12 rounded px-2 py-1.5 odd:bg-forest/40"
                    >
                      <span className="col-span-2 text-slate-muted">
                        {row.num}.
                      </span>
                      <span className="col-span-5 font-medium text-ivory">
                        {row.white}
                      </span>
                      <span className="col-span-5 text-ivory-muted">
                        {row.black ?? ""}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PlayPage() {
  return (
    <div className="flex min-h-screen flex-col bg-forest text-ivory">
      <Navbar />
      <main className="flex-1 pt-22 pb-10 lg:pt-22">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-6 py-20 text-center text-ivory-muted">
              Loading the Walnut Arena…
            </div>
          }
        >
          <PlayArenaContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
