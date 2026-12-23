# Báo Cáo Lỗi (Bug Report) — HelloHabit Clone QA Audit

- **Ngày ghi nhận:** 2026-12-23
- **Tổng số lỗi phát hiện:** **8 lỗi** (1 Nghiêm trọng, 2 Cao, 4 Trung bình, 1 Thấp)
- **Trạng thái khắc phục:** **8/8 ĐÃ KHẮC PHỤC VÀ KIỂM CHỨNG LẠI (FIXED & VERIFIED)**

---

## Bảng Tổng Hợp Lỗi

| Mã lỗi | Mức độ | Mô-đun | Tóm tắt lỗi | Trạng thái |
|---|---|---|---|---|
| **BUG-001** | **CRITICAL** | Auth / Middleware | Cookie `hh_access_token` đặt `path="/api/v1"` khiến Next.js `middleware.ts` không đọc được phiên trên các route `/dashboard`, `/habits`... dẫn tới vòng lặp chuyển hướng về `/login` | **FIXED & VERIFIED** |
| **BUG-002** | **HIGH** | Navigation / UX | Các trang `/goals`, `/timer`, `/quit` không có đường dẫn điều hướng từ khung giao diện chung (`AppShell`), buộc người dùng gõ tay URL | **FIXED & VERIFIED** |
| **BUG-003** | **HIGH** | Performance / Frontend | `/dashboard` tự gọi `GET /habit-categories` và `/calendar` tự gọi `GET /task-lists` ngay khi tải trang dù modal tạo mới đang đóng | **FIXED & VERIFIED** |
| **BUG-004** | **MEDIUM** | Dashboard (Backend) | `DashboardService` chỉ so khớp `t.due_date == selected_date`, bỏ sót công việc kéo dài nhiều ngày (`due_date < selected_date <= end_date`) trên danh sách ngày và biểu đồ tuần | **FIXED & VERIFIED** |
| **BUG-005** | **MEDIUM** | Tasks UI (Frontend) | Hộp thoại xóa công việc lặp trên `/tasks` mô tả 2 lựa chọn phạm vi (`this_only` / `this_and_future`) nhưng thiếu nút chọn radio thực tế | **FIXED & VERIFIED** |
| **BUG-006** | **MEDIUM** | Settings / Theme | `ProtectedAppLayout` không đồng bộ `user_preferences.theme` từ backend vào `ThemeProvider` khi người dùng đăng nhập từ thiết bị/trình duyệt mới | **FIXED & VERIFIED** |
| **BUG-007** | **MEDIUM** | Backend Error Handling | `_map_integrity_error` chưa ánh xạ riêng các ràng buộc `uq_tasks_recurrence_occurrence`, `uq_habit_entries_skipped_day`, và `uq_*_lower_name` | **FIXED & VERIFIED** |
| **BUG-008** | **LOW** | Security / CSRF | `verify_csrf_origin` chỉ kiểm tra header `Origin`, bỏ qua kiểm tra `Referer` khi `Origin` bị ẩn trên yêu cầu thay đổi dữ liệu | **FIXED & VERIFIED** |

---

## Chi Tiết Khắc Phục & Kiểm Chứng Hồi Quy

### BUG-001 (CRITICAL) — Cookie Path không khớp Next.js Middleware
- **Tệp ảnh hưởng:** [backend/app/core/security.py](../../backend/app/core/security.py), [frontend/src/middleware.ts](../../frontend/src/middleware.ts)
- **Nguyên nhân gốc:** `set_auth_cookies()` đặt `path="/api/v1"` cho `hh_access_token` trong khi Next.js Middleware kiểm tra sự tồn tại của cookie trên các đường dẫn giao diện (`/dashboard`, `/habits`, ...).
- **Cách khắc phục:** Đổi `path="/"` cho `ACCESS_COOKIE_NAME` trong cả `set_auth_cookies` và `clear_auth_cookies` (giữ nguyên `HttpOnly`, `SameSite=Lax`, `Secure`, và vẫn giữ chặt `path="/api/v1/auth"` cho `REFRESH_COOKIE_NAME`).
- **Kiểm chứng:** `test_e2e_eight_core_user_journeys_end_to_end` xác minh `Set-Cookie` chứa `hh_access_token=...; HttpOnly; ... Path=/`.

