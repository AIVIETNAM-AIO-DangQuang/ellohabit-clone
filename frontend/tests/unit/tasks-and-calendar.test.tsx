import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import CalendarPage from "@/app/(app)/calendar/page";
import TasksPage from "@/app/(app)/tasks/page";
import { ToastProvider } from "@/components/feedback/Toaster";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { TaskFormDialog } from "@/features/tasks/components/TaskFormDialog";
import type { Task, TaskList } from "@/features/tasks/types";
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

const SAMPLE_LISTS: TaskList[] = [
  { id: "l-default", name: "Mặc định", icon: "list-todo", color: "indigo", is_default: true, sort_order: 0, pending_count: 1 },
  { id: "l-work", name: "Công việc", icon: "briefcase", color: "teal", is_default: false, sort_order: 1, pending_count: 1 },
];

const SAMPLE_TASK: Task = {
  id: "t-rec-1",
  task_list_id: "l-work",
  recurrence_id: "rec-1",
  title: "Họp định kỳ thứ Hai",
  description: "Cập nhật tiến độ nhóm",
  category: "Team",
  color: "teal",
  priority: "high",
  due_date: TODAY,
  end_date: null,
  due_time: "09:00:00",
  end_time: "10:00:00",
  occurrence_date: TODAY,
  status: "pending",
  completed_at: null,
  sort_order: 0,
  created_at: "2026-12-20T00:00:00Z",
  is_overdue: false,
  recurrence: {
    id: "rec-1",
    recurrence_type: "weekly",
    interval_value: 1,
    weekdays: null,
    day_of_month: null,
    end_type: "never",
    end_date: null,
    max_occurrences: null,
    occurrences_generated: 1,
    anchor_date: TODAY,
    is_active: true,
  },
};

