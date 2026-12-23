# Phase 0 Technical Research & Architectural Decisions: HelloHabit Clone

**Branch**: `001-hellohabit-clone` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

Tài liệu này chốt toàn bộ các quyết định kỹ thuật trọng yếu, đánh giá sự đánh đổi (trade-offs) và loại bỏ mọi điểm mơ hồ kỹ thuật trước khi thiết kế chi tiết mô hình dữ liệu (`data-model.md`) và hợp đồng API (`contracts/`).

---

## DEC-01: Cấu Trúc Kho Lưu Trữ (Monorepo Web App)

- **Decision:** Sử dụng **Monorepo 2 ứng dụng rõ rệt** (`frontend/` dùng Next.js + `backend/` dùng FastAPI) kèm tệp điều phối chung (`docker-compose.yml`, `.github/workflows/ci.yml`) ở thư mục gốc.
- **Rationale:** Đáp ứng trực tiếp Nguyên tắc II (phân định rõ Frontend và Backend, giao tiếp qua hợp đồng API tường minh), cho phép phát triển, đánh phiên bản và kiểm thử tích hợp/E2E đồng bộ trong cùng một PR mà không cần công cụ điều phối đa repo phức tạp.
- **Alternatives considered:**
  - *Multi-repo (tách 2 repo riêng):* Phức tạp hóa CI/CD E2E và dễ lệch đồng bộ hợp đồng API giữa FE và BE.
  - *Full-stack Next.js (bỏ FastAPI):* Không đáp ứng tech stack yêu cầu (Python + FastAPI + SQLAlchemy 2.x + Alembic).

---

## DEC-02: Kiến Trúc Backend — Modular Monolith (FastAPI + SQLAlchemy 2.x Async)

- **Decision:** Triển khai Backend theo mô hình **Modular Monolith** (1 tiến trình FastAPI chia theo các mô-đun nghiệp vụ độc lập: `auth`, `dashboard`, `habits`, `goals`, `analytics`, `tasks`, `calendar`, `journal`, `timer`, `quit_tracker`, `notifications`, `settings`). Mỗi mô-đun tuân thủ nghiêm 4 lớp: `router` (HTTP/Pydantic) → `service` (Use-case & Transaction boundary) → `domain` (Hàm thuần không phụ thuộc DB/FastAPI) → `repository` (SQLAlchemy 2.x async truy vấn luôn gắn phạm vi `user_id`).
- **Rationale:** Đáp ứng Nguyên tắc II & V: tách biệt tuyệt đối logic nghiệp vụ (tính chuỗi, lập lịch, lặp lại tác vụ, tính cột mốc Quit) khỏi API controller để đạt 100% unit test không cần khởi tạo DB; tránh hoàn toàn rủi ro overengineering của microservices khi vận hành 1 nhóm phát triển.
- **Alternatives considered:**
  - *Microservices:* Dư thừa hạ tầng, phát sinh giao dịch phân tán (distributed transactions) cho các thao tác liên mô-đun như `Timer -> HabitEntry` hay `Dashboard` tổng hợp.
  - *Fat Controllers / Active Record:* Trộn lẫn HTTP, ORM và quy tắc tính chuỗi khiến kiểm thử đơn vị nặng và khó bảo trì.

---

## DEC-03: Kiến Trúc Frontend — Feature-Sliced Next.js App Router + TanStack Query

- **Decision:** Sử dụng **Next.js (App Router) + React + TypeScript (`strict: true`) + Tailwind CSS + shadcn/ui + TanStack Query + React Hook Form + Zod**. Tổ chức thư mục theo `src/features/<module>/` (mỗi mô-đun chứa `components/`, `hooks/`, `schemas/`, `api/`) dùng chung `src/components/ui/` (primitives từ shadcn/ui gắn Design Tokens từ `research/design-system.md`) và `src/lib/` (API client, formatters, date/timezone helpers).
- **Rationale:**
  - App Router quản lý rõ nhóm tuyến đường công khai `(auth)` và tuyến đường bảo vệ `(app)` (có kiểm tra phiên qua middleware/server layout + bọc client guard).
  - TanStack Query cung cấp sẵn **Optimistic Updates** (đạt mục tiêu phản hồi `< 100ms` cho chấm thói quen & tích tác vụ), tự động hoàn tác khi lỗi, deduplication và hủy bộ nhớ đệm có chọn lọc theo query key.
  - React Hook Form + Zod dùng chung schema kiểm chứng chặt chẽ, hiển thị lỗi trực tiếp tại từng trường.
