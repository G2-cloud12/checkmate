import Link from "next/link";
import { CheckmateLogo } from "./Navbar";

const footerColumns = [
  {
    heading: "Single-Player Club",
    links: [
      { label: "Play vs. AI", href: "/play" },
      { label: "AI Opponents", href: "/opponents" },
      { label: "Tactical Puzzles", href: "/puzzles" },
      { label: "Stockfish Analysis", href: "/analysis" },
    ],
  },
  {
    heading: "Curriculum",
    links: [
      { label: "Beginner Foundations", href: "/learn?level=beginner" },
      { label: "Intermediate Tactics", href: "/learn?level=intermediate" },
      { label: "Advanced Strategy", href: "/learn?level=advanced" },
      { label: "Expert Studies", href: "/learn?level=expert" },
    ],
  },
  {
    heading: "Personal Study",
    links: [
      { label: "My Progress", href: "/progress" },
      { label: "Daily Challenge", href: "/puzzles" },
      { label: "Opening Repertoire", href: "/learn" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-gold/15 bg-walnut pt-16 pb-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CheckmateLogo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory-muted">
              A private single-player chess club dedicated to quiet study,
              distinct AI personalities, and classical craftsmanship.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {footerColumns.map((col) => (
              <div key={col.heading}>
                <h3 className="font-mono text-xs font-medium tracking-[0.2em] text-gold uppercase">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-ivory-muted transition-colors duration-200 hover:text-ivory"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-gold/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-muted">
            &copy; 2026 CHECKMATE Chess Club. All rights reserved.
          </p>
          <p className="font-mono text-xs tracking-wider text-slate-muted">
            Single-player sanctuary · Powered by Stockfish.
          </p>
        </div>
      </div>
    </footer>
  );
}