describe("Task Management & Calendar UI Integration", () => {
  it("TaskFormDialog validates recurring due_date & date span and creates recurring task", async () => {
    let submitted: Record<string, unknown> | null = null;
    server.use(
      http.post(`${API_BASE}/tasks`, async ({ request }) => {
        submitted = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          { data: { ...SAMPLE_TASK, title: submitted.title }, meta: { request_id: "r1" } },
          { status: 201 },
        );
      }),
    );

    const onClose = vi.fn();
    renderWithProviders(<TaskFormDialog open onClose={onClose} taskLists={SAMPLE_LISTS} />);

    // Choose weekly recurrence without due_date -> blocked by validation
    fireEvent.change(screen.getByLabelText("Tiêu đề công việc"), {
      target: { value: "Nộp báo cáo định kỳ" },
    });
    fireEvent.change(screen.getByLabelText("Lặp lại công việc"), { target: { value: "weekly" } });
    fireEvent.click(screen.getByRole("button", { name: "Tạo công việc" }));
    expect(await screen.findByText(/bắt buộc phải có ngày đến hạn/i)).toBeInTheDocument();

    // Provide valid due_date and submit
    fireEvent.change(screen.getByLabelText("Ngày bắt đầu / đến hạn"), {
      target: { value: "2026-12-28" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tạo công việc" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    const saved = submitted as Record<string, unknown> | null;
    expect(saved?.["title"]).toBe("Nộp báo cáo định kỳ");
    expect((saved?.["recurrence"] as Record<string, unknown> | undefined)?.["recurrence_type"]).toBe("weekly");
  });

  it("TasksPage renders grouped recurring tasks and completes generating next occurrence", async () => {
    server.use(
      http.get(`${API_BASE}/task-lists`, () =>
        HttpResponse.json({ data: SAMPLE_LISTS, meta: { request_id: "r_lists" } }),
      ),
      http.get(`${API_BASE}/tasks`, () =>
        HttpResponse.json({
          data: [SAMPLE_TASK],
          meta: {
            request_id: "r_tasks",
            pagination: { limit: 30, next_cursor: null, has_more: false },
          },
        }),
      ),
      http.post(`${API_BASE}/tasks/t-rec-1/complete`, () =>
        HttpResponse.json({
          data: {
            task: { ...SAMPLE_TASK, status: "completed" },
            next_task: { ...SAMPLE_TASK, id: "t-rec-2", due_date: "2026-12-30" },
          },
          meta: { request_id: "r_comp" },
        }),
      ),
    );

    renderWithProviders(<TasksPage />);

    expect(await screen.findByText("Họp định kỳ thứ Hai")).toBeInTheDocument();
    expect(screen.getByText("Hàng tuần")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("checkbox", { name: /hoàn thành công việc họp định kỳ thứ hai/i }),
    );
    expect(await screen.findByText(/đã tự động tạo lần lặp tiếp theo vào ngày 2026-12-30/i)).toBeInTheDocument();
  });

  it("CalendarPage switches Day/Week/Month views, displays events, and opens EventDetailDialog", async () => {
    server.use(
      http.get(`${API_BASE}/task-lists`, () =>
        HttpResponse.json({ data: SAMPLE_LISTS, meta: { request_id: "r_lists" } }),
      ),
      http.get(`${API_BASE}/calendar`, ({ request }) => {
        const view = new URL(request.url).searchParams.get("view") ?? "week";
        return HttpResponse.json({
          data: {
            view,
            anchor_date: TODAY,
            today_local: TODAY,
            timezone: "Asia/Ho_Chi_Minh",
            week_starts_on: "monday",
            window_start: TODAY,
            window_end: TODAY,
            include_completed: true,
            all_day_items: [
              {
                id: "habit:h1",
                kind: "habit",
                source_id: "h1",
                title: "Đọc sách 20 trang",
                description: null,
                date: TODAY,
                span_start_date: TODAY,
                span_end_date: TODAY,
                is_multi_day: false,
                is_all_day: true,
                start_time: null,
                end_time: null,
                color: "lavender",
                icon: "book-open",
                status: "incomplete",
                is_completed: false,
                is_overdue: false,
                is_virtual: false,
                priority: null,
                category: null,
                progress_text: "0 / 20 trang",
                recurrence_id: null,
              },
            ],
            timed_blocks: [
              {
                id: "task:t1",
                kind: "task",
                source_id: "t-rec-1",
                title: "Họp định kỳ thứ Hai",
                description: "Cập nhật tiến độ nhóm",
                date: TODAY,
                span_start_date: TODAY,
                span_end_date: TODAY,
                is_multi_day: false,
                is_all_day: false,
                start_time: "09:00:00",
                end_time: "10:00:00",
                color: "teal",
                icon: "check-square",
                status: "pending",
                is_completed: false,
                is_overdue: false,
                is_virtual: false,
                priority: "high",
                category: "Team",
                progress_text: null,
                recurrence_id: "rec-1",
              },
            ],
            daily_summaries: [
              {
                date: TODAY,
                total_count: 2,
                completed_count: 0,
                completion_rate: 0,
                habits_count: 1,
                tasks_count: 1,
                is_today: true,
                is_in_current_month: true,
              },
            ],
            upcoming_items: [],
          },
          meta: { request_id: "r_cal" },
        });
      }),
    );

    renderWithProviders(<CalendarPage />);

    expect(await screen.findByText("Đọc sách 20 trang")).toBeInTheDocument();
    expect(screen.getByText("Họp định kỳ thứ Hai")).toBeInTheDocument();

    // Open EventDetailDialog by clicking timed event
    fireEvent.click(screen.getByText("Họp định kỳ thứ Hai"));
    expect(await screen.findByText("Mở trang chi tiết")).toBeInTheDocument();
    expect(screen.getByText("Cập nhật tiến độ nhóm")).toBeInTheDocument();

    // Switch to Month view
    fireEvent.click(screen.getByRole("button", { name: "Đóng hộp thoại" }));
    fireEvent.click(screen.getByRole("radio", { name: "Tháng" }));
    expect(screen.getByRole("radio", { name: "Tháng" })).toHaveAttribute("aria-checked", "true");
  });
});
