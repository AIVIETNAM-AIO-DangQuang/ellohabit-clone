"use client";

import { X } from "lucide-react";
import { useEffect, useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  side?: "left" | "right" | "bottom";
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Sheet({
  open,
  onClose,
  side = "left",
  title,
  children,
  footer,
  className,
}: SheetProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const positionClass =
    side === "left"
      ? "hh-animate-sheet-left inset-y-0 left-0 h-full w-[min(300px,84vw)] border-r"
      : side === "right"
        ? "hh-animate-sheet-right inset-y-0 right-0 h-full w-[min(340px,88vw)] border-l"
        : "hh-animate-sheet-bottom inset-x-0 bottom-0 max-h-[85dvh] w-full rounded-t-[var(--radius-xl)] border-t";

  return (
    <div
      className="hh-animate-fade fixed inset-0 z-50 backdrop-blur-[2px]"
      style={{ backgroundColor: "var(--backdrop-scrim)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "fixed flex flex-col border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-modal)]",
          positionClass,
          className,
        )}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <h2 id={titleId} className="text-[15px] font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ngăn kéo"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5">{children}</div>

        {footer && (
          <div className="border-t border-[var(--border-subtle)] p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
