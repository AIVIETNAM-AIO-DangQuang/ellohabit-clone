import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/brand-mark";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
}

export function AuthCard({
  title,
  subtitle,
  children,
  footerText,
  footerLinkLabel,
  footerLinkHref,
}: AuthCardProps) {
  return (
    <div className="hh-animate-dialog w-full max-w-[420px] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8">
      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <BrandMark size="md" />
          <span>
            <span className="text-[var(--text-secondary)]">Hello</span>
            <span className="text-[var(--text-primary)]">Habit</span>
          </span>
        </div>
        <h1 className="mt-3 text-lg font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
      </div>

      {children}

      <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
        {footerText}{" "}
        <Link
          href={footerLinkHref}
          className="font-semibold text-[var(--brand-primary)] hover:underline"
        >
          {footerLinkLabel}
        </Link>
      </p>
    </div>
  );
}
