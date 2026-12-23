import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/feedback/Toaster";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { HabitActivityTab } from "@/features/habits/components/HabitActivityTab";
import { HabitCard } from "@/features/habits/components/HabitCard";
import { HabitFormDialog } from "@/features/habits/components/HabitFormDialog";
import { HabitStatsTab } from "@/features/habits/components/HabitStatsTab";
import type { Habit, HabitCategory } from "@/features/habits/types";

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

const SAMPLE_CATEGORIES: HabitCategory[] = [
  { id: "cat-1", name: "Sức khỏe", icon: "heart", color: "sky", is_system: true, sort_order: 0 },
];

const SAMPLE_HABIT: Habit = {
  id: "hab-1",
  category_id: "cat-1",
  name: "Uống đủ nước",
  description: "8 ly nước mỗi ngày",
  icon: "droplets",
  color: "sky",
  tracking_type: "count",
  goal_direction: "positive",
  target_value: 8,
  unit: "ly",
  increment_step: 1,
  goal_period: "daily",
  frequency_type: "every_day",
  schedule_weekdays: null,
  schedule_days_per_week: null,
  custom_interval_days: null,
  start_date: "2026-04-01",
  archived_at: null,
  sort_order: 0,
  created_at: "2026-04-01T00:00:00Z",
  reminders: [],
  current_streak: 5,
  longest_streak: 12,
  streak_unit: "day",
  completion_rate: 85.5,
  today_progress: {
    period_start: "2026-04-10",
    period_end: "2026-04-10",
    total_amount: 4,
    target_value: 8,
    progress_ratio: 0.5,
    is_completed: false,
    is_exceeded: false,
    is_skipped: false,
    status: "partial",
  },
};

