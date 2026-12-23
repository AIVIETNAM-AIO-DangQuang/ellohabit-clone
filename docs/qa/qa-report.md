# Báo Cáo Đảm Bảo Chất Lượng (QA Report) — HelloHabit Clone

- **Ngày đánh giá:** 2026-12-23
- **Phạm vi:** Toàn bộ 12 mô-đun ứng dụng (Backend FastAPI + Frontend Next.js + Database Migrations `0001`–`0006`)
- **Trạng thái tổng quan:** **ĐẠT CÓ ĐIỀU KIỆN (PASS WITH ENVIRONMENTAL NOTE)** — 100% kiểm thử tự động Backend (`74/74`), Frontend (`45/45`), kiểm tra kiểu tĩnh (`mypy --strict`, `tsc --noEmit`), Lint (`ruff`, `eslint` 0 lỗi / 0 cảnh báo), Migration DDL (`0001 → 0006`) và Production Build (`next build`) đều **PASS** sau khi khắc phục **8/8 lỗi xác nhận** (`BUG-001` → `BUG-008`). Riêng chạy Playwright E2E trực tiếp trên trình duyệt sống đối với PostgreSQL thật chưa thể chạy tại máy cục bộ vì Docker Desktop daemon hiện đang tắt (đã soạn sẵn kịch bản [user-journeys.spec.ts](../../frontend/tests/e2e/user-journeys.spec.ts) và đã xác minh toàn trình 8 hành trình ở tầng API tích hợp trong [test_qa_e2e_security_perf.py](../../backend/tests/integration/test_qa_e2e_security_perf.py)).

---

## 1. Kiểm Thử Chức Năng (Functional Verification)

| # | Mô-đun / Chức năng | Trạng thái | Bằng chứng kiểm chứng |
|---|---|---|---|
| 1 | **Xác thực (Authentication)** | PASS | Đăng ký, đăng nhập, đăng xuất, refresh rotation, phát hiện tái sử dụng token, khôi phục mật khẩu, bảo vệ route (`middleware.ts` + `ProtectedAppLayout`), fix `BUG-001` (`Path=/`). |
| 2 | **CRUD Thói quen (Habits)** | PASS | Tạo/sửa/xóa/lưu trữ/khôi phục, 7 danh mục mặc định + CRUD danh mục tùy chỉnh, 24 màu thích ứng WCAG AA, 4 loại tần suất (`every_day`, `specific_weekdays`, `days_per_week`, `custom_interval`), lời nhắc. |
| 3 | **Hoàn thành Thói quen & Chống trùng** | PASS | Nhị phân chặn trùng `409 HABIT_ALREADY_COMPLETED_TODAY` + Partial Unique Index, `Idempotency-Key`, loại trừ lẫn nhau `logged`/`skipped`, chặn ngày tương lai & `< start_date`. |
| 4 | **Tiến độ dạng số (Numeric)** | PASS | Ghi nhiều mục hoạt động trong ngày, tiến độ một phần, vượt mục tiêu, sửa & xóa lịch sử tự tính lại chuỗi. |
| 5 | **Tính toán Chuỗi (Streak Engine)** | PASS | Pure domain `O(D)` (`99%` coverage): chuỗi ngày, chuỗi tuần/`days_per_week`, chuỗi tháng, `skipped`, nghỉ giữa lịch, ân hạn đổi múi giờ, chấm bù nối chuỗi, lưu trữ/khôi phục. |
| 6 | **Quản lý Tác vụ (Tasks)** | PASS | CRUD danh sách tùy chỉnh (cấm xóa `Mặc định` `400`, xóa tự chuyển tác vụ về `Mặc định`), CRUD tác vụ, mức ưu tiên, danh mục, lọc kết hợp, tìm kiếm, phân trang cursor. |
| 7 | **Tác vụ Định kỳ (Recurring Tasks)** | PASS | 6 kiểu lặp (`daily`, `weekly`, `monthly`, `yearly`, `custom_interval`, `custom_weekdays`), kẹp ngày `29/30/31` & năm nhuận, giữ lịch sử bản đã xong, tự sinh bản kế tiếp chống trùng (`uq_tasks_recurrence_occurrence`), hỗ trợ `this_only` / `this_and_future` (đã fix `BUG-005`). |
| 8 | **Lịch (Calendar)** | PASS | 3 chế độ `Ngày / Tuần / Tháng`, thói quen + lời nhắc giờ + tác vụ + sự kiện kéo dài nhiều ngày + dự phóng ảo lặp, thuật toán chia cột trùng giờ `+N` & cắt sự kiện qua nửa đêm, lọc hoàn thành, hoạt động sắp tới. |
| 9 | **Bảng điều khiển (Dashboard)** | PASS | 10 khu vực sử dụng 100% dữ liệu thực qua `GET /api/v1/dashboard`, tương tác 1 chạm thói quen/nhiệm vụ, biểu đồ tuần, lời nhắc & hoạt động gần đây, hỗ trợ tác vụ nhiều ngày (đã fix `BUG-004`). |
| 10 | **Mục tiêu (Goals)** | PASS | Mục tiêu ngày/tuần/tháng/năm gắn thói quen (tự tổng hợp `HabitEntry`) hoặc độc lập, trạng thái `in_progress` / `achieved` / `exceeded`. |
| 11 | **Nhật ký (Journal)** | PASS | Tạo/sửa/xóa, định dạng phong phú đã làm sạch XSS bằng `nh3`, tìm kiếm, lọc theo thói quen & bookmark, bảo toàn snapshot thói quen khi thói quen bị xóa. |
| 12 | **Bộ đếm thời gian (Timer)** | PASS | Bấm giờ & Đếm ngược chống trôi đồng hồ (`Date.now()`), Tạm dừng/Tiếp tục/Đặt lại, lưu phiên + tự quy đổi đơn vị cộng `HabitEntry` trong ACID transaction. |
| 13 | **Theo dõi từ bỏ (Quit Tracker)** | PASS | Thiết lập mục tiêu & ngày bắt đầu (chặn tương lai `422`), đồng hồ sống cô lập tick 1 giây, 14+ cột mốc, ghi nhận tái phát giữ nguyên kỷ lục & lịch sử bất biến. |
| 14 | **Cài đặt & Thông báo** | PASS | Hồ sơ, Chủ đề Sáng/Tối/Hệ thống (đồng bộ sau đăng nhập — fix `BUG-006`), `week_starts_on`, múi giờ IANA (+ ân hạn chuỗi 1 ngày), bật/tắt thông báo, đổi mật khẩu & xóa tài khoản. |

