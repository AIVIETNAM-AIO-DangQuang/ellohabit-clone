"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  variant?: "rail" | "inline" | "icon";
  className?: string;
}

export function ThemeToggle({ variant = "inline", className }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  if (variant === "rail") {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
        onClick={toggleTheme}
        className={cn(
          "relative inline-flex h-7 w-12 cursor-pointer items-center rounded-full border border-neutral-700 p-0.5 transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
          isDark ? "bg-[var(--brand-primary)]" : "bg-neutral-800",
          className,
        )}
      >
        <span
          className={cn(
            "flex h-5 w-5 items-center justify-center rounded-full bg-white text-neutral-900 transition-transform duration-150",
            isDark ? "translate-x-5" : "translate-x-0",
          )}
        >
          {isDark ? (
            <Moon className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Sun className="h-3 w-3" aria-hidden="true" />
          )}
        </span>
      </button>
    );
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
        title={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
        className={cn(
          "flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-subtle)] text-[var(--text-primary)] transition-opacity hover:opacity-80",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
          className,
        )}
      >
        {isDark ? (
          <Sun className="h-[18px] w-[18px] text-[var(--accent-gold)]" aria-hidden="true" />
        ) : (
          <Moon className="h-[18px] w-[18px] text-[var(--text-primary)]" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
      className={cn(
        "inline-flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
        className,
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
      )}
      <span>{isDark ? "Chế độ sáng" : "Chế độ tối"}</span>
    </button>
  );
}
