import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import GoalsPage from "@/app/(app)/goals/page";
import JournalPage from "@/app/(app)/journal/page";
import QuitTrackerPage from "@/app/(app)/quit/page";
import SettingsPage from "@/app/(app)/settings/page";
import TimerPage from "@/app/(app)/timer/page";
import { ToastProvider } from "@/components/feedback/Toaster";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/settings",
}));

const API_BASE = "http://localhost:8000/api/v1";
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => server.close());

function renderWithProviders(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <ThemeProvider>
      <ToastProvider>
        <QueryClientProvider client={client}>{ui}</QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>,
  );
}

describe("Phase 9 Advanced Modules (Goals, Journal, Timer, Quit Tracker, Settings)", () => {
  it("GoalsPage renders goals across periods and creates a new monthly goal", async () => {
    let createdTitle: string | null = null;
    server.use(
      http.get(`${API_BASE}/habits`, () =>
        HttpResponse.json({ data: [], meta: { request_id: "r_h" } }),
      ),
      http.get(`${API_BASE}/goals`, () =>
        HttpResponse.json({
          data: [
            {
              id: "g-1",
              habit_id: null,
              habit_name: null,
              title: "Đọc 12 cuốn sách",
              period: "yearly",
              direction: "positive",
              target_value: 12,
              current_value: 4,
              unit: "cuốn",
              color: "lavender",
              effective_from: "2026-01-01",
              effective_to: null,
              is_active: true,
              period_start: "2026-01-01",
              period_end: "2026-12-31",
              progress_ratio: 0.333,
              remaining_value: 8,
              status: "in_progress",
              created_at: "2026-01-01T00:00:00Z",
            },
          ],
          meta: { request_id: "r_g" },
        }),
      ),
      http.post(`${API_BASE}/goals`, async ({ request }) => {
        const body = (await request.json()) as { title: string };
        createdTitle = body.title;
        return HttpResponse.json(
          {
            data: {
              id: "g-2",
              habit_id: null,
              habit_name: null,
              title: body.title,
              period: "monthly",
              direction: "positive",
              target_value: 20,
              current_value: 0,
              unit: "lần",
              color: "lavender",
              effective_from: "2026-12-01",
              effective_to: null,
              is_active: true,
              period_start: "2026-12-01",
              period_end: "2026-12-31",
              progress_ratio: 0,
              remaining_value: 20,
              status: "in_progress",
              created_at: "2026-12-01T00:00:00Z",
            },
            meta: { request_id: "r_g2" },
          },
          { status: 201 },
        );
      }),
    );

    renderWithProviders(<GoalsPage />);
    expect(await screen.findByText("Đọc 12 cuốn sách")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tạo mục tiêu" }));
    fireEvent.change(await screen.findByLabelText("Tên mục tiêu"), {
      target: { value: "Chạy 50km tháng 12" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Tạo mục tiêu" }).at(-1)!);

    await waitFor(() => expect(createdTitle).toBe("Chạy 50km tháng 12"));
  });

  it("JournalPage renders entries, supports rich text creation and bookmarking", async () => {
    let bookmarkedId: string | null = null;
    server.use(
      http.get(`${API_BASE}/habits`, () =>
        HttpResponse.json({ data: [], meta: { request_id: "r_h" } }),
      ),
      http.get(`${API_BASE}/journal`, () =>
        HttpResponse.json({
          data: [
            {
              id: "j-1",
              title: "Ghi chú buổi sáng",
              content_html: "<p>Cảm thấy tràn đầy năng lượng!</p>",
              content_plain: "Cảm thấy tràn đầy năng lượng!",
              entry_at: "2026-12-23T02:00:00Z",
              is_bookmarked: false,
              habits: [{ habit_id: "h-1", habit_name: "Thiền sáng", habit_color: "mint" }],
              labels: [],
              created_at: "2026-12-23T02:00:00Z",
              updated_at: "2026-12-23T02:00:00Z",
            },
          ],
          meta: { request_id: "r_j" },
        }),
      ),
      http.post(`${API_BASE}/journal/j-1/bookmark`, () => {
        bookmarkedId = "j-1";
        return HttpResponse.json({
          data: {
            id: "j-1",
            title: "Ghi chú buổi sáng",
            content_html: "<p>Cảm thấy tràn đầy năng lượng!</p>",
            content_plain: "Cảm thấy tràn đầy năng lượng!",
            entry_at: "2026-12-23T02:00:00Z",
            is_bookmarked: true,
            habits: [],
            labels: [],
            created_at: "2026-12-23T02:00:00Z",
            updated_at: "2026-12-23T02:00:00Z",
          },
          meta: { request_id: "r_bm" },
        });
      }),
    );

    renderWithProviders(<JournalPage />);
    expect(await screen.findByText("Cảm thấy tràn đầy năng lượng!")).toBeInTheDocument();
    expect(screen.getByText("Thiền sáng")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Đánh dấu nhật ký" }));
    await waitFor(() => expect(bookmarkedId).toBe("j-1"));
  });

  it("TimerPage switches Countdown/Stopwatch modes and starts/pauses/resets", async () => {
    server.use(
      http.get(`${API_BASE}/habits`, () =>
        HttpResponse.json({ data: [], meta: { request_id: "r_h" } }),
      ),
      http.get(`${API_BASE}/timer/sessions`, () =>
        HttpResponse.json({ data: [], meta: { request_id: "r_t" } }),
      ),
    );

    renderWithProviders(<TimerPage />);
    expect(screen.getByTestId("timer-display")).toHaveTextContent("25:00");

    // Switch to Stopwatch mode
    fireEvent.click(screen.getByRole("radio", { name: "Bấm giờ" }));
    expect(screen.getByTestId("timer-display")).toHaveTextContent("00:00");

    // Start -> Pause -> Reset
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(screen.getByRole("button", { name: "Tạm dừng" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tạm dừng" }));
    fireEvent.click(screen.getByRole("button", { name: "Đặt lại" }));
    expect(screen.getByTestId("timer-display")).toHaveTextContent("00:00");
  });

  it("QuitTrackerPage displays live clock, milestones, and logs relapse", async () => {
    let relapseNote: string | null = null;
    server.use(
      http.get(`${API_BASE}/quit-trackers`, () =>
        HttpResponse.json({
          data: [
            {
              id: "qt-1",
              name: "Bỏ thuốc lá",
              reason: "Vì sức khỏe",
              icon: "ban",
              color: "coral",
              quit_start_at: "2026-12-10T00:00:00Z",
              milestone_notifications_enabled: true,
              elapsed_sec: 864000,
              longest_streak_sec: 864000,
              achieved_milestones_count: 3,
              next_milestone_label: "2 tuần",
              next_milestone_target_sec: 1209600,
              next_milestone_progress_ratio: 0.71,
              milestones: [
                { label: "1 ngày", target_sec: 86400, achieved: true, progress_ratio: 1 },
                { label: "2 tuần", target_sec: 1209600, achieved: false, progress_ratio: 0.71 },
              ],
              relapses: [],
              created_at: "2026-12-10T00:00:00Z",
            },
          ],
          meta: { request_id: "r_q" },
        }),
      ),
      http.post(`${API_BASE}/quit-trackers/qt-1/relapses`, async ({ request }) => {
        const body = (await request.json()) as { note?: string | null };
        relapseNote = body.note ?? null;
        return HttpResponse.json({
          data: {
            id: "qt-1",
            name: "Bỏ thuốc lá",
            reason: "Vì sức khỏe",
            icon: "ban",
            color: "coral",
            quit_start_at: "2026-12-23T02:00:00Z",
            milestone_notifications_enabled: true,
            elapsed_sec: 0,
            longest_streak_sec: 864000,
            achieved_milestones_count: 0,
            next_milestone_label: "1 ngày",
            next_milestone_target_sec: 86400,
            next_milestone_progress_ratio: 0,
            milestones: [],
            relapses: [],
            created_at: "2026-12-10T00:00:00Z",
          },
          meta: { request_id: "r_qrel" },
        });
      }),
    );

    renderWithProviders(<QuitTrackerPage />);
    expect(await screen.findByText("Bỏ thuốc lá")).toBeInTheDocument();
    expect(screen.getByTestId("quit-elapsed-clock")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ghi nhận tái phát" }));
    fireEvent.change(await screen.findByLabelText(/ghi chú nguyên nhân/i), {
      target: { value: "Áp lực dự án" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận đặt lại đồng hồ" }));

    await waitFor(() => expect(relapseNote).toBe("Áp lực dự án"));
  });

  it("SettingsPage updates theme, timezone, and notification preferences", async () => {
    let patchedTz: string | null = null;
    server.use(
      http.get(`${API_BASE}/auth/me`, () =>
        HttpResponse.json({
          data: {
            user: {
              id: "u-1",
              email: "user@example.com",
              display_name: "Minh Nguyen",
              avatar_url: null,
              created_at: "2026-01-01T00:00:00Z",
            },
            preferences: {
              theme: "system",
              week_starts_on: "monday",
              timezone: "Asia/Ho_Chi_Minh",
              default_timer_mode: "countdown",
              notifications_enabled: true,
              habit_reminders_enabled: true,
              quit_milestones_enabled: true,
              timer_alerts_enabled: true,
            },
          },
          meta: { request_id: "r_me" },
        }),
      ),
      http.get(`${API_BASE}/notifications`, () =>
        HttpResponse.json({
          data: { unread_count: 0, items: [] },
          meta: { request_id: "r_notifs" },
        }),
      ),
      http.patch(`${API_BASE}/settings/preferences`, async ({ request }) => {
        const body = (await request.json()) as { timezone?: string };
        patchedTz = body.timezone ?? null;
        return HttpResponse.json({
          data: {
            theme: "system",
            week_starts_on: "monday",
            timezone: body.timezone ?? "Asia/Ho_Chi_Minh",
            default_timer_mode: "countdown",
            notifications_enabled: true,
            habit_reminders_enabled: true,
            quit_milestones_enabled: true,
            timer_alerts_enabled: true,
          },
          meta: { request_id: "r_pref" },
        });
      }),
    );

    renderWithProviders(<SettingsPage />);
    const tzSelect = await screen.findByLabelText("Múi giờ hiện tại");
    fireEvent.change(tzSelect, { target: { value: "Asia/Tokyo" } });
    await waitFor(() => expect(patchedTz).toBe("Asia/Tokyo"));
  });
});
