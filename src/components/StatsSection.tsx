"use client";

import { motion } from "framer-motion";

const stats = [
  {
    value: "7",
    label: "AI Personalities",
    detail: "Distinct styles from 600 to 2600+ Elo",
  },
  {
    value: "4",
    label: "Skill Tiers",
    detail: "Beginner, Intermediate, Advanced & Expert",
  },
  {
    value: "100%",
    label: "Single-Player",
    detail: "Zero distractions, pure individual focus",
  },
  {
    value: "3600+",
    label: "Stockfish Depth",
    detail: "Grandmaster-grade live game analysis",
  },
];

export default function StatsSection() {
  return (
    <section className="border-y border-gold/15 bg-walnut py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-gold/15">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="lg:px-8 first:lg:pl-0 last:lg:pr-0"
            >
              <p className="font-serif text-4xl font-semibold tracking-tight text-gold-bright sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-3 text-sm font-semibold tracking-wide text-ivory uppercase">
                {stat.label}
              </p>
              <p className="mt-1.5 text-sm text-ivory-muted">{stat.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
