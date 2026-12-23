"use client";

import type { ReactNode } from "react";
import { LeftBlackRail } from "@/components/layout/LeftBlackRail";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  subtitle?: string;
  topLeftSlot?: ReactNode;
  topRightSlot?: ReactNode;
  subHeaderSlot?: ReactNode;
  contextualBg?: string;
  contextualFg?: string;
  canvasVariant?: "tinted" | "plain";
  activePath?: string;
  children: ReactNode;
  className?: string;
}

/**
 * HelloHabit-inspired 3-tier flat architectural shell:
 * - Mobile (< 768px): TopAppBar + scrollable content + MobileBottomNav
 * - Tablet (768–1023px): Fixed 72px pure-black LeftBlackRail + TopAppBar + full content
 * - Desktop (>= 1024px): Fixed 80px pure-black LeftBlackRail + outer gutters + centered 960px column with hairline side borders
 */
export function AppShell({
  title,
  subtitle,
  topLeftSlot,
  topRightSlot,
  subHeaderSlot,
  contextualBg,
  contextualFg,
  canvasVariant = "tinted",
  activePath,
  children,
  className,
}: AppShellProps) {
  return (
    <div className={cn("flex min-h-dvh w-full bg-[var(--surface-gutter)]", className)}>
      <LeftBlackRail activePath={activePath} className="sticky top-0 h-dvh" />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopAppBar
          title={title}
          subtitle={subtitle}
          leftSlot={topLeftSlot}
          rightSlot={topRightSlot}
          contextualBg={contextualBg}
          contextualFg={contextualFg}
        />

        {subHeaderSlot && (
          <div className="w-full border-b border-[var(--border-divider)] bg-[var(--surface-header)]">
            {subHeaderSlot}
          </div>
        )}

        <main
          className={cn(
            "hh-animate-page relative mx-auto w-full max-w-[var(--layout-container-max)] flex-1 px-3 py-4 pb-28 sm:px-4 md:pb-12 lg:border-x lg:border-[var(--border-subtle)]",
            canvasVariant === "tinted"
              ? "bg-[var(--surface-canvas-tinted)]"
              : "bg-[var(--surface-canvas)]",
          )}
        >
          {children}
        </main>
      </div>

      <MobileBottomNav activePath={activePath} />
    </div>
  );
}
