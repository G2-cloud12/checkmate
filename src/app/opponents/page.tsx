"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Swords, CheckCircle2, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AI_BOTS, type SkillTier } from "@/data/bots";
import { loadProgress } from "@/lib/progress";

const TIERS: Array<"All" | SkillTier> = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

export default function OpponentsPage() {
  const [selectedTier, setSelectedTier] = useState<"All" | SkillTier>("All");
  const [defeatedIds, setDefeatedIds] = useState<string[]>([]);

  useEffect(() => {
    Promise.resolve().then(() => {
      setDefeatedIds(loadProgress().defeatedBotIds);
    });
  }, []);

  const filteredBots =
    selectedTier === "All"
      ? AI_BOTS
      : AI_BOTS.filter((b) => b.tier === selectedTier);

  return (
    <div className="flex min-h-screen flex-col bg-forest text-ivory">
      <Navbar />

      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* Header */}
          <div className="flex flex-col justify-between gap-8 border-b border-gold/15 pb-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium tracking-[0.25em] text-gold uppercase">
                The Club Roster
              </p>
              <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ivory sm:text-5xl">
                Seven Distinct AI Opponents
              </h1>
              <p className="mt-4 text-base leading-relaxed text-ivory-muted">
                Powered by Stockfish with bespoke personality weighting—from
                patient club hosts to aggressive tacticians and a 2600+
                Grandmaster.
              </p>
            </div>

            {/* Tier Filter */}
            <div className="flex flex-wrap gap-2">
              {TIERS.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSelectedTier(tier)}
                  className={`rounded-lg px-4 py-2 text-xs font-medium tracking-wide transition-colors ${
                    selectedTier === tier
                      ? "bg-gold text-walnut font-semibold"
                      : "border border-gold/20 bg-walnut text-ivory-muted hover:border-gold/50 hover:text-ivory"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Bot Cards Grid */}
          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredBots.map((bot, idx) => {
              const isDefeated = defeatedIds.includes(bot.id);
              return (
                <motion.article
                  key={bot.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gold/20 bg-walnut transition-all duration-300 hover:-translate-y-1 hover:border-gold/55"
                >
                  <div>
                    {/* Portrait */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-gold/15">
                      <Image
                        src={bot.avatar}
                        alt={`${bot.name} — ${bot.personality}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-walnut via-transparent to-transparent" />

                      <div className="absolute top-4 right-4 flex items-center gap-2">
                        {isDefeated && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-gold/50 bg-forest/90 px-2.5 py-1 text-[11px] font-medium text-gold-bright">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Defeated
                          </span>
                        )}
                        <span className="rounded-md border border-gold/30 bg-walnut/90 px-2.5 py-1 font-mono text-xs font-medium text-gold-bright">
                          {bot.rating} Elo
                        </span>
                      </div>
                    </div>

                    {/* Bio & Personality */}
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
                          {bot.tier} · {bot.personality}
                        </span>
                      </div>

                      <h2 className="mt-2 font-serif text-2xl font-semibold text-ivory">
                        {bot.name}
                      </h2>
                      <p className="text-xs font-medium text-ivory-muted">
                        {bot.title}
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-ivory-muted">
                        {bot.bio}
                      </p>

                      <div className="mt-4 rounded-lg border border-gold/15 bg-forest/60 px-3.5 py-2.5">
                        <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-gold uppercase">
                          <Sparkles className="h-3 w-3" />
                          Playing Style
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ivory">
                          {bot.playingStyle}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Challenge CTA */}
                  <div className="border-t border-gold/15 p-6 pt-4">
                    <Link
                      href={`/play?bot=${bot.id}`}
                      id={`challenge-${bot.id}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-semibold text-walnut transition-colors hover:bg-gold-bright"
                    >
                      <Swords className="h-4 w-4" />
                      <span>Challenge {bot.name.split(" ")[0]}</span>
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
