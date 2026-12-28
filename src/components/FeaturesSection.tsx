"use client";

import Image from "next/image";
import Link from "next/link";
import { assetPath } from "@/lib/assets";
import { motion } from "framer-motion";
import {
  Swords,
  Puzzle,
  BookOpen,
  LineChart,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

const pillars = [
  {
    id: "play",
    href: "/play",
    number: "01",
    title: "Play vs. AI",
    subtitle: "Stockfish Personalities",
    description:
      "Face 7 unique computer opponents—from forgiving club hosts to relentless attacking tacticians—complete with chess clocks, move history, and unlimited undo.",
    action: "Start a Match",
    icon: Swords,
  },
  {
    id: "puzzles",
    href: "/puzzles",
    number: "02",
    title: "Puzzles & Daily Study",
    subtitle: "Tactical Vision",
    description:
      "Sharpen pattern recognition with curated combinations, mate-in-N challenges, and a fresh daily tactical puzzle calibrated for solo training.",
    action: "Solve Puzzles",
    icon: Puzzle,
  },
  {
    id: "learn",
    href: "/learn",
    number: "03",
    title: "Structured Learning",
    subtitle: "Four Skill Tiers",
    description:
      "Progress at your own pace through interactive lessons covering piece fundamentals, opening principles, middlegame strategy, and classical endgames.",
    action: "Open Curriculum",
    icon: BookOpen,
  },
  {
    id: "analysis",
    href: "/analysis",
    number: "04",
    title: "Engine Analysis",
    subtitle: "Stockfish Evaluation",
    description:
      "Inspect any completed match move by move with a live evaluation bar, best-move recommendations, and clear explanations of critical turning points.",
    action: "Analyze a Game",
    icon: LineChart,
  },
];

const skillLevels = [
  {
    level: "Beginner",
    elo: "400 – 900",
    href: "/learn?level=beginner",
    focus: "Chess rules, piece movements, checkmate basics, and guided games against Clara Vance.",
  },
  {
    level: "Intermediate",
    elo: "900 – 1500",
    href: "/learn?level=intermediate",
    focus: "Tactical motifs, opening fundamentals, positional play, puzzles, and post-game reviews.",
  },
  {
    level: "Advanced",
    elo: "1500 – 2000",
    href: "/learn?level=advanced",
    focus: "Opening preparation, sharp combinations, middlegame strategy, and rook endgame studies.",
  },
  {
    level: "Expert",
    elo: "2000 – 2600+",
    href: "/learn?level=expert",
    focus: "High-level Stockfish opponents, deep engine analysis, complex endgames, and calculation drills.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="relative bg-forest py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs font-medium tracking-[0.25em] text-gold uppercase">
            Four Pillars of Solo Mastery
          </p>
          <h2 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-ivory sm:text-5xl">
            Every Discipline, Elevated.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ivory-muted sm:text-lg">
            Designed with the quiet discipline of a traditional private chess
            club—everything you need to play, train, and study on your own
            schedule.
          </p>
        </motion.div>

        {/* 2x2 Pillar Grid */}
        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.id}
                id={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="group relative flex flex-col justify-between rounded-2xl border border-gold/15 bg-walnut p-8 transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:bg-walnut-elevated sm:p-10"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/30 bg-forest text-gold transition-colors duration-300 group-hover:border-gold/70 group-hover:bg-gold/10">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs tracking-widest text-slate-muted">
                      {item.number}
                    </span>
                  </div>

                  <p className="mt-7 font-mono text-xs tracking-[0.2em] text-gold uppercase">
                    {item.subtitle}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ivory">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ivory-muted sm:text-base">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 border-t border-gold/10 pt-5">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 text-sm font-medium text-gold transition-colors duration-200 group-hover:text-gold-bright"
                  >
                    <span>{item.action}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Four Skill Levels Band */}
        <div className="mt-24 border-t border-gold/15 pt-20">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.25em] text-gold uppercase">
                Structured Curriculum
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">
                Four Paths from First Move to Master
              </h2>
            </div>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 text-sm font-medium text-gold hover:text-gold-bright"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Explore All Lessons</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {skillLevels.map((tier) => (
              <Link
                key={tier.level}
                href={tier.href}
                className="group rounded-xl border border-gold/15 bg-forest-light/70 p-6 transition-all duration-300 hover:border-gold/50 hover:bg-walnut"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-2xl font-semibold text-ivory group-hover:text-gold-bright">
                    {tier.level}
                  </span>
                  <span className="font-mono text-[11px] text-gold">
                    {tier.elo}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ivory-muted">
                  {tier.focus}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Luxury Editorial Visual Showcase */}
        <div className="mt-20 grid gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.65 }}
            className="group relative overflow-hidden rounded-2xl border border-gold/15 bg-walnut lg:col-span-7"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src={assetPath("/images/chess-club-ambient.jpg")}
                alt="Private luxury chess salon with walnut chessboard and warm brass lighting"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="font-mono text-[11px] tracking-[0.22em] text-gold uppercase">
                The Salon Atmosphere
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                Crafted for Unbroken Concentration
              </h3>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="group relative overflow-hidden rounded-2xl border border-gold/15 bg-walnut lg:col-span-5"
          >
            <div className="relative aspect-[4/3] h-full w-full overflow-hidden lg:aspect-auto">
              <Image
                src={assetPath("/images/chess-study-editorial.jpg")}
                alt="Handcrafted walnut and ivory Staunton king and queen chess pieces"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/30 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="font-mono text-[11px] tracking-[0.22em] text-gold uppercase">
                Tactile Precision
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold text-ivory sm:text-3xl">
                Traditional Staunton Craft
              </h3>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
