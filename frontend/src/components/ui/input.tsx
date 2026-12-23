import { X } from "lucide-react";
import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  clearable?: boolean;
  onClear?: () => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, clearable, onClear, id, value, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const showClear = Boolean(clearable && value && String(value).length > 0 && onClear);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-[var(--text-primary)]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={inputId}
            value={value}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
            className={cn(
              "h-11 w-full rounded-[var(--radius-sm)] border bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)]",
              "placeholder:text-[var(--text-secondary)] transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error
                ? "border-[var(--accent-coral)] focus-visible:ring-[var(--accent-coral)]"
                : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
              showClear && "pr-9",
              className,
            )}
            {...props}
          />
          {showClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Xóa nội dung"
              className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-xs text-[var(--accent-coral)]">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={hintId} className="text-xs text-[var(--text-secondary)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";
