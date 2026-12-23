"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavItemActive, PRIMARY_NAV_ITEMS } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { BrandMark } from "@/components/ui/brand-mark";
import { cn } from "@/lib/utils";

interface LeftBlackRailProps {
  activePath?: string;
  className?: string;
}

/**
 * Architectural pure-black navigation rail for Tablet (768–1023px: 72px) and Desktop (>=1024px: 80px).
 * Matches HelloHabit's full-width charcoal active indicator and safe bottom ThemeToggle placement.
 */
export function LeftBlackRail({ activePath, className }: LeftBlackRailProps) {
  const routerPathname = usePathname();
  const pathname = activePath ?? routerPathname;

  return (
    <aside
      aria-label="Thanh điều hướng chính"
      className={cn(
        "hidden md:flex md:w-[72px] lg:w-20 shrink-0 flex-col items-center justify-between border-r border-[#1a1a1a] bg-[var(--surface-rail)] py-3 text-white",
        className,
      )}
    >
      <div className="flex w-full flex-col items-center gap-4">
        <Link
          href="/dashboard"
          aria-label="Trang chủ Hôm nay"
          className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--brand-primary)] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <BrandMark size="md" />
        </Link>

        <nav aria-label="Các mục chính" className="flex w-full flex-col items-center">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item, pathname);
            const NavIcon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={cn(
                  "flex h-14 w-full items-center justify-center transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-primary)]",
                  active
                    ? "bg-[var(--surface-rail-active)] text-white"
                    : "text-[#7a7a7a] hover:bg-[var(--surface-rail-hover)] hover:text-neutral-200",
                )}
              >
                <NavIcon
                  className="h-[22px] w-[22px]"
                  strokeWidth={active ? 2.25 : 1.85}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Extra bottom spacing ensures the theme switch is never obscured by dev overlays */}
      <div className="flex flex-col items-center pb-14">
        <ThemeToggle variant="rail" />
      </div>
    </aside>
  );
}
