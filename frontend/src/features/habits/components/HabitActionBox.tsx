"use client";

import { Check, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface HabitActionBoxProps {
  /** Completion ratio in [0, 1] */
  progressRatio: number;
  isCompleted: boolean;
  isBinary: boolean;
  habitColor: string;
  habitFg: string;
  disabled?: boolean;
  isLoading?: boolean;
  ariaLabel: string;
  title?: string;
  onClick: () => void;
}

const RECT_PERIMETER = 128; // Approximate perimeter of 33x33 rounded rect (rx=7)

/**
 * HelloHabit-signature 36×36px square habit action button:
 * - 0%: Crisp flat bordered square (`+` or `✓`) with high contrast in Light & OLED Dark Mode.
 * - Partial (0..1): Animated SVG perimeter progress stroke in the habit's contextual color.
 * - Completed (100%): Solid habit-colored fill with high-contrast checkmark + soft spring pop.
 */
export function HabitActionBox({
  progressRatio,
  isCompleted,
  isBinary,
  habitColor,
  habitFg,
  disabled = false,
  isLoading = false,
  ariaLabel,
  title,
  onClick,
}: HabitActionBoxProps) {
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const showPartialRing = !isCompleted && clamped > 0;
  const dashOffset = RECT_PERIMETER * (1 - clamped);

  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      title={title}
      aria-label={ariaLabel}
      aria-busy={isLoading || undefined}
      onClick={onClick}
      style={isCompleted ? { backgroundColor: habitColor, color: habitFg } : undefined}
      className={cn(
        "relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] transition-all duration-150 active:scale-[0.95]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--surface-card)]",
        "disabled:cursor-not-allowed disabled:opacity-45",
        isCompleted
          ? "border border-transparent"
          : "border border-[var(--border-strong)]/60 bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]",
      )}
    >
      {/* Animated SVG Segmented Perimeter Border for partial progress */}
      {showPartialRing && (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          className="pointer-events-none absolute -inset-px h-[36px] w-[36px]"
        >
          <rect
            x="1.5"
            y="1.5"
            width="33"
            height="33"
            rx="7"
            ry="7"
            fill="none"
            stroke={habitColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray={RECT_PERIMETER}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>
      )}

      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : isCompleted ? (
        <Check className="hh-animate-pop h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
      ) : isBinary ? (
        <Check className="h-4 w-4 opacity-70" strokeWidth={2.2} aria-hidden="true" />
      ) : (
        <Plus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
      )}
    </button>
  );
}
