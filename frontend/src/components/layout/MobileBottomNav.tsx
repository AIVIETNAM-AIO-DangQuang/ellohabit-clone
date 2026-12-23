"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavItemActive, PRIMARY_NAV_ITEMS } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  activePath?: string;
  className?: string;
}

/**
 * Theme-aware fixed bottom tab bar visible strictly on Mobile viewports (< 768px).
 */
export function MobileBottomNav({ activePath, className }: MobileBottomNavProps) {
  const routerPathname = usePathname();
  const pathname = activePath ?? routerPathname;

  return (
    <nav
      aria-label="Thanh điều hướng di động"
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--border-divider)] bg-[var(--surface-header)] px-2 pb-[env(safe-area-inset-bottom)] md:hidden",
        className,
      )}
    >
      {PRIMARY_NAV_ITEMS.map((item) => {
        const active = isNavItemActive(item, pathname);
        const NavIcon = item.icon;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[48px] min-w-[60px] flex-col items-center justify-center gap-1 rounded-[var(--radius-sm)] px-2 text-[11px] font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
              active ? "text-[var(--text-primary)] font-semibold" : "text-[var(--text-secondary)]",
            )}
          >
            <NavIcon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.8} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
