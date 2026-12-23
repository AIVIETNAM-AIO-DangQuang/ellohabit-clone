# Implementation Plan: HelloHabit Clone

**Branch**: `001-hellohabit-clone` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

**Related Phase 0 & Phase 1 Artifacts**:
- Technical Research & Trade-offs: [research.md](./research.md)
- Database Architecture & ERD: [data-model.md](./data-model.md)
- API Conventions & OpenAPI v1 Contract: [api-conventions.md](./contracts/api-conventions.md) | [openapi-v1.yaml](./contracts/openapi-v1.yaml)
- Quickstart & Validation Guide: [quickstart.md](./quickstart.md)

---

## Summary

Xây dựng **HelloHabit Clone** — ứng dụng web thương mại quản lý thói quen và năng suất cá nhân bao phủ trọn vẹn 12 mô-đun (`FR-01` đến `FR-12`) theo lộ trình ưu tiên `P0 → P1 → P2`. Kiến trúc sử dụng mô hình **Monorepo 2 ứng dụng tách biệt**: Frontend (**Next.js App Router + React + TypeScript + Tailwind CSS + shadcn/ui + TanStack Query + React Hook Form + Zod**) giao tiếp qua hợp đồng **REST API `/api/v1`** với Backend dạng **Modular Monolith** (**Python + FastAPI + SQLAlchemy 2.x Async + Pydantic v2 + Alembic**) lưu trữ trên **PostgreSQL** (và **Redis** tùy chọn cho bộ nhớ đệm, giới hạn tần suất phân tán và hàng đợi nhắc nhở). Toàn bộ logic nghiệp vụ lõi (lập lịch thói quen, tính chuỗi, tác vụ lặp lại, cột mốc từ bỏ, lịch) được cô lập thành các hàm thuần để dễ bảo trì và đạt 100% kiểm thử đơn vị.

---

## Technical Context

**Language/Version**: TypeScript 5.x (Frontend, `strict: true`, Node.js 20 LTS) & Python 3.12+ (Backend, `mypy --strict`)

**Primary Dependencies**:
- *Frontend:* Next.js (App Router), React 19, Tailwind CSS, shadcn/ui (Radix UI), TanStack Query v5, React Hook Form, Zod, Lucide Icons
- *Backend:* FastAPI, SQLAlchemy 2.x (Async + `asyncpg`), Pydantic v2, Alembic, `argon2-cffi`, `PyJWT`, `nh3`/`bleach` (Rich-Text allowlist sanitizer), `redis` (optional adapter)

**Storage**: PostgreSQL 16+ (primary ACID store); Redis 7+ (optional cache, distributed rate limiting, background reminder dispatch)

**Testing**: Pytest + `pytest-asyncio` + `httpx` (Backend unit/integration/API), Vitest + React Testing Library + MSW (Frontend unit/component), Playwright (E2E trên Mobile `390×844`, Tablet `768×1024`, Desktop `1440×900`)

**Target Platform**: Modern Web Browsers (Mobile-First responsive Web App: iOS Safari, Android Chrome, Desktop Chrome/Edge/Firefox/Safari) + Linux Containers (Docker Compose / Cloud)

**Project Type**: Modular Full-Stack Web Application (`frontend/` + `backend/`)

**Performance Goals**: First-load LCP `< 2.5s` (4G), cảm nhận phản hồi thao tác lõi `< 100ms` (Optimistic UI), API read p95 `< 200ms`, tìm kiếm/lọc `< 1s` với `1,000+` bản ghi/user, sai số Timer/Quit `<= ±1s` sau `60 phút`

**Constraints**: Bắt buộc đăng nhập cho mọi tuyến đường nội bộ (`P0–P1`), không có giới hạn Free/Premium (`P0–P1`), cô lập dữ liệu tuyệt đối theo `user_id`, WCAG 2.1 AA, lưu lịch sử mục tiêu & nhật ký bất biến, không overengineering

**Scale/Scope**: 12 mô-đun chức năng (`FR-01`–`FR-12`), 18 bảng PostgreSQL tối ưu (gộp `HabitSchedule` vào `habits`, tách `habit_reminders`, `task_recurrences`, `quit_trackers` + `quit_relapses`), thiết kế sẵn sàng mở rộng tới `10,000+` người dùng đồng thời

---

## Constitution Check

*GATE: Đã kiểm tra trước Phase 0 và tái kiểm tra sau Phase 1 Design dựa trên [constitution.md](../../.specify/memory/constitution.md) v1.0.0.*

| Nguyên tắc Quy chế | Cổng kiểm tra Pre-Design | Cổng kiểm tra Post-Design (Sau Phase 1) | Trạng thái |
|---|---|---|---|
| **I. Sản phẩm (Mobile-First, <100ms, 1–2 chạm)** | Ánh xạ 12 FR & 3 mốc viewport | Optimistic UI qua TanStack Query; Mobile Bottom Tab Bar (`<768px`), Tablet Left Rail (`768–1023px`), Desktop Left Rail + 2-col (`>=1024px`) | **PASS** |
| **II. Kiến trúc (Modular, SoC, API-First)** | Phân tách FE/BE & Pure Domain | 4 lớp rõ rệt `router -> service -> domain -> repository`; `contracts/openapi-v1.yaml` hoàn chỉnh trước khi code | **PASS** |
| **III. Chất lượng mã (Type Safety, SOLID, DRY)** | Strict TS + Strict Mypy | Pydantic v2 + Zod + SQLAlchemy 2.x typed models; hàm thuần trong `domain/` | **PASS** |
| **IV. Frontend (WCAG 2.1 AA, 4 trạng thái, Tokens)** | Token từ `research/design-system.md` | Radix/shadcn/ui (a11y + keyboard trap), CSS variables Light/Dark thích ứng tương phản, component chuẩn cho Loading/Empty/Error/Success | **PASS** |
| **V. Backend (Integrity, Ownership, Transactions)** | 14 thực thể & ranh giới ACID | Partial Unique Index chống trùng nhị phân & `idempotency_key`; 8 ranh giới ACID transaction rõ ràng trong `data-model.md`; repository luôn lọc `user_id` | **PASS** |
| **VI. Kiểm thử (Unit, Integration, API, E2E)** | Pytest + Vitest + Playwright | Kim tự tháp kiểm thử đầy đủ + CI GitHub Actions bao phủ 6+ hành trình cốt lõi | **PASS** |
| **VII. Bảo mật (Argon2id, HttpOnly, Sanitize, Rate Limit)** | Defense-in-depth | Argon2id + HttpOnly cookies + Refresh rotation + CSRF Origin check + allowlist Rich-Text sanitizer + sliding-window rate limit | **PASS** |
| **VIII. Hiệu năng (Index, Pagination, Cô lập Tick)** | Không N+1, Cursor pagination | Composite index dẫn đầu bằng `user_id`, GIN FTS cho Nhật ký, cursor pagination, cô lập tick Quit/Timer ở component lá | **PASS** |
| **IX. Tài liệu & X. Quy trình Spec-Driven** | Đủ tài liệu & Spec 16/16 | `research.md`, `data-model.md`, `contracts/`, `quickstart.md` sẵn sàng; 0 dòng code triển khai trái quy trình | **PASS** |

