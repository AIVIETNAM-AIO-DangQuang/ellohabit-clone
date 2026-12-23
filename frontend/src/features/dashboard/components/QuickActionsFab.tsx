"use client";

import { BarChart3, Calendar, CheckSquare, Plus, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LoggedUndoPayload } from "./DashboardHabitCard";

interface QuickActionsProps {
  onCreateHabit: () => void;
  onCreateTask: () => void;
}

export function QuickActionsBar({ onCreateHabit, onCreateTask }: QuickActionsProps) {
  return (
    <div aria-label="Thao tác nhanh" className="flex flex-wrap items-center gap-1.5">
      <Button variant="brand" size="sm" onClick={onCreateHabit} className="h-8 px-3 text-xs">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Tạo thói quen</span>
      </Button>

      <Button variant="primary" size="sm" onClick={onCreateTask} className="h-8 px-3 text-xs">
        <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Tạo nhiệm vụ</span>
      </Button>

      <Link
        href="/calendar"
        className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
      >
        <Calendar className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
        <span>Xem Lịch</span>
      </Link>

      <Link
        href="/analytics/reports"
        className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
      >
        <BarChart3 className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
        <span>Báo cáo chuỗi</span>
      </Link>
    </div>
  );
}

interface QuickActionsFabProps extends QuickActionsProps {
  undoPayload?: LoggedUndoPayload | null;
  isUndoing?: boolean;
  onUndo?: () => void;
}

/**
 * Column-aligned floating chrome matching HelloHabit:
 * - Bottom-left inside the 960px column: ephemeral Undo pill after logging a habit.
 * - Bottom-right inside the 960px column: 56px FAB with smooth + -> x rotation and animated Speed-Dial.
 */
export function QuickActionsFab({
  onCreateHabit,
  onCreateTask,
  undoPayload,
  isUndoing = false,
  onUndo,
}: QuickActionsFabProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 md:bottom-6 md:pl-[72px] lg:pl-20">
      <div className="mx-auto flex w-full max-w-[var(--layout-container-max)] items-end justify-between px-3 sm:px-4">
        {/* Bottom-left: HelloHabit floating Undo pill */}
        <div className="pointer-events-auto">
          {undoPayload && onUndo && (
            <button
              type="button"
              disabled={isUndoing}
              onClick={onUndo}
              aria-label={`Hoàn tác ${undoPayload.label}`}
              title={`Hoàn tác: ${undoPayload.label}`}
              style={{ borderColor: undoPayload.habitColor }}
              className="hh-animate-pop inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 bg-[var(--surface-card)] px-3.5 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-floating)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[160px] truncate">Hoàn tác</span>
            </button>
          )}
        </div>

        {/* Bottom-right: Speed-Dial & FAB anchored neatly inside column */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {open && (
            <div
              role="menu"
              aria-label="Menu tạo mới nhanh"
              className="hh-animate-dropdown flex origin-bottom-right flex-col gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-[var(--shadow-modal)]"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onCreateHabit();
                }}
                className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-subtle)]"
              >
                <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>Thói quen mới</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onCreateTask();
                }}
                className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-subtle)]"
              >
                <CheckSquare className="h-4 w-4 text-[var(--accent-emerald)]" aria-hidden="true" />
                <span>Nhiệm vụ mới</span>
              </button>
            </div>
          )}

          <Button
            variant="fab"
            size="fab"
            aria-label={open ? "Đóng menu tạo nhanh" : "Mở menu tạo nhanh"}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="h-[52px] w-[52px] sm:h-14 sm:w-14"
          >
            <Plus
              className={cn(
                "h-6 w-6 transition-transform duration-200 ease-out",
                open && "rotate-45",
              )}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </div>
  );
}
