import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1 p-4 pb-2.5 sm:p-5 sm:pb-3", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-[15px] font-bold tracking-tight", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-[var(--text-secondary)]", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-4 pt-0 sm:p-5 sm:pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 sm:px-5",
        className,
      )}
      {...props}
    />
  );
}

interface ProgressCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Completion ratio clamped visually between 0 and 1. */
  progress: number;
  /** Translucent contextual tint color (e.g. from resolveHabitColors().tint). */
  tintColor: string;
  children: ReactNode;
}

/**
 * HelloHabit-signature compact 56px flat productivity card with proportional translucent progress wash.
 */
export function ProgressCard({
  progress,
  tintColor,
  className,
  children,
  ...props
}: ProgressCardProps) {
  const clampedPct = Math.max(0, Math.min(100, Math.round(progress * 100)));
  return (
    <div
      className={cn(
        "relative min-h-[56px] overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 py-2 transition-colors duration-150 hover:border-[var(--border-strong)]",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-300 ease-out"
        style={{ width: `${clampedPct}%`, backgroundColor: tintColor }}
      />
      <div className="relative z-10 flex min-h-[38px] items-center justify-between gap-2">{children}</div>
    </div>
  );
}

/**
 * Subtle desktop/tablet 2-column symmetry slot when a habit/task group has an odd item count.
 */
export function GhostCardSlot({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "hidden min-h-[56px] rounded-[var(--radius-md)] border border-[var(--border-subtle)]/50 bg-[var(--surface-card-ghost)] md:block",
        className,
      )}
    />
  );
}