---

## 1. Kiến Trúc Hệ Thống (System Architecture)

```mermaid
flowchart LR
    subgraph Client["Trình duyệt (Mobile / Tablet / Desktop)"]
        UI["Next.js App Router + React + shadcn/ui"]
        TQ["TanStack Query (Cache + Optimistic UI)"]
        RHF["React Hook Form + Zod"]
        LocalDraft["Draft & Active Timer Guard"]
    end

    subgraph Edge["Reverse Proxy / HTTPS Termination"]
        Proxy["Nginx / Cloud Load Balancer (TLS 1.3 + Security Headers)"]
    end

    subgraph Backend["FastAPI Modular Monolith (Python 3.12)"]
        MW["Middleware: Request-ID, CORS, CSRF, Rate Limit, Auth Cookie"]
        Routers["API v1 Routers (/api/v1/*)"]
        Services["Application Services (ACID Unit of Work)"]
        Domain["Pure Domain Engines (Schedule, Streak, Recurrence, Calendar, Quit, Timer)"]
        Repos["Scoped Repositories (SQLAlchemy 2.x Async — user_id enforced)"]
    end

    subgraph Data["Tầng Lưu Trữ & Hạ Tầng"]
        PG[("PostgreSQL 16 (Primary ACID + FTS)")]
        Redis[("Redis 7 (Optional: Cache, Rate Limit, Reminder Queue)")]
        SMTP["Email Provider (Password Reset)"]
    end

    UI --> TQ --> Proxy
    UI --> RHF --> TQ
    Proxy -->|"/api/v1/*"| MW --> Routers --> Services
    Services --> Domain
    Services --> Repos --> PG
    MW -.->|"Optional"| Redis
    Services -.->|"Cache / Queue"| Redis
    Services -->|"Reset Link"| SMTP
```

### Nguyên tắc vận hành hệ thống
- **Một điểm vào API duy nhất (`/api/v1`):** Frontend và Backend chạy tách biệt; mọi tương tác dữ liệu đi qua REST JSON có cookie `HttpOnly` và phong bì phản hồi chuẩn.
- **Tối giản hạ tầng ở P0, mở rộng trơn tru ở P1:** Chỉ cần `PostgreSQL + FastAPI + Next.js` là chạy trọn vẹn toàn bộ hệ thống; bật `REDIS_URL` kích hoạt ngay cache nóng, rate limit phân tán và worker nhắc nhở nền mà không đổi mã nghiệp vụ.

---

## 2. Kiến Trúc Frontend (Next.js + React + TypeScript)

### 2.1 Nhóm tuyến đường (App Router Route Groups)
- **`(auth)` — Tuyến đường công khai:** `/login`, `/register`, `/forgot-password`, `/reset-password`. Nếu người dùng đã có phiên hợp lệ -> tự động chuyển hướng sang `/dashboard`.
- **`(app)` — Tuyến đường bảo vệ (`FR-01.5`):** Bọc bởi `AppShellLayout` (kiểm tra phiên qua `/api/v1/auth/me`, tự động lưu bản nháp đang gõ và chuyển về `/login?next=<path>` nếu phiên hết hạn — `BR-01.5`):
  - `/dashboard` (Tab 1 — Hôm nay: Tasks + Daily Habits + Other Habits/Quit + Weekly Progress + Quick Actions)
  - `/habits` & `/habits/new` & `/habits/[id]` (Theo dõi | Thống kê | Lịch sử hoạt động)
  - `/goals` (Mục tiêu Ngày / Tuần / Tháng / Năm)
  - `/analytics` & `/analytics/reports` (Báo cáo bản đồ nhiệt Tuần/Tháng/Năm)
  - `/tasks` (Tất cả công việc & Danh sách tùy chỉnh)
  - `/calendar` (Tab 3 — Lịch Ngày / Tuần / Tháng)
  - `/journal` & `/journal/new` & `/journal/[id]` (Tab 2 — Nhật ký Rich Text)
  - `/timer` (Bộ đếm giờ Bấm giờ & Đếm ngược)
  - `/quit` & `/quit/[id]` (Theo dõi từ bỏ & Cột mốc)
  - `/settings` (Tab 4 — Hồ sơ, Chủ đề, Thông báo, Múi giờ, Tài khoản)

### 2.2 Phân tầng Quản lý Trạng thái (State Architecture)
- **Server State (`TanStack Query v5`):** Nguồn chân lý cho mọi thực thể nghiệp vụ; tổ chức Query Key phân cấp (`['dashboard', date]`, `['habits', 'list']`, `['habits', id, 'analytics', timeframe]`, `['calendar', view, anchorDate]`, `['journal', filters]`).
  - Áp dụng **Optimistic Updates** cho 3 thao tác nóng nhất: đánh dấu/tăng thói quen, tích hoàn thành tác vụ và gắn/gỡ bookmark nhật ký -> đảm bảo phản hồi `< 100ms` và tự rollback + hiện Toast lỗi nếu API thất bại.