### BUG-002 (HIGH) — Thiếu điều hướng tới toàn bộ mô-đun từ App Shell
- **Tệp ảnh hưởng:** [frontend/src/app/(app)/layout.tsx](../../frontend/src/app/(app)/layout.tsx)
- **Cách khắc phục:** Bổ sung nút menu góc trái trên `TopAppBar` mở `Sheet` điều hướng tới đầy đủ 10 trang (`/dashboard`, `/habits`, `/tasks`, `/goals`, `/calendar`, `/journal`, `/timer`, `/quit`, `/analytics/reports`, `/settings`) trên cả Mobile, Tablet và Desktop.

### BUG-003 (HIGH) — Yêu cầu API dư thừa trên Dashboard & Calendar
- **Tệp ảnh hưởng:** [frontend/src/features/habits/hooks/useHabits.ts](../../frontend/src/features/habits/hooks/useHabits.ts), [frontend/src/features/tasks/hooks/useTasks.ts](../../frontend/src/features/tasks/hooks/useTasks.ts), [frontend/src/app/(app)/dashboard/page.tsx](../../frontend/src/app/(app)/dashboard/page.tsx), [frontend/src/app/(app)/calendar/page.tsx](../../frontend/src/app/(app)/calendar/page.tsx)
- **Cách khắc phục:** Thêm tham số `enabled` cho `useCategories(enabled)` và `useTaskLists(enabled)`, chỉ kích hoạt khi modal tạo mới mở (`createHabitOpen` / `createTaskOpen`).
- **Kiểm chứng:** `dashboard-integration.test.tsx` khẳng định `categoryFetchCount === 0` khi tải Dashboard.

### BUG-004 (MEDIUM) — Dashboard bỏ sót công việc kéo dài nhiều ngày
- **Tệp ảnh hưởng:** [backend/app/modules/dashboard/service.py](../../backend/app/modules/dashboard/service.py)
- **Cách khắc phục:** Thay so sánh `t.due_date == selected_date` bằng khoảng ngày đầy đủ `t.due_date <= selected_date <= (t.end_date or t.due_date)` cho cả danh sách nhiệm vụ ngày và tính tỷ lệ 7 ngày trong `weekly_progress`.
- **Kiểm chứng:** `test_e2e_eight_core_user_journeys_end_to_end` xác minh sự kiện 2 ngày xuất hiện đúng trên Dashboard ở ngày thứ 2.

### BUG-005 (MEDIUM) — Thiếu lựa chọn phạm vi xóa công việc lặp trên `/tasks`
- **Tệp ảnh hưởng:** [frontend/src/app/(app)/tasks/page.tsx](../../frontend/src/app/(app)/tasks/page.tsx)
- **Cách khắc phục:** Bổ sung 2 nút radio (`Chỉ xóa lần thực hiện này` vs `Xóa lần này và dừng toàn bộ các lần lặp tương lai`) trong hộp thoại xác nhận xóa khi `task.recurrence_id != null`.

### BUG-006 (MEDIUM) — Đồng bộ chủ đề Sáng/Tối từ backend khi đăng nhập
- **Tệp ảnh hưởng:** [frontend/src/app/(app)/layout.tsx](../../frontend/src/app/(app)/layout.tsx)
- **Cách khắc phục:** Đồng bộ `data.preferences.theme` vào `ThemeProvider` một lần khi khởi tạo phiên đăng nhập mới theo `user.id`.

### BUG-007 (MEDIUM) — Ánh xạ thiếu mã lỗi ràng buộc toàn vẹn DB
- **Tệp ảnh hưởng:** [backend/app/core/errors.py](../../backend/app/core/errors.py)
- **Cách khắc phục:** Bổ sung ánh xạ cụ thể cho `uq_habit_entries_skipped_day`, `uq_tasks_recurrence_occurrence` và `lower_name`.

### BUG-008 (LOW) — Bổ sung kiểm tra `Referer` dự phòng trong CSRF guard
- **Tệp ảnh hưởng:** [backend/app/modules/auth/dependencies.py](../../backend/app/modules/auth/dependencies.py)
- **Cách khắc phục:** Kiểm tra nguồn gốc từ header `Referer` khi header `Origin` không được gửi kèm trên các yêu cầu `POST`/`PATCH`/`PUT`/`DELETE`.
- **Kiểm chứng:** `test_security_csrf_headers_unauthenticated_and_sqli_resistance` kiểm chứng chặn cả `Origin` giả mạo và `Referer` giả mạo bằng `403 CSRF_VALIDATION_FAILED`.
