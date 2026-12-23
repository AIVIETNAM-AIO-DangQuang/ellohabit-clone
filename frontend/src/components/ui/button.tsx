import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer",
    "transition-[opacity,background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.98]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-canvas)]",
    "disabled:pointer-events-none disabled:opacity-45",
  ].join(" "),
  {
    variants: {
      variant: {
        brand: "bg-[var(--brand-primary)] text-white hover:opacity-88",
        primary: "bg-[var(--brand-ink)] text-[var(--brand-ink-fg)] hover:opacity-88",
        secondary:
          "bg-[var(--surface-secondary-btn)] text-[var(--text-primary)] hover:opacity-85",
        outline:
          "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]",
        ghost:
          "bg-transparent text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]",
        destructive: "bg-[var(--accent-coral)] text-white hover:opacity-88",
        fab: "rounded-full bg-[#1e1e1e] text-white shadow-[var(--shadow-modal)] hover:opacity-92 dark:bg-[#2c2c2c] dark:border dark:border-[#3e3e3e]",
      },
      size: {
        sm: "h-9 rounded-[var(--radius-sm)] px-3.5 text-xs",
        md: "h-11 rounded-[var(--radius-sm)] px-4 text-sm",
        lg: "h-12 rounded-[var(--radius-sm)] px-5 text-sm font-semibold",
        icon: "h-9 w-9 min-h-[36px] min-w-[36px] rounded-[var(--radius-sm)] p-0",
        "icon-touch": "h-11 w-11 min-h-[44px] min-w-[44px] rounded-[var(--radius-sm)] p-0",
        fab: "h-14 w-14 rounded-full p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, isLoading = false, disabled, children, type = "button", ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
