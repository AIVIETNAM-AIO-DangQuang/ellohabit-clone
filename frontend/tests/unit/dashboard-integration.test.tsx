import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import DashboardPage from "@/app/(app)/dashboard/page";
import { ToastProvider } from "@/components/feedback/Toaster";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import type { DashboardData } from "@/features/dashboard/types";
import { getTodayLocalDate } from "@/lib/date-tz";

const API_BASE = "http://localhost:8000/api/v1";
const TODAY = getTodayLocalDate();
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

function buildPopulatedDashboard(overrides?: Partial<DashboardData>): DashboardData {
  return {
    date: TODAY,
    today_local: TODAY,
    timezone: "Asia/Ho_Chi_Minh",
    week_starts_on: "monday",
    greeting_name: "Minh Nguyen",
    daily_summary: {
      completed_count: 1,
      total_count: 3,
      completion_rate: 33.3,
      habits_completed: 0,
      habits_total: 2,
      tasks_completed: 1,
      tasks_total: 1,
    },
    streak_summary: {
      best_current_streak: 7,
      best_current_streak_habit_name: "Thiền sáng",
      best_current_streak_unit: "day",
      best_longest_streak: 14,
      active_streaks_count: 2,
      total_active_habits: 2,
    },
    weekly_progress: [
      { date: "2026-12-21", weekday_index: 0, completed_count: 2, total_count: 2, completion_rate: 100, is_today: false, is_selected: false },
      { date: "2026-12-22", weekday_index: 1, completed_count: 1, total_count: 2, completion_rate: 50, is_today: false, is_selected: false },
      { date: TODAY, weekday_index: 2, completed_count: 1, total_count: 3, completion_rate: 33.3, is_today: true, is_selected: true },
      { date: "2026-12-24", weekday_index: 3, completed_count: 0, total_count: 2, completion_rate: 0, is_today: false, is_selected: false },
      { date: "2026-12-25", weekday_index: 4, completed_count: 0, total_count: 2, completion_rate: 0, is_today: false, is_selected: false },
      { date: "2026-12-26", weekday_index: 5, completed_count: 0, total_count: 2, completion_rate: 0, is_today: false, is_selected: false },
      { date: "2026-12-27", weekday_index: 6, completed_count: 0, total_count: 2, completion_rate: 0, is_today: false, is_selected: false },
    ],
    daily_habits: [
      {
        id: "hab-bin",
        category_id: "cat-1",
        name: "Thiền sáng",
        description: null,
        icon: "brain",
        color: "lavender",
        tracking_type: "binary",
        goal_direction: "positive",
        target_value: 1,
        unit: "lần",
        increment_step: 1,
        goal_period: "daily",
        frequency_type: "every_day",
        start_date: "2026-12-01",
        current_streak: 7,
        longest_streak: 14,
        streak_unit: "day",
        completion_rate: 90,
        day_progress: {
          period_start: TODAY,
          period_end: TODAY,
          total_amount: 0,
          target_value: 1,
          progress_ratio: 0,
          is_completed: false,
          is_exceeded: false,
          is_skipped: false,
          status: "incomplete",
        },
      },
      {
        id: "hab-num",
        category_id: "cat-1",
        name: "Uống nước",
        description: null,
        icon: "droplets",
        color: "sky",
        tracking_type: "count",
        goal_direction: "positive",
        target_value: 8,
        unit: "ly",
        increment_step: 1,
        goal_period: "daily",
        frequency_type: "every_day",
        start_date: "2026-12-01",
        current_streak: 3,
        longest_streak: 9,
        streak_unit: "day",
        completion_rate: 80,
        day_progress: {
          period_start: TODAY,
          period_end: TODAY,
          total_amount: 3,
          target_value: 8,
          progress_ratio: 0.375,
          is_completed: false,
          is_exceeded: false,
          is_skipped: false,
          status: "partial",
        },
      },
    ],
    other_habits: [],
    tasks: [
      {
        id: "task-1",
        task_list_id: "list-1",
        title: "Hoàn thành báo cáo sprint",
        description: "Tổng hợp số liệu quý",
        category: null,
        color: "indigo",
        priority: "high",
        due_date: TODAY,
        due_time: "15:00:00",
        end_time: null,
        status: "pending",
        completed_at: null,
        sort_order: 0,
        created_at: "2026-12-23T01:00:00Z",
        is_overdue: false,
      },
    ],
    task_lists: [
      { id: "list-1", name: "Mặc định", icon: "list-todo", color: "indigo", is_default: true, sort_order: 0 },
    ],
    upcoming_reminders: [
      {
        id: "rem-1",
        habit_id: "hab-bin",
        habit_name: "Thiền sáng",
        habit_icon: "brain",
        habit_color: "lavender",
        reminder_time: "07:30:00",
        is_past: false,
        is_habit_completed: false,
      },
    ],
    recent_activity: [
      {
        id: "habit_entry:e1",
        type: "habit_entry",
        target_id: "hab-num",
        title: "Uống nước",
        subtitle: "+3 ly · hôm nay",
        color: "sky",
        occurred_at: "2026-12-23T02:00:00Z",
      },
    ],
    ...overrides,
  };
}

