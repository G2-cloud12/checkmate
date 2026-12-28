"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trophy, Puzzle, BookOpen, Swords, LineChart } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AI_BOTS } from "@/data/bots";
import { LESSONS, PUZZLES } from "@/data/curriculum";
import { loadProgress, setAnalysisPgn, type PlayerProgress } from "@/lib/progress";

export default function ProgressPage() {
  const [progress, setProgress] = useState<PlayerProgress | null>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      setProgress(loadProgress());
    });
  }, []);

  const data = progress ?? {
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

  const winRate =
    data.gamesPlayed > 0
      ? Math.round((data.wins / data.gamesPlayed) * 100)
      : 0;

  return (
    <div className="flex min-h-screen flex-col bg-forest text-ivory">
      <Navbar />

      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="border-b border-gold/15 pb-8">
            <p className="font-mono text-xs font-medium tracking-[0.25em] text-gold uppercase">
              Personal Ledger
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold text-ivory sm:text-5xl">
              My Progress
            </h1>
            <p className="mt-3 max-w-2xl text-base text-ivory-muted">
              Track your single-player matches, defeated AI personalities,
              tactical puzzle streak, and completed academy lessons.
            </p>
          </div>

          {/* Summary Metrics */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-gold/20 bg-walnut p-6">
              <div className="flex items-center gap-2 text-gold">
                <Swords className="h-4 w-4" />
                <span className="font-mono text-xs uppercase">Matches</span>
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-ivory">
                {data.gamesPlayed}
              </p>
              <p className="mt-1 text-xs text-ivory-muted">
                {data.wins}W · {data.draws}D · {data.losses}L ({winRate}% win)
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-walnut p-6">
              <div className="flex items-center gap-2 text-gold">
                <Trophy className="h-4 w-4" />
                <span className="font-mono text-xs uppercase">
                  Bots Defeated
                </span>
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-ivory">
                {data.defeatedBotIds.length} / {AI_BOTS.length}
              </p>
              <p className="mt-1 text-xs text-ivory-muted">
                Unique AI personalities beaten
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-walnut p-6">
              <div className="flex items-center gap-2 text-gold">
                <Puzzle className="h-4 w-4" />
                <span className="font-mono text-xs uppercase">Puzzles</span>
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-ivory">
                {data.solvedPuzzleIds.length} / {PUZZLES.length}
              </p>
              <p className="mt-1 text-xs text-ivory-muted">
                Current streak: {data.puzzleStreak}
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-walnut p-6">
              <div className="flex items-center gap-2 text-gold">
                <BookOpen className="h-4 w-4" />
                <span className="font-mono text-xs uppercase">Lessons</span>
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-ivory">
                {data.completedLessonIds.length} / {LESSONS.length}
              </p>
              <p className="mt-1 text-xs text-ivory-muted">
                Across all 4 skill tiers
              </p>
            </div>
          </div>

          {/* Bot Checklist */}
          <div className="mt-14">
            <h2 className="font-serif text-2xl font-semibold text-ivory">
              Club Opponents Checklist
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {AI_BOTS.map((bot) => {
                const beaten = data.defeatedBotIds.includes(bot.id);
                return (
                  <Link
                    key={bot.id}
                    href={`/play?bot=${bot.id}`}
                    className={`flex items-center gap-3.5 rounded-xl border p-4 transition-colors ${
                      beaten
                        ? "border-gold/55 bg-walnut-elevated"
                        : "border-gold/15 bg-walnut opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-gold/30">
                      <Image
                        src={bot.avatar}
                        alt={bot.name}
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ivory">
                        {bot.name}
                      </p>
                      <p className="font-mono text-[11px] text-gold">
                        {bot.rating} · {beaten ? "Defeated" : "Undefeated"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Recent Games */}
          <div className="mt-14">
            <h2 className="font-serif text-2xl font-semibold text-ivory">
              Recent Matches
            </h2>
            {data.recentGames.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-gold/15 bg-walnut p-8 text-center">
                <p className="text-sm text-ivory-muted">
                  You haven&apos;t completed a match yet. Challenge an AI
                  opponent to record your first game.
                </p>
                <Link
                  href="/play"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-xs font-semibold text-walnut hover:bg-gold-bright"
                >
                  Play Your First Match
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {data.recentGames.map((g) => (
                  <div
                    key={g.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold/15 bg-walnut px-5 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ivory">
                        vs. {g.botName} ({g.botRating}) ·{" "}
                        <span className="capitalize text-gold">
                          {g.result}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-ivory-muted">
                        {g.reason} · {g.movesCount} moves · Played as{" "}
                        {g.playerColor}
                      </p>
                    </div>

                    <Link
                      href="/analysis"
                      onClick={() => setAnalysisPgn(g.pgn)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-forest px-3.5 py-2 text-xs font-medium text-gold-bright hover:border-gold"
                    >
                      <LineChart className="h-3.5 w-3.5" />
                      <span>Review</span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
