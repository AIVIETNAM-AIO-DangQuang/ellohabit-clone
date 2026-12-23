"use client";

import {
  Ban,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersHorizontal,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useAuthSession, useLogout } from "@/features/auth/hooks/useAuth";
import { cn } from "@/lib/utils";

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Hôm nay",
  "/habits": "Thói quen",
  "/tasks": "Công việc",
  "/goals": "Mục tiêu",
  "/analytics/reports": "Báo cáo thói quen",
  "/journal": "Nhật ký",
  "/calendar": "Lịch",
  "/timer": "Bộ đếm thời gian",
  "/quit": "Theo dõi từ bỏ",
  "/settings": "Cài đặt",
};

const TINTED_CANVAS_ROUTES = new Set([
  "/dashboard",
  "/habits",
  "/tasks",
  "/goals",
  "/analytics/reports",
  "/journal",
  "/quit",
]);

const ALL_MODULE_LINKS = [
  { href: "/dashboard", label: "Hôm nay (Dashboard)", icon: LayoutDashboard },
  { href: "/habits", label: "Thói quen", icon: Sparkles },
  { href: "/tasks", label: "Công việc", icon: CheckSquare },
  { href: "/goals", label: "Mục tiêu", icon: Target },
  { href: "/calendar", label: "Lịch", icon: CalendarDays },
  { href: "/journal", label: "Nhật ký", icon: BookOpen },
  { href: "/timer", label: "Bộ đếm thời gian", icon: Timer },
  { href: "/quit", label: "Theo dõi từ bỏ", icon: Ban },
  { href: "/analytics/reports", label: "Báo cáo & Chuỗi", icon: BarChart3 },
  { href: "/settings", label: "Cài đặt", icon: SlidersHorizontal },
] as const;

export default function ProtectedAppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isLoading, isError } = useAuthSession(true);
  const logoutMutation = useLogout();
  const { setTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const syncedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoading && (isError || !data)) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [data, isError, isLoading, pathname, router]);

  useEffect(() => {
    if (data?.user.id && data.preferences.theme && syncedUserIdRef.current !== data.user.id) {
      syncedUserIdRef.current = data.user.id;
      setTheme(data.preferences.theme);
    }
  }, [data, setTheme]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--surface-canvas)]">
        <div
          role="status"
          aria-label="Đang kiểm tra phiên đăng nhập"
          className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--brand-primary)]"
        />
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const pageTitle =
    ROUTE_TITLES[pathname] ??
    (pathname.startsWith("/habits/")
      ? "Chi tiết thói quen"
      : pathname.startsWith("/tasks/")
        ? "Chi tiết nhiệm vụ"
        : "HelloHabit");

  const canvasVariant = TINTED_CANVAS_ROUTES.has(pathname) ? "tinted" : "plain";
  const isReports = pathname === "/analytics/reports";
  const isTimer = pathname === "/timer";

  return (
    <>
      <AppShell
        title={pageTitle}
        canvasVariant={canvasVariant}
        topLeftSlot={
          <div className="inline-flex items-center rounded-[var(--radius-md)] bg-[var(--surface-subtle)] p-0.5">
            <button
              type="button"
              aria-label="Mở menu điều hướng mô-đun"
              onClick={() => setMenuOpen(true)}
              className="flex h-8 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <span
              aria-hidden="true"
              className="h-4 w-px bg-[var(--border-subtle)]"
            />
            <Link
              href="/analytics/reports"
              aria-label="Báo cáo thói quen"
              title="Báo cáo thói quen"
              className={cn(
                "flex h-8 w-9 items-center justify-center rounded-[var(--radius-sm)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
                isReports
                  ? "bg-[var(--surface-card)] text-[var(--brand-primary)] shadow-[var(--shadow-sm)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--surface-card)]",
              )}
            >
              <BarChart3 className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </div>
        }
        topRightSlot={
          <div className="flex items-center gap-1.5">
            <ThemeToggle variant="icon" className="md:hidden" />
            <Link
              href="/timer"
              aria-label="Mở bộ đếm thời gian"
              title="Bộ đếm thời gian"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
                isTimer
                  ? "bg-[var(--brand-ink)] text-[var(--brand-ink-fg)]"
                  : "bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:opacity-80",
              )}
            >
              <Timer className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </div>
        }
      >
        {children}
      </AppShell>

      <Sheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        side="left"
        title="Điều hướng mô-đun"
        footer={
          <div className="space-y-2.5">
            <div className="truncate px-1">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {data.user.display_name}
              </p>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">{data.user.email}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-center"
              onClick={() => {
                setMenuOpen(false);
                logoutMutation.mutate();
              }}
              isLoading={logoutMutation.isPending}
              aria-label="Đăng xuất"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Đăng xuất</span>
            </Button>
          </div>
        }
      >
        <nav aria-label="Điều hướng toàn bộ mô-đun" className="space-y-1">
          {ALL_MODULE_LINKS.map((item) => {
            const IconComp = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--brand-primary)] text-white"
                    : "text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]",
                )}
              >
                <IconComp className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </Sheet>
    </>
  );
}