describe("Dashboard Integration (Data, States & User Interactions)", () => {
  it("renders all 10 sections from real backend data without unnecessary category fetches on mount", async () => {
    let categoryFetchCount = 0;
    server.use(
      http.get(`${API_BASE}/habit-categories`, () => {
        categoryFetchCount += 1;
        return HttpResponse.json({ data: [], meta: { request_id: "r_cat" } });
      }),
      http.get(`${API_BASE}/dashboard`, () =>
        HttpResponse.json({ data: buildPopulatedDashboard(), meta: { request_id: "r_dash" } }),
      ),
    );

    renderWithProviders(<DashboardPage />);

    // Loading state appears first
    expect(screen.getByLabelText("Đang tải bảng điều khiển")).toBeInTheDocument();

    // Section 1: Greeting
    expect(await screen.findByText(/minh nguyen/i)).toBeInTheDocument();
    // Prove BUG-003 fix: no eager /habit-categories fetch while dialog is closed
    expect(categoryFetchCount).toBe(0);
    // Section 3: Daily progress
    expect(screen.getByText("33.3%")).toBeInTheDocument();
    // Section 6: Streak summary
    expect(screen.getByText(/dẫn đầu: thiền sáng/i)).toBeInTheDocument();
    // Section 7: Weekly chart
    expect(screen.getByText("Biểu đồ tiến độ hàng tuần")).toBeInTheDocument();
    // Section 9: Upcoming reminders
    expect(screen.getByText("Lời nhắc sắp tới")).toBeInTheDocument();
    expect(screen.getByText("07:30")).toBeInTheDocument();
    // Section 10: Recent activity
    expect(screen.getByText("Hoạt động gần đây")).toBeInTheDocument();
    expect(screen.getByText("+3 ly · hôm nay")).toBeInTheDocument();

    // Navigation links to Habit Detail, Task Detail, and Calendar
    expect(screen.getByRole("link", { name: "Thiền sáng" })).toHaveAttribute("href", "/habits/hab-bin");
    expect(screen.getByRole("link", { name: "Hoàn thành báo cáo sprint" })).toHaveAttribute(
      "href",
      "/tasks/task-1",
    );
    expect(screen.getByRole("link", { name: /xem lịch/i })).toHaveAttribute("href", "/calendar");
  });

  it("handles interactive habit completion, custom numeric progress, task completion, and task creation", async () => {
    let completedHabitCalls = 0;
    let numericAmountLogged: number | null = null;
    let completedTaskId: string | null = null;
    let createdTaskTitle: string | null = null;

    server.use(
      http.get(`${API_BASE}/habit-categories`, () =>
        HttpResponse.json({ data: [], meta: { request_id: "r_cat" } }),
      ),
      http.get(`${API_BASE}/dashboard`, () =>
        HttpResponse.json({ data: buildPopulatedDashboard(), meta: { request_id: "r_dash" } }),
      ),
      http.post(`${API_BASE}/habits/hab-bin/entries`, () => {
        completedHabitCalls += 1;
        return HttpResponse.json(
          {
            data: {
              entry: null,
              today_progress: {
                period_start: TODAY,
                period_end: TODAY,
                total_amount: 1,
                target_value: 1,
                progress_ratio: 1,
                is_completed: true,
                is_exceeded: false,
                is_skipped: false,
                status: "completed",
              },
              current_streak: 8,
              longest_streak: 14,
              streak_unit: "day",
              completion_rate: 92,
            },
            meta: { request_id: "r_h1" },
          },
          { status: 201 },
        );
      }),
      http.post(`${API_BASE}/habits/hab-num/entries`, async ({ request }) => {
        const body = (await request.json()) as { amount?: number };
        numericAmountLogged = body.amount ?? null;
        return HttpResponse.json(
          {
            data: {
              entry: null,
              today_progress: {
                period_start: TODAY,
                period_end: TODAY,
                total_amount: 8,
                target_value: 8,
                progress_ratio: 1,
                is_completed: true,
                is_exceeded: false,
                is_skipped: false,
                status: "completed",
              },
              current_streak: 4,
              longest_streak: 9,
              streak_unit: "day",
              completion_rate: 85,
            },
            meta: { request_id: "r_h2" },
          },
          { status: 201 },
        );
      }),
      http.post(`${API_BASE}/tasks/task-1/complete`, () => {
        completedTaskId = "task-1";
        return HttpResponse.json({
          data: { ...buildPopulatedDashboard().tasks[0]!, status: "completed" },
          meta: { request_id: "r_t1" },
        });
      }),
      http.post(`${API_BASE}/tasks`, async ({ request }) => {
        const body = (await request.json()) as { title?: string };
        createdTaskTitle = body.title ?? null;
        return HttpResponse.json(
          {
            data: {
              ...buildPopulatedDashboard().tasks[0]!,
              id: "task-new",
              title: createdTaskTitle ?? "New",
            },
            meta: { request_id: "r_tnew" },
          },
          { status: 201 },
        );
      }),
    );

    renderWithProviders(<DashboardPage />);
    expect(await screen.findByText("Hoàn thành báo cáo sprint")).toBeInTheDocument();

    // 1. Complete binary habit
    fireEvent.click(screen.getByRole("button", { name: /hoàn thành thói quen thiền sáng/i }));
    await waitFor(() => expect(completedHabitCalls).toBe(1));

    // 2. Update numeric habit progress via custom numeric dialog
    fireEvent.click(screen.getByRole("button", { name: /nhập tiến độ số cho uống nước/i }));
    const numInput = await screen.findByLabelText(/số lượng cần thêm/i);
    fireEvent.change(numInput, { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Cập nhật" }));
    await waitFor(() => expect(numericAmountLogged).toBe(5));

    // 3. Complete task
    fireEvent.click(
      screen.getByRole("checkbox", { name: /hoàn thành nhiệm vụ hoàn thành báo cáo sprint/i }),
    );
    await waitFor(() => expect(completedTaskId).toBe("task-1"));

    // 4. Create new task from Quick Actions bar
    fireEvent.click(screen.getByRole("button", { name: "Tạo nhiệm vụ" }));
    const titleInput = await screen.findByLabelText("Tiêu đề nhiệm vụ");
    fireEvent.change(titleInput, { target: { value: "Chuẩn bị bài thuyết trình" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Tạo nhiệm vụ" }).at(-1)!);
    await waitFor(() => expect(createdTaskTitle).toBe("Chuẩn bị bài thuyết trình"));
  });

  it("renders empty state for new user and recovers from error state on Retry", async () => {
    let failFirst = true;
    server.use(
      http.get(`${API_BASE}/habit-categories`, () =>
        HttpResponse.json({ data: [], meta: { request_id: "r_cat" } }),
      ),
      http.get(`${API_BASE}/dashboard`, () => {
        if (failFirst) {
          failFirst = false;
          return HttpResponse.json(
            { error: { code: "INTERNAL_ERROR", message: "Server down", details: [], request_id: "r_err" } },
            { status: 500 },
          );
        }
        return HttpResponse.json({
          data: buildPopulatedDashboard({
            daily_summary: {
              completed_count: 0,
              total_count: 0,
              completion_rate: 0,
              habits_completed: 0,
              habits_total: 0,
              tasks_completed: 0,
              tasks_total: 0,
            },
            streak_summary: {
              best_current_streak: 0,
              best_current_streak_habit_name: null,
              best_current_streak_unit: "day",
              best_longest_streak: 0,
              active_streaks_count: 0,
              total_active_habits: 0,
            },
            daily_habits: [],
            other_habits: [],
            tasks: [],
            upcoming_reminders: [],
            recent_activity: [],
          }),
          meta: { request_id: "r_empty" },
        });
      }),
    );

    renderWithProviders(<DashboardPage />);

    // Error state displayed first
    expect(await screen.findByText("Không thể tải Bảng điều khiển")).toBeInTheDocument();

    // Retry recovers to Empty state cleanly
    fireEvent.click(screen.getByRole("button", { name: /thử lại/i }));
    expect(
      await screen.findByText("Hôm nay của bạn đang sẵn sàng bắt đầu"),
    ).toBeInTheDocument();
  });
});