- **Alternatives considered:**
  - *Redux Toolkit:* Nhiều boilerplate cho dữ liệu dạng server-state (thói quen, tác vụ, lịch, nhật ký). Chỉ dùng React Context / Zustand cực gọn cho client-only UI state (theme, active timer tick, views drawer, calendar view mode).

---

## DEC-04: Đánh Giá Tách Bảng vs Gộp Bảng Cho 14 Thực Thể Cơ Sở Dữ Liệu

Đánh giá chi tiết 14 thực thể được yêu cầu nhằm **cân bằng giữa toàn vẹn dữ liệu và tránh overengineering**:

| Thực thể yêu cầu | Quyết định thiết kế | Tên bảng PostgreSQL | Lý do & Đánh đổi |
|---|---|---|---|
| **User** | **Bảng riêng** | `users` | Thực thể danh tính gốc, giữ gọn nhẹ cho xác thực & khóa ngoại cô lập dữ liệu toàn hệ thống. |
| **UserPreference** | **Bảng riêng (1:1 với `users`)** | `user_preferences` | Tách cấu hình giao diện, múi giờ, ngày bắt đầu tuần, cờ thông báo khỏi bảng `users` để cập nhật tùy chọn UI không khóa bảng xác thực. |
| **HabitCategory** | **Bảng riêng** | `habit_categories` | Hỗ trợ cả danh mục mặc định lẫn danh mục tùy chỉnh của người dùng kèm màu/biểu tượng, tránh lưu chuỗi rời rạc khó đổi tên hàng loạt. |
| **Habit** | **Bảng riêng** | `habits` | Thực thể trung tâm của mô-đun thói quen (`boolean` / `count`, `positive` / `reduce`, `archived_at`). |
| **HabitSchedule** | **GỘP vào `habits` + Tách `habit_reminders` (1:N)** | Cột trong `habits` + bảng `habit_reminders` | Mỗi thói quen chỉ có **1 lịch thực hiện hoạt động** (`frequency_type`, `schedule_weekdays`, `schedule_days_per_week`, `custom_interval_days`, `start_date`). Tách bảng 1:1 `habit_schedules` sẽ buộc `JOIN` thừa trên mọi truy vấn Dashboard/Lịch/Chuỗi mà không đem lại lợi ích ở P0–P1. Ngược lại, **lời nhắc (`habit_reminders`)** có quan hệ `1:N` (nhiều khung giờ nhắc) nên PHẢI tách bảng riêng. |
| **HabitEntry** | **Bảng riêng** | `habit_entries` | Bảng lưu lịch sử hoạt động (append-heavy), hỗ trợ nhiều lượt/ngày cho thói quen số liệu, trạng thái `logged`/`skipped`, và áp đặt **Partial Unique Index** chống hoàn thành trùng lặp cho thói quen nhị phân + chống trùng `idempotency_key`. |
| **Goal** | **Bảng riêng** | `goals` | Cần tách khỏi `habits` để hỗ trợ mục tiêu đa kỳ (`daily`, `weekly`, `monthly`, `yearly`) và lưu lịch sử ảnh chụp ngưỡng mục tiêu (`effective_from`, `effective_to`) nhằm bảo toàn tính chính xác các kỳ quá khứ khi người dùng đổi mục tiêu (`BR-05.4`). |
| **TaskList** | **Bảng riêng** | `task_lists` | Quản lý danh sách `Mặc định` và danh sách tùy chỉnh kèm màu/biểu tượng/thứ tự; hỗ trợ chuyển tác vụ về `Mặc định` khi xóa danh sách (`BR-07.1`). |
| **Task** | **Bảng riêng** | `tasks` | Lưu từng tác vụ một lần và các bản thể thật (đã hoàn thành / hiện tại / đã sửa riêng) của chuỗi tác vụ lặp lại. |
| **TaskRecurrence** | **Bảng riêng** | `task_recurrences` | Tách quy tắc lặp khỏi `tasks` giúp không lặp dữ liệu quy tắc trên hàng trăm bản thể đã xong, hỗ trợ sạch thao tác `Chỉ lần này` vs `Lần này và các lần tiếp theo` (`BR-07.3`), và cho phép dự phóng ảo nhanh trên Lịch tương lai (`BR-08.4`). |
| **JournalEntry** | **Bảng riêng (+ bảng liên kết M:N `journal_entry_habits` & `journal_labels`)** | `journal_entries`, `journal_entry_habits`, `journal_labels`, `journal_entry_labels` | `FR-09.2` cho phép liên kết 1 bài nhật ký với **một hoặc nhiều thói quen** và `BR-09.3` yêu cầu giữ bài viết khi xóa thói quen -> bảng liên kết lưu `habit_id (ON DELETE SET NULL)` kèm `habit_name_snapshot` và `habit_color_snapshot`. |
| **TimerSession** | **Bảng riêng** | `timer_sessions` | Lưu lịch sử phiên bấm giờ/đếm ngược độc lập (`elapsed_sec`, `events_json`), liên kết `focus_habit_id (ON DELETE SET NULL)` + `habit_name_snapshot` và `habit_entry_id` để bảo toàn lịch sử khi xóa thói quen (`BR-03.2`). |
| **QuitTracker** | **Bảng riêng (+ bảng lịch sử `quit_relapses`)** | `quit_trackers`, `quit_relapses` | Mục tiêu từ bỏ có cấu trúc dữ liệu rất khác thói quen đếm (`quit_start_at TIMESTAMPTZ`, `milestone_notifications_enabled`, lịch sử tái phạm bất biến `quit_relapses`). Tách bảng riêng loại bỏ các cột `NULL` rải rác trong `habits` và giữ quy tắc nghiệp vụ tách bạch rõ ràng. |
| **Notification** | **Bảng riêng** | `notifications` | Lưu trung tâm thông báo trong ứng dụng và nhật ký gửi lời nhắc/cột mốc (`read_at`, `scheduled_for`, `delivered_at`) chống gửi trùng. |
| *(Bổ trợ Bảo mật)* | **2 bảng phụ nhỏ cho Auth** | `refresh_tokens`, `password_reset_tokens` | Bắt buộc để thực thi xoay vòng Refresh Token, thu hồi phiên khi đăng xuất/đổi mật khẩu (`BR-01.3`) và mã khôi phục dùng một lần hết hạn sau `30 phút` (`BR-01.2`). |