---

## 2. Kiểm Thử Backend

- **API Validation:** Pydantic v2 kiểm chứng chặt chẽ, trả về `422` chuẩn `ErrorEnvelope` kèm `details[{field, reason}]` và `request_id`.
- **Ràng buộc CSDL:** Đã xác minh PostgreSQL DDL (`alembic upgrade head --sql` qua `0001 → 0006`), kiểm chứng thực tế `PRAGMA foreign_keys=ON` trên SQLite test (`ON DELETE CASCADE`, `ON DELETE SET NULL`, `ON DELETE RESTRICT`), và cập nhật ánh xạ lỗi toàn vẹn (`BUG-007`).
- **Ủy quyền & Cô lập dữ liệu:** Mọi repository đều lọc chặt `user_id == current_user.id`; toàn bộ kịch bản truy cập chéo (IDOR) giữa User A và User B trên Auth/Settings, Habits/Entries/Analytics, Tasks/Lists, Dashboard, Calendar, Goals, Journal, Timer, Quit Tracker đều trả `404`.
- **Giao dịch (ACID UoW):** Mọi thao tác đa bảng (đăng ký, đổi mật khẩu, hoàn thành tác vụ lặp, xóa danh sách tác vụ, lưu phiên Timer cộng `HabitEntry`, ghi nhận tái phát Quit Tracker) chạy trong `UnitOfWork.transaction()`.
- **Múi giờ:** Kiểm chứng thực tế ranh giới chuyển ngày `Asia/Ho_Chi_Minh (+07:00)` vs `UTC` (18:00 UTC = 01:00 ngày hôm sau tại VN) trên cả Habits, Analytics, Dashboard và Calendar.

---

## 3. Kiểm Thử Frontend

- **Điều hướng:** Đã khắc phục `BUG-002` bằng ngăn kéo điều hướng toàn bộ 10 mô-đun từ thanh trên cùng, bổ sung cho `LeftBlackRail` (Desktop/Tablet) và `MobileBottomNav` (Mobile).
- **Biểu mẫu & 4 Trạng thái UI:** Mọi biểu mẫu đều có kiểm chứng client-side trước khi gửi API; toàn bộ trang chính hỗ trợ đầy đủ `Loading` (`Skeleton`), `Empty` (`EmptyState` có CTA), `Error` (`ErrorState` có nút `Thử lại`) và `Success`.
- **Thích ứng (Responsive) & Tiếp cận (Accessibility):**
  - 24 màu thói quen đã qua kiểm thử tự động tỷ lệ tương phản WCAG 2.1 AA (`>= 4.5:1`) cho cả Light & Dark Mode (`habit-colors.test.ts`).
  - Các hộp thoại (`Dialog`, `ConfirmDialog`, `Sheet`) có `role="dialog"`, `aria-modal="true"`, đóng bằng phím `Escape` và khôi phục focus.
  - Mọi nút icon có `aria-label`; checkbox, switch, radio group dùng đúng semantic ARIA.

