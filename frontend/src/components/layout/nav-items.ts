import { BookOpenText, CalendarDays, CheckSquare, SlidersHorizontal, type LucideIcon } from "lucide-react";

export interface PrimaryNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  matchPrefixes: readonly string[];
}

export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  {
    id: "dashboard",
    label: "Hôm nay",
    href: "/dashboard",
    icon: CheckSquare,
    matchPrefixes: ["/dashboard", "/habits", "/tasks", "/goals", "/analytics", "/timer", "/quit"],
  },
  {
    id: "journal",
    label: "Nhật ký",
    href: "/journal",
    icon: BookOpenText,
    matchPrefixes: ["/journal"],
  },
  {
    id: "calendar",
    label: "Lịch",
    href: "/calendar",
    icon: CalendarDays,
    matchPrefixes: ["/calendar"],
  },
  {
    id: "settings",
    label: "Cài đặt",
    href: "/settings",
    icon: SlidersHorizontal,
    matchPrefixes: ["/settings"],
  },
] as const;

export function isNavItemActive(item: PrimaryNavItem, pathname: string): boolean {
  return item.matchPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
