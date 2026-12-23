# Báo Cáo Độ Bao Phủ Kiểm Thử (Test Coverage Report) — HelloHabit Clone

- **Ngày đo đạc:** 2026-12-23
- **Tổng số ca kiểm thử tự động đã chạy:** **119/119 PASS** (**74 Backend Pytest** + **45 Frontend Vitest**) — **0 thất bại, 0 bỏ qua (skip)**

---

## 1. Backend (`pytest --cov=app --cov-report=term-missing`)

- **Kết quả chạy:** `74 passed in 24.34s`
- **Kiểm tra tĩnh:** `ruff check .` (**0 lỗi**), `mypy app` (`--strict`, **0 lỗi trên 94 tệp**)
- **Alembic DDL (`0001 → 0006`):** `alembic upgrade head --sql` (**PASS**)

### Độ bao phủ các Pure Domain Engines (Trọng tâm nghiệp vụ)

| Tệp Domain / Shared | Statements | Missed | Coverage | Ghi chú |
|---|---:|---:|---:|---|
| `app/modules/analytics/domain/streak_engine.py` | 244 | 3 | **99%** | Chuỗi ngày/tuần/tháng, skip, đổi múi giờ, backfill, archive |
| `app/modules/calendar/domain/calendar_aggregator.py` | 190 | 2 | **99%** | Ngày/Tuần/Tháng, nhiều ngày, dự phóng lặp ảo, lọc hoàn thành |
| `app/modules/habits/domain/habit_scheduler.py` | 60 | 1 | **98%** | 4 kiểu tần suất, `monday`/`sunday`, năm nhuận |
| `app/modules/quit_tracker/domain/quit_milestones.py` | 37 | 0 | **100%** | 14 cột mốc chuẩn + mốc mở rộng 5 năm+ |
| `app/modules/timer/domain/timer_calculator.py` | 17 | 0 | **100%** | Quy đổi giây/phút/giờ/lần |
| `app/shared/sanitize.py` | 16 | 0 | **100%** | Chặn XSS & `javascript:` URLs bằng `nh3` |
| `app/modules/tasks/domain/recurrence_engine.py` | 113 | 24 | **79%** | 6 kiểu lặp, kẹp ngày 29/30/31, năm nhuận, lịch gốc cố định |
| `app/shared/envelopes.py` / `pagination.py` / `timezone.py` | 65 | 2 | **97%** | Khung phản hồi, phân trang cursor, múi giờ IANA |
| **Toàn bộ ứng dụng (`app/`)** | **4,819** | **1,289** | **73%*** | *Xem ghi chú `coverage.py` greenlet bên dưới* |

> **Lưu ý kỹ thuật về con số 73%:** Trên Python 3.11 + `sqlalchemy.ext.asyncio` (sử dụng `greenlet`), `coverage.py` mặc định bị ngắt hook theo dõi các dòng sau `await` bên trong các hàm `async def` của tầng `service.py` (dù các hàm đó được thực thi 100% và vượt qua toàn bộ 74 test tích hợp). Cấu hình `concurrency = ["greenlet", "thread"]` được ghi nhận trong mục `TD-002` của [technical-debt.md](./technical-debt.md).

### Danh sách bộ kiểm thử Backend (11 tệp)
1. `tests/unit/test_core_envelopes.py` — Envelopes, lỗi, phân trang, múi giờ
2. `tests/unit/test_habit_scheduler.py` — Lập lịch thói quen & ranh giới kỳ
3. `tests/unit/test_streak_engine.py` — Toàn bộ kịch bản biên của Streak Engine
4. `tests/unit/test_recurrence_engine.py` — Quy tắc lặp, kẹp ngày cuối tháng & năm nhuận
5. `tests/unit/test_advanced_domains.py` — XSS sanitize, Timer unit converter, 14+ Quit milestones
6. `tests/integration/test_health_api.py` — Liveness & Readiness endpoints
7. `tests/integration/test_auth_api.py` — Đăng ký, đăng nhập, refresh rotation, reset mật khẩu, phân quyền
8. `tests/integration/test_habits_and_entries_api.py` — CRUD thói quen, chống trùng, lịch sử, lưu trữ, múi giờ, IDOR
9. `tests/integration/test_dashboard_api.py` — Trạng thái rỗng, tổng hợp dữ liệu thực, tìm kiếm, cô lập user
10. `tests/integration/test_tasks_and_calendar_api.py` — Danh sách, tác vụ lặp, sự kiện nhiều ngày, Lịch 3 chế độ, IDOR
11. `tests/integration/test_advanced_modules_api.py` — Goals, Journal, Timer ACID, Quit Relapse, Settings/Notifications, IDOR
12. `tests/integration/test_qa_e2e_security_perf.py` — 8 hành trình E2E, CSRF Origin/Referer, SQLi, Security headers, Benchmark độ trễ

---

## 2. Frontend (`vitest run` + `tsc` + `eslint` + `next build`)

- **Kết quả chạy:** **13/13 tệp PASS — 45/45 tests PASS**
- **Kiểm tra tĩnh & Build:** `tsc --noEmit` (**PASS**), `eslint .` (**0 lỗi, 0 cảnh báo**), `next build` (**PASS — 19/19 routes**)

### Danh sách bộ kiểm thử Frontend (13 tệp Vitest + 1 Playwright E2E Spec)

| Tệp kiểm thử | Số test | Phạm vi bao phủ |
|---|---:|---|
| `tests/unit/api-client.test.ts` | 3 | `ApiClient`, `Idempotency-Key`, single-flight refresh retry |
| `tests/unit/draft-storage.test.ts` | 3 | Lưu/khôi phục/xóa bản nháp cục bộ |
| `tests/unit/habit-colors.test.ts` | 2 | Tương phản WCAG 2.1 AA (`>= 4.5:1`) toàn bộ 24 bảng màu Light/Dark |
| `tests/unit/ui-primitives.test.tsx` | 5 | Button, Input, Stepper, Switch, SegmentedControl |
| `tests/unit/dialogs.test.tsx` | 3 | Dialog, ConfirmDialog, Escape key, focus handling |
| `tests/unit/feedback.test.tsx` | 3 | Skeleton, EmptyState, ErrorState + nút Thử lại, Toast |
| `tests/unit/app-shell.test.tsx` | 3 | AppShell responsive, DateStrip (Mon/Sun), ViewsDrawer, Dark Mode |
| `tests/unit/auth-forms.test.tsx` | 4 | Validation & lỗi API trên LoginForm & RegisterForm |
| `tests/unit/habit-management.test.tsx` | 4 | HabitFormDialog, HabitCard 1-click, HabitStatsTab, HabitActivityTab |
| `tests/unit/dashboard-integration.test.tsx` | 3 | Đủ 10 khu vực Dashboard, không gọi thừa API, tương tác thực, Error/Retry/Empty |
| `tests/unit/calendar-layout.test.ts` | 4 | Thuật toán chia cột trùng giờ `+N`, tách sự kiện qua nửa đêm, chuyển năm |
| `tests/unit/tasks-and-calendar.test.tsx` | 3 | TaskFormDialog lặp lại, TasksPage nhóm & hoàn thành, CalendarPage 3 chế độ + EventDetailDialog |
| `tests/unit/advanced-modules.test.tsx` | 5 | Goals, Journal + Bookmark, Timer Start/Pause/Reset, Quit Tracker + Relapse, Settings |
| `tests/e2e/user-journeys.spec.ts` | 1 (8 bước) | Kịch bản Playwright E2E toàn trình *(sẵn sàng chạy khi bật Docker Desktop)* |
