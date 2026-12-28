"use client";

import { BOARD_THEMES, type BoardTheme } from "@/lib/board-themes";

interface BoardThemePickerProps {
  activeTheme: BoardTheme;
  onSelect: (themeId: string) => void;
}

export default function BoardThemePicker({
  activeTheme,
  onSelect,
}: BoardThemePickerProps) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs tracking-wider text-ivory-muted uppercase">
          Board Theme
        </span>
        <span className="font-mono text-[11px] text-gold">
          {activeTheme.name}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-6 gap-2">
        {BOARD_THEMES.map((theme) => {
          const isSelected = theme.id === activeTheme.id;
          return (
            <button
              key={theme.id}
              type="button"
              id={`theme-${theme.id}`}
              title={theme.name}
              aria-label={`Select ${theme.name} board theme`}
              aria-pressed={isSelected}
              onClick={() => onSelect(theme.id)}
              className={`group relative aspect-square overflow-hidden rounded-lg border-2 transition-transform hover:scale-105 ${
                isSelected
                  ? "border-gold ring-2 ring-gold/40"
                  : "border-white/15 hover:border-gold/50"
              }`}
            >
              <div className="grid h-full w-full grid-cols-2 grid-rows-2">
                <span style={{ backgroundColor: theme.light }} />
                <span style={{ backgroundColor: theme.dark }} />
                <span style={{ backgroundColor: theme.dark }} />
                <span style={{ backgroundColor: theme.light }} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
