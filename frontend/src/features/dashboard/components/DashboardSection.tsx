"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DashboardSectionProps {
  title: string;
  count: number;
  icon?: ReactNode;
  defaultOpen?: boolean;
  rightSlot?: ReactNode;
  children: ReactNode;
}

/**
 * HelloHabit-style collapsible group header: icon + bold 15px title on left, count + circular chevron on right.
 */
export function DashboardSection({
  title,
  count,
  icon,
  defaultOpen = true,
  rightSlot,
  children,
}: DashboardSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section aria-label={title} className="space-y-2">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] py-0.5 text-left text-[15px] font-bold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          {icon && <span className="text-[var(--text-primary)]">{icon}</span>}
          <span>{title}</span>
        </button>

        <div className="flex items-center gap-2.5">
          {rightSlot}
          <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
            {count}
          </span>
          <button
            type="button"
            aria-label={open ? `Thu gọn ${title}` : `Mở rộng ${title}`}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-150",
                !open && "-rotate-90",
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {open && <div>{children}</div>}
    </section>
  );
}
