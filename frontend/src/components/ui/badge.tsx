import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium leading-none",
  {
    variants: {
      variant: {
        neutral: "bg-[var(--surface-subtle)] text-[var(--text-primary)]",
        brand: "bg-[var(--brand-primary)] text-white",
        success: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
        warning: "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
        danger: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-200",
        outline: "border border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
