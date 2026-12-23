"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepperProps {
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  ariaLabel?: string;
  className?: string;
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 1_000_000,
  step = 1,
  unit,
  ariaLabel = "Điều chỉnh số lượng",
  className,
}: StepperProps) {
  const canDecrement = value - step >= min;
  const canIncrement = value + step <= max;

  const update = (raw: number) => {
    const clamped = Math.min(max, Math.max(min, Number(raw.toFixed(2))));
    onChange(clamped);
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-11 items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-1",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Giảm"
        disabled={!canDecrement}
        onClick={() => update(value - step)}
        className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-1 px-2">
        <input
          type="number"
          aria-label={ariaLabel}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed)) update(parsed);
          }}
          className="tabular-nums w-14 bg-transparent text-center text-sm font-semibold text-[var(--text-primary)] outline-none"
        />
        {unit && <span className="text-xs text-[var(--text-secondary)]">{unit}</span>}
      </div>

      <button
        type="button"
        aria-label="Tăng"
        disabled={!canIncrement}
        onClick={() => update(value + step)}
        className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
