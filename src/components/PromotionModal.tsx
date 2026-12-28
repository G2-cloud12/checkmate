"use client";

interface PromotionModalProps {
  color: "w" | "b";
  onSelect: (piece: "q" | "r" | "b" | "n") => void;
  onCancel?: () => void;
}

const PROMOTION_PIECES: Array<{
  code: "q" | "r" | "b" | "n";
  label: string;
  symbolW: string;
  symbolB: string;
}> = [
  { code: "q", label: "Queen", symbolW: "♕", symbolB: "♛" },
  { code: "r", label: "Rook", symbolW: "♖", symbolB: "♜" },
  { code: "b", label: "Bishop", symbolW: "♗", symbolB: "♝" },
  { code: "n", label: "Knight", symbolW: "♘", symbolB: "♞" },
];

export default function PromotionModal({
  color,
  onSelect,
  onCancel,
}: PromotionModalProps) {
  return (
    <div
      role="dialog"
      aria-label="Promote Pawn"
      className="absolute inset-0 z-20 flex items-center justify-center bg-forest/80 backdrop-blur-sm"
    >
      <div className="rounded-xl border border-gold/40 bg-walnut p-5 text-center shadow-2xl">
        <p className="font-serif text-lg font-semibold text-ivory">
          Promote {color === "w" ? "White" : "Black"} Pawn
        </p>
        <div className="mt-4 flex gap-3">
          {PROMOTION_PIECES.map((p) => (
            <button
              key={p.code}
              type="button"
              id={`promote-${p.code}`}
              aria-label={`Promote to ${p.label}`}
              onClick={() => onSelect(p.code)}
              className="flex h-14 w-14 flex-col items-center justify-center rounded-lg border border-gold/30 bg-forest text-gold-bright transition-colors hover:border-gold hover:bg-gold hover:text-walnut"
            >
              <span className="text-xl leading-none">
                {color === "w" ? p.symbolW : p.symbolB}
              </span>
              <span className="mt-1 text-[10px] font-semibold uppercase">
                {p.label}
              </span>
            </button>
          ))}
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-3 text-xs text-ivory-muted hover:text-ivory"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
