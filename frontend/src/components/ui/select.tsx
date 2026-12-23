import { ChevronDown } from "lucide-react";
import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  compact?: boolean;
}

/**
 * Unified Design System v2 Select control with crisp Lucide chevron and generous right padding.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, compact = false, id, children, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div className={cn(label ? "w-full space-y-1.5" : "inline-block")}>
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-[var(--text-primary)]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              "w-full appearance-none rounded-[var(--radius-sm)] border bg-[var(--surface-card)] pl-3 pr-9 text-[var(--text-primary)] transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
              "disabled:cursor-not-allowed disabled:opacity-50",
              compact ? "h-9 text-xs font-medium" : "h-11 text-sm",
              error
                ? "border-[var(--accent-coral)]"
                : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
              className,
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 h-4 w-4 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
        </div>
        {error && (
          <p role="alert" className="text-xs text-[var(--accent-coral)]">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Select.displayName = "Select";
