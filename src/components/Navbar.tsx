"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Play Chess", href: "/play" },
  { label: "Opponents", href: "/opponents" },
  { label: "Learn", href: "/learn" },
  { label: "Puzzles", href: "/puzzles" },
  { label: "Analysis", href: "/analysis" },
  { label: "My Progress", href: "/progress" },
];

export function CheckmateLogo() {
  return (
    <Link
      href="/"
      id="nav-logo"
      className="group flex items-center gap-3 focus:outline-none"
    >
      <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-gold/40 bg-walnut transition-colors duration-300 group-hover:border-gold/80">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-gold transition-transform duration-300 group-hover:scale-105"
        >
          <path
            d="M12 2.5V5.5M10.5 4H13.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M8.5 8.5C8.5 6.8 10 5.5 12 5.5C14 5.5 15.5 6.8 15.5 8.5C15.5 9.8 14.7 10.9 13.7 11.4L15 16.5H9L10.3 11.4C9.3 10.9 8.5 9.8 8.5 8.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M7 19.5H17M8 16.5H16L16.5 19.5H7.5L8 16.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-serif text-xl font-semibold tracking-[0.18em] text-ivory transition-colors duration-300 group-hover:text-gold-bright">
          CHECKMATE
        </span>
      </div>
    </Link>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-gold/15 bg-forest/90 backdrop-blur-xl">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10"
      >
        <CheckmateLogo />

        {/* Desktop Links */}
        <ul className="hidden items-center gap-6 lg:flex xl:gap-8">
          {navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  id={`nav-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`relative py-1.5 text-sm font-medium tracking-wide transition-colors duration-200 ${
                    isActive
                      ? "text-gold-bright"
                      : "text-ivory-muted hover:text-ivory"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-gold" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop Action */}
        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/play"
            id="nav-play-cta"
            className="group inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold tracking-wide text-walnut transition-all duration-300 hover:bg-gold-bright hover:shadow-[0_0_24px_rgba(197,160,89,0.25)]"
          >
            <span>Play Now</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          id="mobile-menu-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gold/25 bg-walnut text-ivory transition-colors hover:border-gold/60 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden border-t border-gold/15 bg-walnut lg:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-5">
              {navLinks.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-3 text-base font-medium transition-colors ${
                      isActive
                        ? "bg-forest-light text-gold-bright"
                        : "text-ivory-muted hover:bg-white/[0.04] hover:text-ivory"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/play"
                onClick={() => setMobileOpen(false)}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-semibold text-walnut transition-colors hover:bg-gold-bright"
              >
                <span>Play Chess</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