- **Form State (`React Hook Form + Zod`):** Mọi biểu mẫu dùng chung schema Zod khớp quy tắc `VR-xx` trong `spec.md`; tự động map mảng `error.details[]` từ Backend về đúng từng `field` bằng `setError`.
- **Client UI State (React Context / store siêu nhẹ):** Chủ đề (`theme` đồng bộ script chống nháy FOUC trước hydration), `ActiveTimerContext` (giữ phiên Timer chạy xuyên suốt khi đổi trang — `BR-10.4`), trạng thái mở/đóng Views Drawer và bản nháp cục bộ khi hết phiên.

### 2.3 Hệ thống Design Tokens & Responsive (`research/design-system.md` + `NFR-01`)
- Ánh xạ toàn bộ 3 lớp token vào `globals.css` (`:root` và `.dark`) + Tailwind theme:
  - Neutrals (`#000000` Left Rail, `#F4F4F4` / `#E8E8E8` / `#FFFFFF` Light, `#141414` / `#242424` Dark), Brand Indigo (`#5B6AC0`), Primary Dark (`#1E1E1E`).
  - **Adaptive Habit Swatch Map:** Mỗi màu thói quen mang cặp `{ lightBg, lightFg, darkBg, darkFg, tintBg }` bảo đảm tương phản WCAG 2.1 AA ở cả 2 chế độ.
  - Áp dụng `font-variant-numeric: tabular-nums` cho mọi bộ đếm Timer/Quit/Streak; cô lập interval tick `1s` trong component lá (`QuitElapsedCounter`, `TimerClock`) để không gây re-render Dashboard.
- **3 ngưỡng Responsive (`NFR-01`):**
  - `< 768px` (Mobile): Bottom Tab Bar 4 tab, Dashboard 1 cột, dải 7 ngày, Lịch chuyển nhanh Ngày/Tuần/Tháng.
  - `768px–1023px` (Tablet): Left Rail dọc `~76px`, Dashboard 1 cột (dọc) / 2 cột (ngang).
  - `>= 1024px` (Desktop): Left Rail đen `80px` + công tắc Sáng/Tối, vùng nội dung căn giữa `max-w-[960px]`, Dashboard 2 cột.

---

## 3. Kiến Trúc Backend (FastAPI Modular Monolith)

Mỗi mô-đun trong `backend/app/modules/<module>/` tuân thủ nghiêm 4 lớp tách biệt:

```text
HTTP Request
  └─> router.py        (Nhận request, xác thực Pydantic schema, gọi service, bọc Response Envelope)
        └─> service.py (Điều phối use-case, mở ACID transaction qua UnitOfWork, gọi domain & repos)
              ├─> domain.py     (HÀM THUẦN: không import FastAPI hay SQLAlchemy — dễ unit test 100%)
              └─> repository.py (SQLAlchemy 2.x async queries — MỌI hàm nhận user_id bắt buộc)
```

### Quy tắc kiến trúc Backend bắt buộc
1. **Controller mỏng tuyệt đối:** `router.py` KHÔNG ĐƯỢC chứa phép tính chuỗi, điều kiện lịch, truy vấn ORM hay quản lý commit/rollback.
2. **Unit of Work / Transaction Management:** Cung cấp dependency `get_uow()` quản lý `AsyncSession`: các lệnh đọc dùng session read-only; các lệnh ghi đa bảng dùng `async with uow.transaction():` để đảm bảo nguyên tử (ACID) theo đúng bảng mục 4 của [data-model.md](./data-model.md).
3. **Cô lập dữ liệu bắt buộc ở Repository:** Mọi phương thức repository đều yêu cầu tham số `user_id: UUID` và luôn chèn điều kiện `WHERE table.user_id == user_id`. Không tồn tại hàm `get_by_id(id)` không kèm `user_id`.

---

## 4. Kiến Trúc Cơ Sở Dữ Liệu & 5. Sơ Đồ ERD

Chi tiết đầy đủ về **18 bảng**, đánh giá tách/gộp **14 thực thể** (từ `DEC-04`), sơ đồ **ERD Mermaid**, kiểu dữ liệu, `CHECK` constraints, **Partial Unique Indexes** chống trùng lặp và **8 ranh giới ACID transaction** nằm tại [data-model.md](./data-model.md).

### Tóm tắt quyết định Tách vs Gộp cho 14 thực thể
- **Gộp hợp lý để tránh overengineering:** `HabitSchedule` (4 trường lịch hoạt động 1:1) được **gộp thẳng vào `habits`** để loại bỏ `JOIN` thừa trên mọi truy vấn Dashboard/Lịch/Chuỗi; tách riêng `habit_reminders` (1:N) cho nhiều lời nhắc.
- **Tách riêng bắt buộc vì toàn vẹn nghiệp vụ:** `users` + `user_preferences` (1:1); `habit_categories`; `habits`; `habit_entries` (lịch sử hoạt động + Partial Unique Index chống trùng nhị phân & idempotency); `goals` (lịch sử mục tiêu đa kỳ `effective_from..effective_to`); `task_lists`; `task_recurrences` (tách khỏi `tasks` để dự phóng ảo Lịch & sửa `this_only`/`this_and_future`); `tasks`; `journal_entries` + `journal_entry_habits` (lưu snapshot bảo toàn khi xóa thói quen) + `journal_labels`; `timer_sessions` (lưu snapshot); `quit_trackers` + `quit_relapses` (lịch sử tái phạm bất biến); `notifications`; kèm 2 bảng phụ bảo mật (`refresh_tokens`, `password_reset_tokens`).

---

## 6. Thiết Kế API (API-First REST `/api/v1`)

Toàn bộ chuẩn phong bì phản hồi (`{ data, meta }` và `{ error: { code, message, details, request_id } }`), phân trang cursor, header `Idempotency-Key`, bảng mã lỗi HTTP chuẩn và đặc tả OpenAPI 3.1 chi tiết cho toàn bộ endpoint của 12 mô-đun nằm tại:
- [contracts/api-conventions.md](./contracts/api-conventions.md)
- [contracts/openapi-v1.yaml](./contracts/openapi-v1.yaml)

