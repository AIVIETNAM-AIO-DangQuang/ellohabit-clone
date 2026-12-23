"use client";

import { Calendar, CheckCircle2, LayoutList, Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type HabitDisplayMode = "compact" | "weekly" | "monthly" | "yearly";

export interface ViewOption {
  id: string;
  label: string;
  count?: number;
}

interface ViewsDrawerProps {
  open: boolean;
  onClose: () => void;
  activeViewId: string;
  onSelectView: (viewId: string) => void;
  displayMode: HabitDisplayMode;
  onSelectDisplayMode: (mode: HabitDisplayMode) => void;
  views?: readonly ViewOption[];
  onSearchChange?: (debouncedQuery: string) => void;
}

const DEFAULT_VIEWS: readonly ViewOption[] = [
  { id: "today", label: "Chế độ xem hôm nay" },
  { id: "all_tasks", label: "Tất cả công việc" },
  { id: "all_habits", label: "Tất cả thói quen" },
];

const DISPLAY_MODES: readonly { id: HabitDisplayMode; label: string }[] = [
  { id: "compact", label: "Thu gọn" },
  { id: "weekly", label: "Hằng tuần" },
  { id: "monthly", label: "Hằng tháng" },
  { id: "yearly", label: "Hằng năm" },
];

export function ViewsDrawer({
  open,
  onClose,
  activeViewId,
  onSelectView,
  displayMode,
  onSelectDisplayMode,
  views = DEFAULT_VIEWS,
  onSearchChange,
}: ViewsDrawerProps) {
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    if (!onSearchChange) return;
    const handle = window.setTimeout(() => {
      onSearchChange(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(handle);
  }, [searchInput, onSearchChange]);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="left"
      title="Danh sách & Chế độ xem"
      footer={
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <Input
            aria-label="Tìm công việc và thói quen"
            placeholder="Tìm công việc & thói quen..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            clearable
            onClear={() => setSearchInput("")}
            className="pl-9"
          />
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Danh sách / Bộ lọc
          </p>
          <div className="space-y-1">
            {views.map((view) => {
              const selected = view.id === activeViewId;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => {
                    onSelectView(view.id);
                    onClose();
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-colors",
                    selected
                      ? "bg-[var(--surface-subtle)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {view.id === "today" ? (
                      <Calendar className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                    ) : view.id === "all_tasks" ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                    )}
                    <span>{view.label}</span>
                  </span>
                  {typeof view.count === "number" && (
                    <span className="tabular-nums text-xs text-[var(--text-secondary)]">
                      {view.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Hiển thị thói quen
          </p>
          <div className="space-y-1">
            {DISPLAY_MODES.map((mode) => {
              const selected = mode.id === displayMode;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    onSelectDisplayMode(mode.id);
                    onClose();
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-colors",
                    selected
                      ? "bg-[var(--surface-subtle)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]",
                  )}
                >
                  <LayoutList className="h-4 w-4 text-[var(--accent-violet)]" aria-hidden="true" />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
