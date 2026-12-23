import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(),
}));

const API_BASE = "http://localhost:8000/api/v1";
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  mockReplace.mockReset();
});
afterAll(() => server.close());

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("Auth Forms (LoginForm & RegisterForm)", () => {
  it("validates login form client-side before calling API", async () => {
    renderWithQuery(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByText(/email không đúng định dạng/i)).toBeInTheDocument();
    expect(await screen.findByText(/vui lòng nhập mật khẩu/i)).toBeInTheDocument();
  });

  it("displays API error banner on invalid login credentials", async () => {
    server.use(
      http.post(`${API_BASE}/auth/login`, () =>
        HttpResponse.json(
          {
            error: {
              code: "INVALID_CREDENTIALS",
              message: "Email hoặc mật khẩu không chính xác.",
              details: [],
              request_id: "req_bad",
            },
          },
          { status: 401 },
        ),
      ),
    );

    renderWithQuery(<LoginForm />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "user@example.com" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "WrongPass1" } });
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Email hoặc mật khẩu không chính xác.");
  });

  it("validates weak password & mismatched confirmation in RegisterForm", async () => {
    renderWithQuery(<RegisterForm />);
    fireEvent.change(screen.getByLabelText("Tên hiển thị"), { target: { value: "Minh" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "minh@example.com" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "onlytext" } });
    fireEvent.change(screen.getByLabelText("Xác nhận mật khẩu"), { target: { value: "other123" } });
    fireEvent.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(await screen.findByText(/ít nhất 1 chữ cái và 1 chữ số/i)).toBeInTheDocument();
    expect(await screen.findByText(/mật khẩu xác nhận không khớp/i)).toBeInTheDocument();
  });

  it("redirects to /dashboard after valid registration", async () => {
    server.use(
      http.post(`${API_BASE}/auth/register`, () =>
        HttpResponse.json(
          {
            data: {
              user: {
                id: "u1",
                email: "minh@example.com",
                display_name: "Minh",
                avatar_url: null,
                created_at: "2026-12-23T00:00:00Z",
              },
              preferences: {
                theme: "system",
                week_starts_on: "monday",
                timezone: "UTC",
                default_timer_mode: "countdown",
                notifications_enabled: true,
                habit_reminders_enabled: true,
                quit_milestones_enabled: true,
                timer_alerts_enabled: true,
              },
            },
            meta: { request_id: "req_reg" },
          },
          { status: 201 },
        ),
      ),
    );

    renderWithQuery(<RegisterForm />);
    fireEvent.change(screen.getByLabelText("Tên hiển thị"), { target: { value: "Minh" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "minh@example.com" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "ValidPass123" } });
    fireEvent.change(screen.getByLabelText("Xác nhận mật khẩu"), {
      target: { value: "ValidPass123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard");
    });
  });
});