---

## 7. Kiến Trúc Xác Thực (Authentication Architecture)

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as Next.js Frontend
    participant API as FastAPI Auth Service
    participant DB as PostgreSQL

    User->>FE: Nhập email + mật khẩu (Đăng nhập)
    FE->>API: POST /api/v1/auth/login (credentials: include)
    API->>API: Kiểm tra Rate Limit (10 lần / 15 phút)
    API->>DB: Tìm user theo LOWER(email)
    API->>API: Xác minh mật khẩu Argon2id (constant-time)
    API->>DB: Lưu SHA-256(refresh_token) + family_id (hạn 14 ngày)
    API-->>FE: 200 OK + Set-Cookie(hh_access_token=15m, hh_refresh_token=14d, HttpOnly, SameSite=Lax)

    Note over FE,API: Khi hh_access_token hết hạn sau 15 phút
    FE->>API: GET /api/v1/dashboard -> 401 SESSION_EXPIRED
    FE->>API: POST /api/v1/auth/refresh (tự động xoay vòng)
    API->>DB: Xác minh refresh_token chưa thu hồi -> Thu hồi bản cũ + Cấp bản mới (ACID)
    API-->>FE: 200 OK + Cặp cookie mới
    FE->>API: Tự động gọi lại GET /api/v1/dashboard -> 200 OK

    Note over FE,API: Nếu refresh_token hết hạn / bị thu hồi
    FE->>FE: Lưu bản nháp biểu mẫu/nhật ký đang dở -> Chuyển /login?next=...
