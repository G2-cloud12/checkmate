"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Play, Bot } from "lucide-react";
import ChessboardPreview from "./ChessboardPreview";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-forest pt-28 pb-20 lg:pt-36 lg:pb-28">
      {/* Subtle warm antique gold ambient light behind the board */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-0 h-[540px] w-[540px] rounded-full bg-gold/[0.06] blur-[140px]"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
        {/* Editorial Copy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="mb-5 font-mono text-xs font-medium tracking-[0.26em] text-gold uppercase">
            Traditional Single-Player Chess Club
          </p>

          <h1 className="font-serif text-5xl leading-[1.05] font-semibold tracking-tight text-ivory sm:text-6xl lg:text-[4.25rem]">
            Master the Art of Chess.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory-muted sm:text-lg">
            Step into a private sanctuary built for individual mastery. Face
            distinct Stockfish AI personalities, train across four structured
            skill tiers, and refine every move in quiet concentration.
          </p>

          {/* Primary Actions */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/play"
              id="hero-play-chess-btn"
              className="group inline-flex items-center gap-3 rounded-lg bg-gold px-7 py-4 text-sm font-semibold tracking-wide text-walnut transition-all duration-300 hover:bg-gold-bright hover:shadow-[0_0_32px_rgba(197,160,89,0.28)]"
            >
              <Play className="h-4 w-4 fill-walnut transition-transform duration-300 group-hover:scale-110" />
              <span>Play Chess</span>
            </Link>

            <Link
              href="/opponents"
              id="hero-meet-opponents-btn"
              className="inline-flex items-center gap-2.5 rounded-lg border border-gold/25 bg-walnut/90 px-6 py-4 text-sm font-medium tracking-wide text-ivory transition-all duration-300 hover:border-gold/60 hover:bg-walnut-elevated"
            >
              <Bot className="h-4 w-4 text-gold" />
              <span>Meet AI Opponents</span>
            </Link>
          </div>

          {/* Club Details */}
          <div className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-gold/15 pt-7">
            <div>
              <p className="font-mono text-xs tracking-wider text-ivory-muted uppercase">
                Opponents
              </p>
              <p className="mt-1 text-sm font-medium text-ivory">
                7 AI Personalities
              </p>
            </div>
            <div>
              <p className="font-mono text-xs tracking-wider text-ivory-muted uppercase">
                Board Craft
              </p>
              <p className="mt-1 text-sm font-medium text-ivory">
                Walnut &amp; Ivory
              </p>
            </div>
            <div>
              <p className="font-mono text-xs tracking-wider text-ivory-muted uppercase">
                Engine
              </p>
              <p className="mt-1 text-sm font-medium text-ivory">
                Stockfish Powered
              </p>
            </div>
          </div>
        </motion.div>

        {/* Interactive Chessboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <ChessboardPreview />
        </motion.div>
      </div>
    </section>
  );
}
