"use client";

import { useState, useEffect, useCallback } from "react";

export interface BoardTheme {
  id: string;
  name: string;
  dark: string;
  light: string;
  notationDark: string;
  notationLight: string;
  highlight: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  {
    id: "walnut",
    name: "Walnut Club",
    dark: "#5C3A21",
    light: "#EADBC8",
    notationDark: "#EADBC8",
    notationLight: "#5C3A21",
    highlight: "rgba(197, 160, 89, 0.42)",
  },
  {
    id: "classic",
    name: "Classic Green",
    dark: "#769656",
    light: "#EEEED2",
    notationDark: "#EEEED2",
    notationLight: "#769656",
    highlight: "rgba(246, 246, 105, 0.55)",
  },
  {
    id: "mahogany",
    name: "Mahogany",
    dark: "#6E2C23",
    light: "#F0D9B5",
    notationDark: "#F0D9B5",
    notationLight: "#6E2C23",
    highlight: "rgba(212, 175, 55, 0.45)",
  },
  {
    id: "blue",
    name: "Tournament Blue",
    dark: "#4B7399",
    light: "#EAE9D2",
    notationDark: "#EAE9D2",
    notationLight: "#4B7399",
    highlight: "rgba(105, 180, 235, 0.45)",
  },
  {
    id: "slate",
    name: "Obsidian Slate",
    dark: "#3A3D45",
    light: "#D6D8DC",
    notationDark: "#D6D8DC",
    notationLight: "#3A3D45",
    highlight: "rgba(197, 160, 89, 0.42)",
  },
  {
    id: "marble",
    name: "Emerald Marble",
    dark: "#2F5B4C",
    light: "#EFECE6",
    notationDark: "#EFECE6",
    notationLight: "#2F5B4C",
    highlight: "rgba(197, 160, 89, 0.45)",
  },
];

const THEME_STORAGE_KEY = "checkmate_board_theme_v1";

export function getBoardThemeById(id: string | null | undefined): BoardTheme {
  return BOARD_THEMES.find((t) => t.id === id) ?? BOARD_THEMES[0];
}

export function useBoardTheme(): [BoardTheme, (themeId: string) => void] {
  const [themeId, setThemeId] = useState<string>("walnut");

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (saved) setThemeId(saved);
      } catch {
        // Ignore storage errors
      }
    });
  }, []);

  const selectTheme = useCallback((nextId: string) => {
    setThemeId(nextId);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextId);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return [getBoardThemeById(themeId), selectTheme];
}
