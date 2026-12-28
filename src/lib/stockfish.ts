import { Chess } from "chess.js";
import type { BotProfile } from "@/data/bots";
import { assetPath } from "./assets";

export interface EngineCandidate {
  multipv: number;
  uci: string;
  cp: number | null;
  mate: number | null;
  pv: string[];
}

export interface EngineAnalysisResult {
  evalCp: number; // from White's perspective in centipawns
  mateIn: number | null; // positive = White mates, negative = Black mates
  bestMoveUci: string;
  bestMoveSan: string;
  pvSan: string[];
}

class StockfishService {
  private worker: Worker | null = null;
  private readyPromise: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();

  private initWorker(): Promise<void> {
    if (typeof window === "undefined") {
      return Promise.reject(new Error("Stockfish only runs in the browser"));
    }
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise<void>((resolve, reject) => {
      try {
        const worker = new Worker(assetPath("/stockfish/stockfish.js"));
        this.worker = worker;

        const onMessage = (e: MessageEvent<string>) => {
          const line = typeof e.data === "string" ? e.data : "";
          if (line === "uciok") {
            worker.postMessage("isready");
          } else if (line === "readyok") {
            worker.removeEventListener("message", onMessage);
            resolve();
          }
        };

        worker.addEventListener("message", onMessage);
        worker.addEventListener("error", (err) => {
          this.worker = null;
          this.readyPromise = null;
          reject(err);
        });
        worker.postMessage("uci");
      } catch (err) {
        this.worker = null;
        this.readyPromise = null;
        reject(err);
      }
    });

    return this.readyPromise;
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = this.queue.then(task, task);
    this.queue = next.catch(() => undefined);
    return next;
  }

  public terminate(): void {
    if (this.worker) {
      this.worker.postMessage("quit");
      this.worker.terminate();
      this.worker = null;
      this.readyPromise = null;
    }
  }

  public async getBotMove(
    fen: string,
    bot: BotProfile
  ): Promise<{ from: string; to: string; promotion?: string }> {
    return this.enqueue(async () => {
      await this.initWorker();
      const worker = this.worker;
      if (!worker) throw new Error("Stockfish worker not initialized");

      const { skillLevel, moveTimeMs, multiPv, styleBias } = bot.engine;

      const candidates = await new Promise<EngineCandidate[]>((resolve) => {
        const map = new Map<number, EngineCandidate>();
        let fallbackBest = "";

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(stopTimeout);
          clearTimeout(hardTimeout);
          worker.removeEventListener("message", onMessage);
          const list = Array.from(map.values()).sort(
            (a, b) => a.multipv - b.multipv
          );
          if (list.length === 0 && fallbackBest && fallbackBest !== "(none)") {
            list.push({
              multipv: 1,
              uci: fallbackBest,
              cp: 0,
              mate: null,
              pv: [fallbackBest],
            });
          }
          resolve(list);
        };

        const stopTimeout = setTimeout(() => {
          worker.postMessage("stop");
        }, moveTimeMs + 800);

        const hardTimeout = setTimeout(() => {
          finish();
        }, moveTimeMs + 1800);

        const onMessage = (e: MessageEvent<string>) => {
          const line = typeof e.data === "string" ? e.data : "";

          if (line.startsWith("info ") && line.includes(" pv ")) {
            const multipvMatch = line.match(/multipv (\d+)/);
            const pvIndex = multipvMatch ? parseInt(multipvMatch[1], 10) : 1;
            const cpMatch = line.match(/score cp (-?\d+)/);
            const mateMatch = line.match(/score mate (-?\d+)/);
            const pvMatch = line.match(/ pv (.+)$/);

            if (pvMatch) {
              const pvMoves = pvMatch[1].trim().split(/\s+/);
              map.set(pvIndex, {
                multipv: pvIndex,
                uci: pvMoves[0],
                cp: cpMatch ? parseInt(cpMatch[1], 10) : null,
                mate: mateMatch ? parseInt(mateMatch[1], 10) : null,
                pv: pvMoves,
              });
            }
          } else if (line.startsWith("bestmove ")) {
            fallbackBest = line.split(/\s+/)[1] || "";
            finish();
          }
        };

        worker.addEventListener("message", onMessage);
        worker.postMessage(`setoption name Skill Level value ${skillLevel}`);
        worker.postMessage(`setoption name MultiPV value ${multiPv}`);
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go movetime ${moveTimeMs}`);
      });

      const chosenUci = selectMoveByPersonality(fen, candidates, styleBias);
      return {
        from: chosenUci.slice(0, 2),
        to: chosenUci.slice(2, 4),
        promotion: chosenUci.length > 4 ? chosenUci[4] : undefined,
      };
    });
  }

  public async analyzePosition(
    fen: string,
    depth = 12,
    moveTimeMs = 800
  ): Promise<EngineAnalysisResult> {
    const chess = new Chess(fen);
    if (chess.isCheckmate()) {
      const winnerIsWhite = chess.turn() === "b";
      return {
        evalCp: winnerIsWhite ? 10000 : -10000,
        mateIn: 0,
        bestMoveUci: "",
        bestMoveSan: "",
        pvSan: [],
      };
    }
    if (chess.isDraw()) {
      return {
        evalCp: 0,
        mateIn: null,
        bestMoveUci: "",
        bestMoveSan: "",
        pvSan: [],
      };
    }

    return this.enqueue(async () => {
      await this.initWorker();
      const worker = this.worker;
      if (!worker) throw new Error("Stockfish worker not initialized");

      const isWhiteTurn = chess.turn() === "w";

      return new Promise<EngineAnalysisResult>((resolve) => {
        let latestCp = 0;
        let latestMate: number | null = null;
        let latestPv: string[] = [];
        let settled = false;

        const finish = (bestUci: string) => {
          if (settled) return;
          settled = true;
          clearTimeout(stopTimeout);
          clearTimeout(hardTimeout);
          worker.removeEventListener("message", onMessage);

          const pvSan: string[] = [];
          const temp = new Chess(fen);
          for (const uci of latestPv.slice(0, 6)) {
            try {
              const m = temp.move({
                from: uci.slice(0, 2),
                to: uci.slice(2, 4),
                promotion: uci.length > 4 ? uci[4] : undefined,
              });
              if (m) pvSan.push(m.san);
              else break;
            } catch {
              break;
            }
          }

          const evalCp = isWhiteTurn ? latestCp : -latestCp;
          const mateIn =
            latestMate === null
              ? null
              : isWhiteTurn
                ? latestMate
                : -latestMate;

          resolve({
            evalCp,
            mateIn,
            bestMoveUci: bestUci,
            bestMoveSan: pvSan[0] || bestUci,
            pvSan,
          });
        };

        const stopTimeout = setTimeout(() => {
          worker.postMessage("stop");
        }, moveTimeMs + 900);

        const hardTimeout = setTimeout(() => {
          finish(latestPv[0] || "");
        }, moveTimeMs + 1800);

        const onMessage = (e: MessageEvent<string>) => {
          const line = typeof e.data === "string" ? e.data : "";
          if (line.startsWith("info ") && line.includes(" pv ")) {
            const cpMatch = line.match(/score cp (-?\d+)/);
            const mateMatch = line.match(/score mate (-?\d+)/);
            const pvMatch = line.match(/ pv (.+)$/);
            if (cpMatch) {
              latestCp = parseInt(cpMatch[1], 10);
              latestMate = null;
            }
            if (mateMatch) {
              latestMate = parseInt(mateMatch[1], 10);
            }
            if (pvMatch) {
              latestPv = pvMatch[1].trim().split(/\s+/);
            }
          } else if (line.startsWith("bestmove ")) {
            const bestUci = line.split(/\s+/)[1] || latestPv[0] || "";
            finish(bestUci);
          }
        };

        worker.addEventListener("message", onMessage);
        worker.postMessage("setoption name Skill Level value 20");
        worker.postMessage("setoption name MultiPV value 1");
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${depth} movetime ${moveTimeMs}`);
      });
    });
  }
}

