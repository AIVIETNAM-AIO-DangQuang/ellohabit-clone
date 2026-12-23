"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastItem extends ToastInput {
  id: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<ToastVariant, { icon: ReactNode; border: string }> = {
  success: {
    icon: <CheckCircle2 className="h-4 w-4 text-[var(--accent-emerald)]" aria-hidden="true" />,
    border: "border-emerald-300 dark:border-emerald-800/80",
  },
  error: {
    icon: <AlertCircle className="h-4 w-4 text-[var(--accent-coral)]" aria-hidden="true" />,
    border: "border-red-300 dark:border-red-800/80",
  },
  warning: {
    icon: <AlertCircle className="h-4 w-4 text-[var(--accent-orange)]" aria-hidden="true" />,
    border: "border-amber-300 dark:border-amber-800/80",
  },
  info: {
    icon: <Info className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />,
    border: "border-[var(--border-subtle)]",
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const variant = input.variant ?? "info";
      const duration = input.durationMs ?? 3500;
      // Keep stack compact (max 2 visible toasts) so rapid clicks never block UI
      setItems((prev) => [...prev.slice(-1), { ...input, id, variant }]);
      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-3 bottom-36 z-50 flex w-[min(340px,calc(100vw-1.5rem))] flex-col gap-2 md:right-6 md:bottom-24"
      >
        {items.map((item) => {
          const style = VARIANT_STYLES[item.variant];
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                "hh-animate-toast pointer-events-auto flex items-start gap-2.5 rounded-[var(--radius-md)] border bg-[var(--surface-card)] px-3.5 py-2.5 shadow-[var(--shadow-floating)]",
                style.border,
              )}
            >
              <div className="mt-0.5 shrink-0">{style.icon}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
                {item.description && (
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.description}</p>
                )}
                {item.actionLabel && item.onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      item.onAction?.();
                      dismiss(item.id);
                    }}
                    className="mt-1 cursor-pointer text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    {item.actionLabel}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Đóng thông báo"
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
