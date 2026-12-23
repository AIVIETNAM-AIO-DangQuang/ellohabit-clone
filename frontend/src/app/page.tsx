import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--surface-canvas)] px-4 text-center">
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          <span className="text-[var(--text-secondary)]">Hello</span>
          <span className="text-[var(--text-primary)]">Habit</span>
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Theo dõi thói quen, tác vụ và mục tiêu cá nhân mỗi ngày.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/register"
            className="flex h-11 items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-white hover:opacity-90"
          >
            Bắt đầu ngay
          </Link>
          <Link
            href="/login"
            className="flex h-11 items-center justify-center rounded-lg bg-[var(--brand-ink-dark)] px-4 text-sm font-medium text-white hover:opacity-90"
          >
            Đăng nhập
          </Link>
          <Link
            href="/design-system"
            className="flex h-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
          >
            Xem Hệ Thống Thiết Kế (UI Showcase)
          </Link>
        </div>
      </div>
    </main>
  );
}