---

## 4. Kiểm Thử End-to-End (8 Hành Trình Người Dùng)

| Hành trình | Tích hợp API (Backend) | UI Integration (Vitest/MSW) | Playwright Live Browser |
|---|---|---|---|
| 1. Đăng ký và đăng nhập | PASS (`test_qa_e2e_security_perf.py`) | PASS (`auth-forms.test.tsx`) | Kịch bản sẵn sàng (`user-journeys.spec.ts`) |
| 2. Tạo một thói quen | PASS | PASS (`habit-management.test.tsx`) | Kịch bản sẵn sàng |
| 3. Hoàn thành một thói quen | PASS | PASS (`dashboard-integration.test.tsx`) | Kịch bản sẵn sàng |
| 4. Xem thống kê chuỗi ngày liên tiếp | PASS | PASS (`habit-management.test.tsx`) | Kịch bản sẵn sàng |
| 5. Tạo một tác vụ | PASS | PASS (`tasks-and-calendar.test.tsx`) | Kịch bản sẵn sàng |
| 6. Hoàn thành một tác vụ | PASS | PASS (`tasks-and-calendar.test.tsx`) | Kịch bản sẵn sàng |
| 7. Xem lịch | PASS | PASS (`tasks-and-calendar.test.tsx`) | Kịch bản sẵn sàng |
| 8. Tạo một mục nhật ký | PASS | PASS (`advanced-modules.test.tsx`) | Kịch bản sẵn sàng |

---

## 5. Đánh Giá Hiệu Suất (Performance)

- **Độ trễ API dưới tải (10 thói quen × 5 lượt ghi nhận + 15 công việc):**
  - `GET /api/v1/dashboard`, `GET /api/v1/calendar?view=month`, `GET /api/v1/analytics/reports?view=month` đều hoàn tất dưới ngưỡng ngân sách (`< 1000ms`, thực đo `< 150ms` trên SQLite trong bộ nhớ) nhờ kiến trúc gom truy vấn theo lô (**0 lỗi N+1**).
- **Yêu cầu mạng thừa phía Frontend:** Đã phát hiện và khắc phục `BUG-003` — loại bỏ lời gọi thừa `GET /habit-categories` khi mở `/dashboard` và `GET /task-lists` khi mở `/calendar` (chỉ tải khi người dùng mở hộp thoại tạo mới).
- **Hiệu suất hiển thị & Rò rỉ bộ nhớ:**
  - `QuitElapsedClock` cô lập `setInterval(1000)` trong component lá nhỏ, không kích hoạt re-render thẻ cha; mọi `setInterval`, `setTimeout` (debounce 250ms) và `window.addEventListener` trong `TimerPage`, `Dialog`, `DropdownMenu`, `ThemeProvider`, `QuickActionsFab` đều có hàm dọn dẹp `return () => ...` trong `useEffect`.
  - Kích thước bundle Next.js Production gọn nhẹ: First Load JS dùng chung `103 kB`; các trang nghiệp vụ từ `143 kB` đến `180 kB`.

---

## 6. Đánh Giá Bảo Mật (Security Audit)

- **Xác thực:** Argon2id (`time_cost=3, memory_cost=65536, parallelism=2`), kiểm tra mật khẩu giả hằng thời gian chống dò email, Refresh Token băm SHA-256 + xoay vòng phát hiện đánh cắp family.
- **Bảo vệ web (OWASP):**
  - **CSRF:** Cookie `SameSite=Lax` + kiểm tra `Origin` và fallback `Referer` (`BUG-008` đã fix) trả `403 CSRF_VALIDATION_FAILED`.
  - **XSS:** Không dùng `dangerouslySetInnerHTML` cho nội dung người dùng (duy nhất 1 script tĩnh `THEME_INIT_SCRIPT` chống FOUC); nội dung Rich Text nhật ký được lọc allowlist bằng `nh3` ở backend.
  - **SQL Injection:** 100% truy vấn dùng SQLAlchemy ORM/tham số hóa; đã kiểm thử tải `' OR 1=1 --`.
  - **Security Headers:** Đã xác minh `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Request-ID`.
  - **Secrets:** Quét toàn bộ `backend/app` và `frontend/src` — **0 khóa bí mật gán cứng**; `Settings` từ chối khởi động môi trường `staging`/`production` nếu phát hiện chuỗi giữ chỗ hoặc `COOKIE_SECURE=False` hoặc `DEBUG=True`.