```

- **Khôi phục mật khẩu (`FR-01.4`):** `POST /auth/password-reset/request` tạo token 256-bit, lưu `SHA-256(token)` vào `password_reset_tokens` (`expires_at = now + 30m`) và luôn trả phản hồi trung tính `200`. Khi xác nhận tại `/auth/password-reset/confirm`, trong cùng 1 ACID transaction: xác minh token chưa dùng & còn hạn -> đánh dấu `used_at` -> cập nhật `password_hash` mới -> thu hồi toàn bộ `refresh_tokens` của người dùng đó (`BR-01.3`).
- **Tái sử dụng Refresh Token bị đánh cắp:** Nếu hệ thống nhận một `refresh_token` đã có `revoked_at IS NOT NULL`, lập tức thu hồi toàn bộ token cùng `family_id` và buộc đăng nhập lại.

---

## 8. Kiến Trúc Lập Lịch Thói Quen (Habit Scheduling Engine)

Cài đặt dưới dạng hàm thuần `habit_scheduler.py` (`is_scheduled_on(habit, target_date) -> bool` và `get_period_bounds(period, target_date, week_starts_on) -> (start, end)`):

| Loại tần suất / Mục tiêu | Quy tắc xác định lịch | Hiển thị trên Dashboard (`FR-02`) |
|---|---|---|
| `every_day` (Hằng ngày) | Mọi `date >= start_date` | Nhóm `Thói quen hằng ngày` |
| `specific_weekdays` (Các ngày cụ thể) | `date >= start_date` và `date.weekday() in schedule_weekdays` | Nhóm `Thói quen hằng ngày` vào đúng thứ đã chọn |
| `custom_interval` (Mỗi `N` ngày) | `date >= start_date` và `(date - start_date).days % custom_interval_days == 0` | Nhóm `Thói quen hằng ngày` vào đúng ngày rơi lịch |
| `days_per_week` (`K` ngày/tuần) & Mục tiêu `weekly` | Áp dụng xuyên suốt khung tuần `[week_start .. week_end]` căn theo `week_starts_on` | Nhóm `Thói quen khác` xuyên suốt tuần (hiện `Đã đạt` nếu đạt sớm) |
| Mục tiêu `monthly` / `yearly` | Áp dụng xuyên suốt tháng dương lịch `[1..last_day]` hoặc năm `[01/01..12/31]` | Nhóm `Thói quen khác` xuyên suốt kỳ |

- **Lời nhắc (`habit_reminders`):** Worker định kỳ (hoặc bộ lập lịch nhẹ mỗi phút khi bật Redis/APScheduler) kiểm tra các lời nhắc khớp giờ cục bộ theo `user_preferences.timezone` trong cửa sổ 1 phút -> tạo bản ghi `notifications` (chống gửi trùng bằng `(reference_id, scheduled_for)`) để hiển thị trong trung tâm thông báo và kích hoạt Web Notification khi người dùng cho phép.

---

## 9. Thuật Toán Tính Chuỗi Liên Tục (Streak Calculation Engine)

Cài đặt trong hàm thuần `streak_engine.py`, không truy vấn DB (nhận vào `habit`, danh sách `entries` đã gộp theo ngày, `goals_history`, `today_local`, `week_starts_on` và cờ `timezone_grace_active`):

### 9.1 Quy tắc quyết định trạng thái 1 ngày / 1 kỳ
1. Lấy ngưỡng mục tiêu hiệu lực (`target_value`, `direction`) tại ngày/kỳ đó từ `goals_history` (nếu có) hoặc từ `habit`.
2. **Trạng thái 1 ngày (`eval_day`):**
   - Nếu `date < start_date` hoặc `date > today_local`: `OUT_OF_RANGE`.
   - Nếu có bản ghi `status = 'skipped'`: `SKIPPED`.
   - Nếu không rơi vào lịch (`!is_scheduled_on`): `REST_DAY`.
   - Với `positive`: `sum(logged.amount) >= target_value` -> `COMPLETED`; ngược lại `INCOMPLETE`.
   - Với `reduce`: khi ngày đã kết thúc (`date < today_local`), `sum(logged.amount) <= target_value` -> `COMPLETED`; nếu `> target_value` -> `FAILED`; trong ngày hôm nay `<= target_value` -> `IN_PROGRESS`.
3. **Trạng thái 1 kỳ Tuần / Tháng (`eval_period`):**
   - Với `days_per_week`: đếm số ngày `COMPLETED` trong tuần `>= schedule_days_per_week` -> `COMPLETED`.
   - Với `weekly` / `monthly`: `sum(logged.amount in period) >= target` (với `positive`) hoặc `<= target` (với `reduce`).

### 9.2 Thuật toán duyệt tính `current_streak`, `longest_streak` & `streaks_history` — Độ phức tạp `O(D)`
1. **Duyệt xuôi từ `start_date` đến `today_local`** (theo ngày cho thói quen ngày; theo kỳ tuần/tháng cho thói quen tuần/tháng):
   - Gặp `COMPLETED`: `running += 1`; cập nhật `longest = max(longest, running)`.
   - Gặp `SKIPPED` hoặc `REST_DAY`: **giữ nguyên `running`** (không tăng, không đặt về 0).
   - Gặp `INCOMPLETE` / `FAILED`:
     - Nếu đang ở **ngày/kỳ hiện tại** (`today_local` chưa hết kỳ) hoặc ngày liền trước nằm trong cửa sổ ân hạn vừa đổi múi giờ (`BR-06.4`): **không cắt đứt `running`** (tạm giữ làm `current_streak`).
     - Ngược lại (ngày/kỳ quá khứ đã trôi qua mà không đạt): chốt đoạn chuỗi vào `streaks_history` (nếu `running > 0`), đặt `running = 0`.
2. **Xử lý thói quen lưu trữ (`BR-03.1`):** Khi `archived_at IS NOT NULL`, chỉ tính lịch sử đến ngày `archived_date` để trả về `longest_streak` và biểu đồ lịch sử; khi `unarchived` (`archived_at` trở về `NULL`), thuật toán chạy xuyên qua đến `today_local` nên nếu đã bỏ lỡ ngày/kỳ trong khoảng lưu trữ thì `current_streak` tự nhiên bằng `0` trong khi `longest_streak` cũ vẫn được bảo toàn tuyệt đối.
3. **Chấm bù hoặc sửa lịch sử (`BR-04.4`):** Vì thuật toán chạy quyết định hoàn toàn từ `habit_entries`, mọi thay đổi quá khứ tự động nối lại hoặc cập nhật chuỗi chính xác 100% mà không bao giờ bị sai lệch trạng thái cache.

---

## 10. Thuật Toán Xử Lý Tác Vụ Lặp Lại (Task Recurrence Engine)

Cài đặt trong hàm thuần `recurrence_engine.py` tuân thủ chặt quyết định **Option A (`BR-07.2`, `BR-08.4`)**:

1. **Tính mốc kế tiếp bám lịch gốc cố định (`compute_next_occurrence(rule, after_date)`):**
   - `daily` / `custom_interval`: `anchor_date + k * interval_value days` với `k` nhỏ nhất sao cho ngày kết quả `> after_date`.
   - `weekly` / `custom_weekdays`: tìm thứ hợp lệ kế tiếp trong `weekdays` theo chu kỳ `interval_value` tuần từ `anchor_date` sao cho `> after_date`.
   - `monthly`: tăng `k * interval_value` tháng từ `anchor_date`, kẹp ngày bằng `min(day_of_month, last_day_of_target_month)` (xử lý tự động các ngày `29/30/31` và năm nhuận).
   - `yearly`: tăng `k * interval_value` năm từ `anchor_date` (29/02 năm không nhuận kẹp về `28/02`).
   - Kiểm tra điều kiện kết thúc (`end_type == 'on_date'` và `next_date > end_date`, hoặc `end_type == 'after_count'` và `occurrences_generated >= max_occurrences`) -> trả `None` và đánh dấu `is_active = FALSE`.
2. **Khi hoàn thành tác vụ lặp (`POST /tasks/{id}/complete` trong ACID transaction):**
   - Đặt tác vụ hiện tại `status = 'completed'`, `completed_at = now_utc`.
   - Gọi `compute_next_occurrence(rule, after_date = max(task.occurrence_date, today_local))` -> **tự nhảy qua các mốc đã trễ** để không tạo dồn nhiều tác vụ quá hạn.
   - Tạo 1 bản ghi `tasks` mới cho `next_date` (nếu chưa tồn tại theo `uq_tasks_recurrence_occurrence`) và tăng `occurrences_generated`.
3. **Dự phóng ảo cho Lịch (`project_occurrences(rule, existing_task_dates, window_start, window_end)`):**
   - Sinh danh sách mốc ngày ảo rơi trong `[window_start, window_end]` có `date > latest_real_occurrence_date` và chưa có trong `existing_task_dates`, gắn cờ `is_virtual: true` trả về cho `FR-08` mà không ghi vào DB.
4. **Sửa / Xóa tác vụ lặp (`scope`):**
   - `this_only`: chỉ sửa/xóa bản ghi `tasks` hiện tại (giữ nguyên `task_recurrences`).
   - `this_and_future`: sửa/vô hiệu hóa `task_recurrences` (chặn sinh thêm tương lai) và cập nhật các bản `tasks` tương lai chưa hoàn thành cùng `recurrence_id`, giữ nguyên toàn bộ bản đã hoàn thành trong quá khứ.

---

## 11. Kiến Trúc Lịch (Calendar Aggregator — `FR-08`)

1. **Tính ranh giới cửa sổ truy vấn theo múi giờ người dùng:**
   - `day`: `[anchor_date, anchor_date]`
   - `week`: 7 ngày từ đầu tuần căn theo `user_preferences.week_starts_on`
   - `month`: lưới đầy đủ 35–42 ô bao trùm tháng dương lịch (căn theo `week_starts_on`)
2. **Hợp nhất 3 nguồn dữ liệu trong 1 lượt gọi `GET /api/v1/calendar`:**
   - Tác vụ thật trong `[window_start, window_end]` (chia rõ `due_time IS NULL` -> `all_day_items`, có `due_time` -> `timed_blocks`).
   - Dự phóng ảo của các `task_recurrences` đang hoạt động (`is_virtual: true`).
   - Thói quen theo lịch trong cửa sổ (kèm trạng thái hoàn thành từ `habit_entries`): có `habit_reminders` giờ cụ thể -> khối giờ kèm biểu tượng chuông; không đặt giờ -> hiển thị trên dải `Cả ngày` và `daily_summaries` (tỷ lệ hoàn thành ngày cho chế độ Tháng).
3. **Bố cục hiển thị phía Frontend (`calendar_layout.ts`):**
   - **Tách sự kiện qua nửa đêm:** Nếu khối giờ có `end_time` vượt `24:00` (hoặc mốc UTC sang ngày sau), cắt thành 2 đoạn liền kề ở 2 cột ngày.
   - **Thuật toán xếp cột trùng giờ (Sweep-line interval partitioning):** Gom các khối chồng lấp theo giờ, giới hạn tối đa `2` cột song song trên Mobile (`<768px`) / `3` cột trên Desktop (`>=1024px`), phần dư gom vào nút `+N khác` mở popover chi tiết.
   - **Lọc hoàn thành (`BR-08.5`):** Hỗ trợ tham số `include_completed=true|false` để ẩn/hiện tức thì mục đã hoàn thành.

---

## 12. Cơ Chế Xử Lý Lỗi (Error Handling Architecture)

- **Backend:** Định nghĩa cây ngoại lệ miền tường minh (`AppError` -> `ValidationDomainError`, `NotFoundError`, `ConflictError`, `AuthenticationError`, `RateLimitError`). Đăng ký **Global Exception Handlers** trên FastAPI để:
  - Mọi `AppError`, `RequestValidationError` (Pydantic), `IntegrityError` (PostgreSQL — ví dụ bắt chính xác `uq_habit_entries_binary_day` -> `409 HABIT_ALREADY_COMPLETED_TODAY`) và `Exception` ngoài dự kiến đều được chuyển hóa sang cùng một **Error Envelope** kèm `request_id`.
  - Ghi log JSON có cấu trúc (`request_id`, `user_id`, `path`, `error_code`, latency), tuyệt đối không ghi mật khẩu/token và không trả stack trace về client ở production.
- **Frontend:**
  - `ApiClient` tập trung phân tích `Error Envelope`, tự động thử `POST /auth/refresh` một lần khi gặp `401 SESSION_EXPIRED` (kèm khóa hàng đợi refresh tránh gọi trùng nhiều request đồng thời); nếu refresh thất bại -> lưu bản nháp đang soạn và chuyển hướng `/login`.
  - `QueryErrorResetBoundary` + React Error Boundary ở cấp Route đảm bảo lỗi cục bộ 1 mô-đun không đánh sập toàn bộ App Shell.
  - Mọi màn hình thực thi chuẩn 4 trạng thái (`Skeleton` -> `EmptyState` -> `ErrorState + nút Thử lại` -> `Content`).

---

## 13. Kiến Trúc Bảo Mật (Security Architecture — OWASP Defense-in-Depth)

| Mối đe dọa | Biện pháp kiểm soát bắt buộc |
|---|---|
| **Đánh cắp mật khẩu / Brute-force** | Băm `Argon2id`; rate limiting sliding-window trên `/auth/login`, `/auth/register`, `/auth/password-reset/*`; phản hồi trung tính chống dò email. |
| **Chiếm đoạt phiên (XSS / CSRF)** | Cookie `HttpOnly` + `Secure` + `SameSite=Lax`; Access Token 15 phút + Refresh Token Rotation (phát hiện tái sử dụng hủy toàn bộ family); xác minh `Origin` chặt chẽ cho mọi mutation. |
| **IDOR (Truy cập trái phép dữ liệu người khác)** | Mọi query ở Repository bắt buộc lọc `user_id == current_user.id`; không tồn tại hoặc khác chủ sở hữu đều trả `404 RESOURCE_NOT_FOUND`. |
| **XSS qua Nhật ký Rich Text** | Backend làm sạch nội dung Rich Text & URL bằng thư viện allowlist (`nh3`, chỉ cho phép thẻ/định dạng an toàn và giao thức `http://`, `https://`, `mailto:`) trước khi lưu **và** Frontend render qua bộ render AST an toàn (cấm `dangerouslySetInnerHTML` trên HTML thô). |
| **SQL Injection** | 100% truy vấn dùng SQLAlchemy 2.x parameterized queries, cấm nội suy chuỗi SQL. |
| **Rò rỉ Secrets & Header yếu** | Nạp secrets qua `pydantic-settings` từ biến môi trường (từ chối khởi động nếu thiếu ở production); thiết lập `CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `HSTS` (production). |

---

## 14. Kiến Trúc Kiểm Thử (Testing Architecture)

| Tầng kiểm thử | Công cụ | Phạm vi & Mục tiêu bắt buộc |
|---|---|---|
| **Backend Unit Tests** | `Pytest` | 100% bao phủ các hàm thuần trong `domain/`: `habit_scheduler` (mọi tần suất + custom `N` ngày), `streak_engine` (ngày/tuần/tháng, skip, đổi múi giờ, archive/unarchive, chấm bù), `recurrence_engine` (trễ hạn, 29/30/31, năm nhuận, dự phóng ảo), `quit_milestones` (14 mốc + >4 năm), `timer_calculator`. |
| **Backend Integration & API Contract Tests** | `Pytest` + `httpx.AsyncClient` + PostgreSQL test | Kiểm thử toàn bộ endpoint theo `openapi-v1.yaml`, kiểm tra DB constraints (`uq_habit_entries_binary_day`, `idempotency_key`), rollback ACID transaction khi lỗi giữa chừng, kiểm tra bảo mật IDOR (`User B` không đọc/sửa được dữ liệu `User A` -> `404`) và rate limit (`429`). |
| **Frontend Unit & Component Tests** | `Vitest` + Testing Library + MSW | Kiểm chứng Zod schemas, hàm định dạng ngày/màu tương phản, component form validation, và đủ 4 trạng thái `Loading / Empty / Error / Success`. |
| **End-to-End Tests** | `Playwright` | Bao phủ 6+ hành trình trong `research/user-flows.md` và `quickstart.md` trên 3 viewport (`390×844`, `768×1024`, `1440×900`) ở cả Light Mode & Dark Mode. |

---

## 15. Kiến Trúc Triển Khai & CI/CD (Deployment Architecture)

- **Phát triển cục bộ (`Docker Compose`):**
  - Service mặc định: `postgres` (PostgreSQL 16 + volume dữ liệu + healthcheck).
  - Profile tùy chọn (`--profile cache`): `redis` (Redis 7).
  - Profile đầy đủ (`--profile full`): build & chạy cả `backend` và `frontend` trong container để kiểm thử giống production.
- **Pipeline CI/CD (`GitHub Actions`):**
  1. `backend-ci`: `ruff check` -> `mypy app` -> `alembic upgrade head` trên PostgreSQL service container -> `pytest --cov`.
  2. `frontend-ci`: `eslint` -> `tsc --noEmit` -> `vitest run` -> `next build`.
  3. `e2e-ci`: Khởi chạy stack bằng Docker Compose -> chạy `playwright test` -> lưu báo cáo/screenshot khi lỗi.
  4. `deploy` (khi hợp nhất vào nhánh chính): Build & push Docker images đa tầng (multi-stage, non-root user) -> chạy bước migration an toàn (`alembic upgrade head` theo chuẩn backward-compatible expand/contract) -> rolling update `backend` & `frontend` kèm kiểm tra `/api/v1/health`.
- **Vận hành Production:** Reverse proxy TLS 1.3, Managed PostgreSQL (sao lưu tự động hằng ngày + point-in-time recovery), Optional Managed Redis, log JSON tập trung có `request_id` và cảnh báo tỷ lệ lỗi `5xx`.

---

## Project Structure (Cấu Trúc Thư Mục Đề Xuất)

### Documentation (this feature)

```text
specs/001-hellohabit-clone/
├── spec.md                       # Đặc tả sản phẩm đã chốt (16/16 checklist)
├── plan.md                       # Tài liệu kế hoạch kỹ thuật này
├── research.md                   # Phase 0: Quyết định kỹ thuật & Trade-offs
├── data-model.md                 # Phase 1: Kiến trúc CSDL, ERD & Transactions
├── quickstart.md                 # Phase 1: Hướng dẫn khởi chạy & kịch bản kiểm chứng
├── contracts/
│   ├── api-conventions.md        # Chuẩn Envelope, mã lỗi, Idempotency, Rate limit
│   └── openapi-v1.yaml           # Hợp đồng OpenAPI 3.1 đầy đủ 12 mô-đun
└── checklists/
    └── requirements.md           # Checklist chất lượng đặc tả (16/16)
```

### Source Code (repository root — chưa khởi tạo trong giai đoạn plan)

```text
.
├── .github/workflows/
│   └── ci.yml                    # GitHub Actions: lint, typecheck, pytest, vitest, playwright
├── docker-compose.yml            # PostgreSQL 16 + optional Redis 7 + optional app services
├── README.md                     # Tổng quan, cài đặt <10 phút & liên kết tài liệu
├── backend/
│   ├── alembic/                  # Phiên bản migrations SQLAlchemy/Alembic
│   ├── alembic.ini
│   ├── pyproject.toml            # Dependencies, Ruff, Mypy, Pytest config
│   ├── .env.example
│   ├── Dockerfile
│   ├── app/
│   │   ├── main.py               # Khởi tạo FastAPI, middleware, exception handlers
│   │   ├── core/                 # config.py, security.py, errors.py, logging.py, rate_limit.py, cache.py
│   │   ├── db/                   # session.py, base.py, uow.py (ACID Unit of Work)
│   │   ├── shared/               # pagination.py, envelopes.py, timezone.py, sanitize.py
│   │   └── modules/
│   │       ├── auth/             # router, service, repository, schemas, models
│   │       ├── dashboard/        # router, service, schemas (tổng hợp read-model)
│   │       ├── habits/           # router, service, domain (habit_scheduler), repository, schemas, models
│   │       ├── goals/            # router, service, domain, repository, schemas, models
│   │       ├── analytics/        # router, service, domain (streak_engine, reports), schemas
│   │       ├── tasks/            # router, service, domain (recurrence_engine), repository, schemas, models
│   │       ├── calendar/         # router, service, domain (calendar_aggregator), schemas
│   │       ├── journal/          # router, service, repository, schemas, models
│   │       ├── timer/            # router, service, domain (timer_calculator), repository, schemas, models
│   │       ├── quit_tracker/     # router, service, domain (quit_milestones), repository, schemas, models
│   │       ├── notifications/    # router, service, repository, schemas, models
│   │       └── settings/         # router, service, repository, schemas, models
│   └── tests/
│       ├── conftest.py           # Async DB fixture + rollback isolation
│       ├── unit/                 # 100% pure domain tests
│       └── integration/          # API contract, transaction, auth & IDOR tests
└── frontend/
    ├── package.json
    ├── tsconfig.json             # strict: true
    ├── next.config.ts
    ├── tailwind.config.ts
    ├── .env.example
    ├── Dockerfile
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx        # Theme FOUC guard + QueryProvider + Toaster
    │   │   ├── globals.css       # Design Tokens (:root & .dark + habit swatches)
    │   │   ├── (auth)/           # login, register, forgot-password, reset-password
    │   │   └── (app)/            # AppShell + dashboard, habits, goals, analytics, tasks, calendar, journal, timer, quit, settings
    │   ├── components/
    │   │   ├── ui/               # shadcn/ui primitives chuẩn hóa
    │   │   ├── layout/           # LeftBlackRail, MobileBottomNav, TopAppBar, ViewsDrawer
    │   │   └── feedback/         # LoadingSkeleton, EmptyState, ErrorState
    │   ├── features/             # auth, dashboard, habits, goals, analytics, tasks, calendar, journal, timer, quit, settings
    │   ├── lib/                  # api-client.ts, query-client.ts, date-tz.ts, habit-colors.ts, draft-storage.ts
    │   └── types/                # Generated/typed API contracts
    └── tests/
        ├── unit/                 # Vitest unit & component tests
        └── e2e/                  # Playwright (mobile 390, tablet 768, desktop 1440)
```

**Structure Decision**: Chọn Option 2 (**Modular Web Application: `frontend/` + `backend/`**) để đáp ứng trực tiếp Nguyên tắc II (tách biệt Frontend Next.js và Backend FastAPI) cùng kiến trúc mô-đun đối xứng giữa hai bên.

---

## Các Quyết Định Kỹ Thuật & Đánh Đổi Chính (Key Trade-offs Summary)

| Quyết định | Lựa chọn | Đánh đổi đã chấp nhận |
|---|---|---|
| **Gộp `HabitSchedule` vào `habits` + tách `habit_reminders`** | Giảm `JOIN` trên mọi truy vấn Dashboard/Lịch/Chuỗi | Nếu sau này (P2) cần lịch sử thay đổi *lịch lặp theo thời gian*, sẽ bổ sung bảng `habit_schedule_history` |
| **Tách `quit_trackers` khỏi `habits`** | Schema sạch không có cột `NULL` rải rác, quy tắc nghiệp vụ tách bạch | Dashboard cần truy vấn gộp 2 bảng nhỏ (`habits` + `quit_trackers`) trong 1 dịch vụ đọc |
| **Tách `task_recurrences` + dự phóng ảo trên Lịch** | Không phình DB vô hạn, sửa `this_and_future` sạch sẽ | `Calendar` dịch vụ cần chạy thêm bước hợp nhất dự phóng nhẹ trong cửa sổ ngày đang xem |
| **Cookie `HttpOnly` + Refresh Rotation trong PostgreSQL** | Chống đánh cắp token qua XSS và không phụ thuộc cứng Redis ở P0 | Cần cấu hình `CORS` (`allow_credentials=True`) và kiểm tra `Origin` chính xác giữa FE/BE |
| **Redis là tùy chọn (`REDIS_URL`)** | Khởi chạy P0 cực nhẹ chỉ cần PostgreSQL; mở rộng mượt khi tải tăng | Ở môi trường đa replica production bắt buộc bật Redis để đồng bộ bộ đếm Rate Limit |

---

## Các Cột Mốc Phát Triển (Development Milestones)

| Cột mốc | Phạm vi | Đầu ra & Tiêu chí hoàn thành |
|---|---|---|
| **M0 — Foundation & DevOps (`P0`)** | Khung Monorepo, Docker Compose (PG + optional Redis), Alembic, FastAPI core (Envelope, Error handler, UoW), Next.js + Tailwind + shadcn/ui + Design Tokens (Light/Dark), GitHub Actions CI | `GET /api/v1/health` xanh, migration chạy sạch, App Shell responsive 3 viewport, CI chạy pass |
| **M1 — Auth & Core Settings (`P0`: `FR-01`, `FR-12`)** | Đăng ký/Đăng nhập/Đăng xuất, Refresh Rotation, Khôi phục mật khẩu, Protected routes + giữ bản nháp, Hồ sơ, Chủ đề Sáng/Tối, Múi giờ, Bắt đầu tuần | Đủ unit/API/IDOR test + E2E vòng đời tài khoản |
| **M2 — Habits, Tracking & Core Goals (`P0`: `FR-03`, `FR-04`, `FR-05` ngày/tuần)** | Danh mục thói quen, CRUD thói quen + lịch (hằng ngày, thứ cụ thể, `N` ngày/tuần, mỗi `N` ngày), Theo dõi nhị phân (chặn trùng DB) & số liệu (nhiều lượt + idempotency), Sửa/xóa lịch sử, Mục tiêu ngày/tuần | Unit test 100% `habit_scheduler`; API test chặn trùng `409` & `date < start_date` `422` |
| **M3 — Core Tasks, Streaks & Dashboard MVP (`P0`: `FR-02`, `FR-06` lõi, `FR-07` lõi)** | Tác vụ cơ bản (tạo/sửa/xóa/hoàn thành/ưu tiên/hạn), `streak_engine` (ngày/tuần/skip/đổi múi giờ), Dashboard `Hôm nay` (tỷ lệ ngày, chuỗi, tiến độ tuần, quick actions + Optimistic UI) | **Đạt cột mốc MVP (`P0`):** E2E toàn bộ luồng MVP trên Mobile/Tablet/Desktop |
| **M4 — Advanced Habits, Tasks & Calendar (`P1`: `FR-03`, `FR-05`, `FR-06`, `FR-07`, `FR-08`)** | Lưu trữ/khôi phục thói quen, Lời nhắc, Mục tiêu tháng/năm, Thống kê 5 kỳ + Biểu đồ + Báo cáo Heatmap, Danh sách tùy chỉnh & Tác vụ lặp lại (`recurrence_engine`), Lịch Ngày/Tuần/Tháng (dự phóng ảo, tràn cột `+N`, qua nửa đêm) | Unit test 100% `recurrence_engine` & `streak_engine` mở rộng; E2E Lịch & Báo cáo |
| **M5 — Journal, Focus Timer & Quit Tracker (`P1`: `FR-09`, `FR-10`, `FR-11`, `FR-12` thông báo)** | Nhật ký Rich Text (sanitize + FTS + liên kết nhiều thói quen + bookmark), Bộ đếm giờ (Stopwatch + Lap & Countdown -> ACID `HabitEntry`), Quit Tracker (14 cột mốc + tái phạm giữ lịch sử), Trung tâm Thông báo | E2E liên mô-đun Timer -> Habit, Quit Relapse, Xóa thói quen bảo toàn Nhật ký & Timer |
| **M6 — Hardening, Accessibility & P2 Readiness** | Kiểm toán hiệu năng (EXPLAIN ANALYZE, LCP `<2.5s`), kiểm toán WCAG 2.1 AA, tài liệu `README`/API hoàn chỉnh, chuẩn bị mở rộng `P2` (xuất ảnh báo cáo, Smart Input, xuất/nhập sao lưu) | Toàn bộ `SC-001`–`SC-008` đạt 100% trên CI |

---

## Complexity Tracking

*Không có vi phạm nào đối với Điều lệ dự án v1.0.0. Mọi quyết định kiến trúc đều tối giản, tách lớp rõ ràng và có căn cứ từ đặc tả.*