---

## DEC-05: Xử Lý Múi Giờ (Timezone Strategy)

- **Decision:** Áp dụng mô hình **Dual-Time Representation**:
  1. Mọi mốc sự kiện tức thời (`logged_at`, `started_at`, `ended_at`, `quit_start_at`, `relapsed_at`, `created_at`, `expires_at`) lưu bằng **`TIMESTAMPTZ` (UTC)** trong PostgreSQL.
  2. Mọi bản ghi gắn với ngày lịch của người dùng (`habit_entries.entry_date`, `habits.start_date`, `tasks.due_date`, `goals.effective_from`) lưu bằng **`DATE` (`YYYY-MM-DD`)** đã tính theo múi giờ IANA trong `user_preferences.timezone` (ví dụ `Asia/Ho_Chi_Minh`).
  3. Mọi lời nhắc theo giờ (`habit_reminders.reminder_time`, `tasks.due_time`) lưu bằng **`TIME`** cục bộ kết hợp `user_preferences.timezone` khi chuyển sang lịch nhắc thực tế.
- **Rationale:** Bảo đảm đổi múi giờ khi đi công tác/du lịch không bao giờ làm dịch lịch sử `HabitEntry` sang ngày hôm trước/hôm sau (`BR-06.4`), trong khi thời lượng thực của `TimerSession` và `QuitTracker` vẫn tuyệt đối chính xác theo giây UTC bất kể DST hay đổi múi giờ.
- **Alternatives considered:**
  - *Chỉ lưu `TIMESTAMPTZ` rồi nhóm `GROUP BY DATE(logged_at AT TIME ZONE user_tz)`:* Gây lỗi nghiêm trọng khi người dùng đổi múi giờ — các bản ghi cũ bị dịch ngày và làm gãy chuỗi quá khứ.

---

## DEC-06: Kiến Trúc Xác Thực & Bảo Mật Phiên

