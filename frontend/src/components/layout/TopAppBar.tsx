import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TopAppBarProps {
  title: string;
  subtitle?: string;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  contextualBg?: string;
  contextualFg?: string;
  className?: string;
}

export function TopAppBar({
  title,
  subtitle,
  leftSlot,
  rightSlot,
  contextualBg,
  contextualFg,
  className,
}: TopAppBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-20 border-b border-[var(--border-divider)] bg-[var(--surface-header)] transition-colors",
        className,
      )}
      style={contextualBg ? { backgroundColor: contextualBg, color: contextualFg } : undefined}
    >
      <div className="flex h-14 w-full items-center justify-between gap-2 px-3 sm:h-[60px] sm:px-4">
        <div className="flex min-w-[84px] shrink-0 items-center gap-1.5">{leftSlot}</div>

        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-[17px] font-bold tracking-tight sm:text-[18px]">{title}</h1>
          {subtitle && (
            <p
              className={cn(
                "truncate text-xs",
                contextualBg ? "opacity-80" : "text-[var(--text-secondary)]",
              )}
            >
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex min-w-[84px] shrink-0 items-center justify-end gap-1.5">
          {rightSlot}
        </div>
      </div>
    </header>
  );
}
