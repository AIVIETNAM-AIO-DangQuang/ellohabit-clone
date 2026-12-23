import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, rows = 3, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            "w-full rounded-[var(--radius-sm)] border bg-[var(--surface-card)] px-3 py-2.5 text-sm text-[var(--text-primary)]",
            "placeholder:text-[var(--text-secondary)] transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
            error
              ? "border-[var(--accent-coral)]"
              : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
            className,
          )}
          {...props}
        />
        {error && (
          <p role="alert" className="text-xs text-[var(--accent-coral)]">
            {error}
          </p>
        )}
        {!error && hint && <p className="text-xs text-[var(--text-secondary)]">{hint}</p>}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