- **Decision:**
  - Băm mật khẩu bằng **Argon2id** (`argon2-cffi` / `pwdlib`).
  - Phát hành cặp token qua **Cookie `HttpOnly`, `Secure` (production), `SameSite=Lax`**:
    - `access_token`: JWT ký HS256/RS256 thời hạn ngắn (`15 phút`).
    - `refresh_token`: Chuỗi ngẫu nhiên mật mã học 256-bit lưu **bản băm SHA-256** trong bảng `refresh_tokens` (hạn `14 ngày`), áp dụng **Refresh Token Rotation** (mỗi lần làm mới phát hành token mới và thu hồi token cũ; nếu phát hiện tái sử dụng token đã thu hồi thì hủy toàn bộ family phiên).
  - Bảo vệ CSRF bằng xác minh header `Origin`/`Referer` + `SameSite=Lax` (và double-submit CSRF token cho các mutation nhạy cảm nếu tách domain).
  - Bắt buộc mật khẩu hiện tại khi đổi mật khẩu/xóa tài khoản; khôi phục mật khẩu tạo token 256-bit lưu bản băm SHA-256 trong `password_reset_tokens` (TTL `30 phút`, dùng 1 lần, thu hồi toàn bộ `refresh_tokens` khi đổi thành công).
- **Rationale:** An toàn hơn hẳn lưu JWT trong `localStorage` (miễn nhiễm đánh cắp token qua XSS), đáp ứng đầy đủ Nguyên tắc VII và `FR-01`.
- **Alternatives considered:**
  - *Lưu JWT trong `localStorage`:* Dễ bị đánh cắp nếu xảy ra lỗ hổng XSS.
  - *Stateful Session thuần trong Redis:* Yêu cầu Redis bắt buộc ngay từ P0; mô hình JWT ngắn hạn + Refresh Token trong PostgreSQL chạy hoàn hảo chỉ với PostgreSQL và vẫn thu hồi phiên tức thì qua DB/Redis.

---

## DEC-07: Vai Trò Của Redis (Tùy Chọn, Không Gây Phụ Thuộc Cứng Ở P0)

- **Decision:** Thiết kế các giao diện trừu tượng (`CacheStore`, `RateLimiter`, `BackgroundDispatcher`) với 2 adapter:
  - **Mặc định không cần Redis (P0 / Test):** Rate limiter & cache dùng bộ nhớ nội bộ / PostgreSQL, đủ nhẹ để chạy `pytest` và phát triển tối giản.
  - **Bật Redis qua `REDIS_URL` (Docker Compose / P1 / Production):** Redis đảm nhiệm Rate Limiting phân tán (sliding window cho `/auth/*`), bộ nhớ đệm ngắn hạn cho `Dashboard` & `Analytics` (tự xóa cache theo `user_id` khi có mutation), và hàng đợi lập lịch thông báo nhắc nhở/cột mốc (ARQ / APScheduler nhẹ).
- **Rationale:** Đáp ứng đúng yêu cầu *"Redis tùy chọn"* và nguyên tắc tránh overengineering: không bắt buộc hệ thống phải có Celery + RabbitMQ cồng kềnh, đồng thời mở rộng mượt mà khi tải tăng.
- **Alternatives considered:**
  - *Celery + RabbitMQ:* Quá nặng nề cho quy mô ứng dụng theo dõi thói quen giai đoạn đầu.

---

## DEC-08: Chiến Lược Kiểm Thử & CI/CD

- **Decision:**
  - **Backend (`Pytest`):** Unit test cho 100% hàm thuần trong `domain/` (Streak Engine, Habit Scheduler, Task Recurrence, Quit Milestones, Timer Calculator); Integration & API Contract tests dùng PostgreSQL test thực (trong Docker / test DB riêng) với transaction rollback sau mỗi test case.
  - **Frontend (`Vitest` + Testing Library):** Unit test cho helpers, Zod schemas, custom hooks; Component test cho 4 trạng thái (`Loading`, `Empty`, `Error`, `Success`) và form validation.
  - **E2E (`Playwright`):** Chạy trên 3 viewport chuẩn (`390×844` Mobile, `768×1024` Tablet, `1440×900` Desktop) cho 6+ hành trình người dùng cốt lõi (Light & Dark Mode).
  - **CI/CD (`GitHub Actions`):** Chạy song song 4 job bắt buộc trên mỗi PR (`frontend-lint-type-test`, `backend-lint-type-test` kèm PostgreSQL service container, `api-contract-check`, `e2e-playwright`).
- **Rationale:** Thỏa mãn Nguyên tắc VI & X — mọi PR đều có cổng chất lượng tự động trước khi hợp nhất.