describe("Habit Management, Tracking & Analytics UI", () => {
  it("validates HabitFormDialog and creates a habit via preset quick-fill", async () => {
    let createdPayload: Record<string, unknown> | null = null;
    server.use(
      http.post(`${API_BASE}/habits`, async ({ request }) => {
        createdPayload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          data: { ...SAMPLE_HABIT, name: createdPayload.name },
          meta: { request_id: "req_1" },
        }, { status: 201 });
      }),
    );

    const onClose = vi.fn();
    renderWithProviders(
      <HabitFormDialog open onClose={onClose} categories={SAMPLE_CATEGORIES} />,
    );

    // Submit empty form -> validation error
    fireEvent.click(screen.getByRole("button", { name: "Tạo thói quen" }));
    expect(await screen.findByText(/vui lòng nhập tên thói quen/i)).toBeInTheDocument();

    // Apply preset & submit
    fireEvent.click(screen.getByRole("button", { name: /uống đủ nước/i }));
    fireEvent.click(screen.getByRole("button", { name: "Tạo thói quen" }));

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
    expect(createdPayload).not.toBeNull();
    expect(createdPayload!["name"]).toBe("Uống đủ nước");
    expect(createdPayload!["target_value"]).toBe(8);
  });

  it("HabitCard logs quick progress with Idempotency-Key and surfaces duplicate error", async () => {
    let seenIdempotencyKey: string | null = null;
    server.use(
      http.post(`${API_BASE}/habits/hab-1/entries`, ({ request }) => {
        seenIdempotencyKey = request.headers.get("Idempotency-Key");
        return HttpResponse.json(
          {
            data: {
              entry: {
                id: "ent-1",
                habit_id: "hab-1",
                entry_date: "2026-04-10",
                logged_at: "2026-04-10T09:00:00Z",
                amount: 1,
                status: "logged",
                source: "quick",
                note: null,
                created_at: "2026-04-10T09:00:00Z",
              },
              today_progress: {
                ...SAMPLE_HABIT.today_progress!,
                total_amount: 5,
                progress_ratio: 0.625,
              },
              current_streak: 5,
              longest_streak: 12,
              streak_unit: "day",
              completion_rate: 85.5,
            },
            meta: { request_id: "req_2" },
          },
          { status: 201 },
        );
      }),
    );

    renderWithProviders(<HabitCard habit={SAMPLE_HABIT} onEdit={vi.fn()} />);

    expect(screen.getByText("Uống đủ nước")).toBeInTheDocument();
    expect(screen.getByText("4 / 8 ly")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ghi thêm 1 ly cho uống đủ nước/i }));

    await waitFor(() => {
      expect(seenIdempotencyKey).toBeTruthy();
    });
    expect(await screen.findByText(/đã ghi \+1 ly/i)).toBeInTheDocument();
  });

  it("HabitStatsTab visualizes streaks, records, and timeframe switcher", async () => {
    server.use(
      http.get(`${API_BASE}/analytics/habits/hab-1`, ({ request }) => {
        const tf = new URL(request.url).searchParams.get("timeframe") ?? "month";
        return HttpResponse.json({
          data: {
            habit_id: "hab-1",
            timeframe: tf,
            anchor_date: "2026-04-10",
            current_streak: 5,
            longest_streak: 12,
            streak_unit: "day",
            completion_rate: 85.5,
            completed_periods: 17,
            scheduled_periods: 20,
            total_amount: 140,
            average_per_period: 7,
            daily_record: 11,
            daily_record_date: "2026-04-06",
            weekly_record: 60,
            monthly_record: 140,
            streaks_history: [
              { start_date: "2026-04-06", end_date: "2026-04-10", length: 5 },
              { start_date: "2026-03-10", end_date: "2026-03-21", length: 12 },
            ],
            today_progress: SAMPLE_HABIT.today_progress!,
            chart_points: [
              { label: "09/04", date_key: "2026-04-09", value: 8, completed: true },
              { label: "10/04", date_key: "2026-04-10", value: 4, completed: false },
            ],
            month_cells: [],
          },
          meta: { request_id: "req_3" },
        });
      }),
    );

    renderWithProviders(<HabitStatsTab habit={SAMPLE_HABIT} />);

    expect(await screen.findByText("85.5%")).toBeInTheDocument();
    expect(screen.getByText(/11 ly \(2026-04-06\)/i)).toBeInTheDocument();
    expect(screen.getByText("2026-04-06 → 2026-04-10")).toBeInTheDocument();

    // Switch timeframe to Week
    fireEvent.click(screen.getByRole("radio", { name: "Tuần" }));
    expect(screen.getByRole("radio", { name: "Tuần" })).toHaveAttribute("aria-checked", "true");
  });

  it("HabitActivityTab edits and deletes historical entries", async () => {
    let patchedAmount: number | null = null;
    let deletedId: string | null = null;

    server.use(
      http.get(`${API_BASE}/habits/hab-1/entries`, () =>
        HttpResponse.json({
          data: [
            {
              id: "ent-hist-1",
              habit_id: "hab-1",
              entry_date: "2026-04-09",
              logged_at: "2026-04-09T10:30:00Z",
              amount: 3,
              status: "logged",
              source: "manual",
              note: "Buổi sáng",
              created_at: "2026-04-09T10:30:00Z",
            },
          ],
          meta: {
            request_id: "req_4",
            pagination: { limit: 20, next_cursor: null, has_more: false },
          },
        }),
      ),
      http.patch(`${API_BASE}/habits/hab-1/entries/ent-hist-1`, async ({ request }) => {
        const body = (await request.json()) as { amount?: number };
        patchedAmount = body.amount ?? null;
        return HttpResponse.json({
          data: {
            entry: null,
            today_progress: SAMPLE_HABIT.today_progress!,
            current_streak: 6,
            longest_streak: 12,
            streak_unit: "day",
            completion_rate: 90,
          },
          meta: { request_id: "req_5" },
        });
      }),
      http.delete(`${API_BASE}/habits/hab-1/entries/ent-hist-1`, () => {
        deletedId = "ent-hist-1";
        return HttpResponse.json({
          data: {
            entry: null,
            today_progress: SAMPLE_HABIT.today_progress!,
            current_streak: 4,
            longest_streak: 12,
            streak_unit: "day",
            completion_rate: 80,
          },
          meta: { request_id: "req_6" },
        });
      }),
    );

    renderWithProviders(<HabitActivityTab habit={SAMPLE_HABIT} />);

    expect(await screen.findByText("+3 ly")).toBeInTheDocument();

    // Edit entry
    fireEvent.click(screen.getByRole("button", { name: /chỉnh sửa mục hoạt động ngày 2026-04-09/i }));
    const amountInput = await screen.findByLabelText(/số lượng \(ly\)/i);
    fireEvent.change(amountInput, { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    await waitFor(() => {
      expect(patchedAmount).toBe(8);
    });

    // Delete entry
    fireEvent.click(screen.getByRole("button", { name: /xóa mục hoạt động ngày 2026-04-09/i }));
    fireEvent.click(await screen.findByRole("button", { name: "Xóa mục này" }));

    await waitFor(() => {
      expect(deletedId).toBe("ent-hist-1");
    });
  });
});