function candidateScore(c: EngineCandidate): number {
  if (c.mate !== null) {
    return c.mate > 0 ? 10000 - c.mate : -10000 - c.mate;
  }
  return c.cp ?? 0;
}

function selectMoveByPersonality(
  fen: string,
  candidates: EngineCandidate[],
  styleBias: BotProfile["engine"]["styleBias"]
): string {
  if (candidates.length === 0) {
    const fallback = new Chess(fen).moves({ verbose: true });
    const pick = fallback[0];
    return `${pick.from}${pick.to}${pick.promotion ?? ""}`;
  }
  if (candidates.length === 1 || styleBias === "grandmaster") {
    return candidates[0].uci;
  }

  const bestScore = candidateScore(candidates[0]);

  if (styleBias === "forgiving") {
    // Beginner-friendly: pick randomly among top 4 moves within 180cp
    const pool = candidates.filter(
      (c) => bestScore - candidateScore(c) <= 180
    );
    const weighted = pool.length > 1 ? pool : candidates;
    const idx = Math.min(
      weighted.length - 1,
      Math.floor(Math.random() * Math.min(weighted.length, 4))
    );
    return weighted[idx].uci;
  }

  const tolerance =
    styleBias === "aggressive"
      ? 90
      : styleBias === "defensive"
        ? 65
        : styleBias === "positional"
          ? 50
          : styleBias === "tactical"
            ? 40
            : 25;

  const viable = candidates.filter(
    (c) => bestScore - candidateScore(c) <= tolerance
  );

  let bestChoice = viable[0];
  let bestHeuristic = -Infinity;

  for (const c of viable) {
    const temp = new Chess(fen);
    try {
      const move = temp.move({
        from: c.uci.slice(0, 2),
        to: c.uci.slice(2, 4),
        promotion: c.uci.length > 4 ? c.uci[4] : undefined,
      });
      if (!move) continue;

      let h = candidateScore(c) * 0.4;

      if (styleBias === "aggressive") {
        if (temp.inCheck()) h += 55;
        if (move.captured) h += 40;
        if (["4", "5", "6", "7"].includes(move.to[1])) h += 15;
      } else if (styleBias === "defensive") {
        if (move.san === "O-O" || move.san === "O-O-O") h += 60;
        if (!move.captured && !temp.inCheck()) h += 20;
      } else if (styleBias === "positional") {
        if (["d4", "e4", "d5", "e5", "c4", "c5"].includes(move.to)) h += 35;
        if (move.piece === "n" || move.piece === "b") h += 20;
      } else if (styleBias === "tactical") {
        if (temp.inCheck() || move.captured) h += 45;
      }

      if (h > bestHeuristic) {
        bestHeuristic = h;
        bestChoice = c;
      }
    } catch {
      continue;
    }
  }

  return bestChoice.uci;
}

export const stockfish = new StockfishService();
