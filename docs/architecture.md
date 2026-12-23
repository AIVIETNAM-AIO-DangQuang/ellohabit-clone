# Tài Liệu Kiến Trúc Hệ Thống — HelloHabit Clone

## 1. Tổng Quan Kiến Trúc

HelloHabit Clone được thiết kế theo mô hình **Modular Monolith Backend (API-First)** kết hợp **Next.js App Router Frontend**, đảm bảo phân tách rạch ròi giữa tầng trình bày, tầng giao tiếp API, tầng dịch vụ ứng dụng, tầng logic miền thuần túy (pure domain engines) và tầng lưu trữ dữ liệu.

```mermaid
flowchart TB
    subgraph Client["Frontend — Next.js 15 / React 19 / TypeScript"]
        UI["Design System v2 (globals.css + ui/* + layout/*)"]
        Pages["19 App Router Pages ((auth) & (app))"]
        Query["TanStack Query v5 + Optimistic Cache Sync"]
        API_Client["Typed Fetch Client + CSRF + Auto 401 Refresh"]
        Pages --> UI
        Pages --> Query --> API_Client
    end

    subgraph Edge["Reverse Proxy (Caddy 2 / Nginx)"]
        TLS["HTTPS TLS 1.3 + Security Headers"]
    end

    subgraph Backend["Backend — FastAPI / SQLAlchemy 2.x Async"]
        MW["Middleware: CORS + Request-ID + Security Headers + JSON Logger"]
        Routers["13 Modular Routers (/api/v1/*)"]
        Services["Application Services + ACID Transactions"]
        Domain["Pure Domain Engines (streak, scheduler, recurrence, calendar, quit)"]
        Repos["SQLAlchemy Async Repositories (User-Scoped)"]
        MW --> Routers --> Services
        Services --> Domain
        Services --> Repos
    end

    subgraph Infra["Data & Runtime Infrastructure"]
        PG[("PostgreSQL 16 (Primary Persistent Store)")]
        Redis[("Redis 7 (Cache & Distributed Rate Limiting)")]
    end

    API_Client -->|"HTTPS + HttpOnly Cookies"| TLS --> MW
    Repos --> PG
    Services --> Redis
```

---

## 2. Kiến Trúc Frontend (`frontend/`)

| Lớp | Đường dẫn | Trách nhiệm |
|---|---|---|
| **App Routes & Middleware** | `src/app/(auth)/`, `src/app/(app)/`, `src/app/api/health/`, `src/middleware.ts` | Định tuyến 19 trang, bảo vệ tuyến đường bằng cookie `hh_access_token`, kiểm tra liveness `/api/health`. |
| **Design System v2** | `src/app/globals.css`, `src/components/ui/`, `src/components/layout/`, `src/components/feedback/` | Token tập trung Light/OLED Dark (trong `@layer base`), `AppShell` 3 tầng nền, `LeftBlackRail`, `MobileBottomNav`, `DateStrip`, `HabitActionBox` SVG tiến độ, hoạt ảnh CSS thuần tôn trọng `prefers-reduced-motion`. |
| **Feature Modules** | `src/features/{auth,dashboard,habits,tasks,calendar,goals,journal,timer,quit,settings}/` | Đóng gói độc lập `api.ts`, `hooks/`, `schemas.ts` (Zod), `types.ts`, và `components/`. |
| **Core Utilities** | `src/lib/api-client.ts`, `src/lib/date-tz.ts`, `src/lib/habit-colors.ts` | Xử lý phong bì chuẩn `{ data, meta }` / `{ error }`, tự xoay vòng token 401 an toàn (single-flight refresh), xử lý ngày địa phương và 24 bảng màu thích ứng. |

---

## 3. Kiến Trúc Backend (`backend/`)

### 3.1 Cấu trúc phân lớp từng mô-đun (`backend/app/modules/<module>/`)
Mỗi mô-đun nghiệp vụ (13 mô-đun: `health`, `auth`, `settings`, `habits`, `analytics`, `tasks`, `dashboard`, `calendar`, `goals`, `journal`, `timer`, `quit_tracker`, `notifications`) tách biệt rõ 5 tầng:
1. **`router.py`** — Chỉ nhận HTTP request, kiểm tra auth/CSRF, gọi `service` và trả `SuccessEnvelope`. Tuyệt đối không đặt logic tính chuỗi hay SQL tại đây.
2. **`schemas.py`** — Kiểm chứng Pydantic v2 chặt chẽ (ràng buộc ngày, múi giờ IANA, độ dài, giá trị dương).
3. **`service.py`** — Điều phối nghiệp vụ, kiểm tra quyền sở hữu `user_id`, quản lý ranh giới giao dịch ACID (`async with session.begin()`).
4. **`domain/`** — Các hàm tính toán thuần không phụ thuộc DB/HTTP, dễ kiểm thử đơn vị 100%:
   - `habits/domain/habit_scheduler.py` (tần suất ngày, thứ trong tuần, `N` ngày/tuần, chu kỳ tùy chỉnh)
   - `analytics/domain/streak_engine.py` (chuỗi hiện tại, dài nhất, tỷ lệ hoàn thành, ranh giới múi giờ, bỏ qua ngày, lưu trữ)
   - `tasks/domain/recurrence_engine.py` (sinh công việc lặp lại hàng ngày/tuần/tháng/tùy chỉnh không trùng lặp)
   - `calendar/domain/calendar_aggregator.py` (hợp nhất sự kiện cả ngày, đa ngày và theo giờ)
   - `quit_tracker/domain/quit_milestones.py` (14+ cột mốc thời gian từ bỏ)
5. **`repository.py` & `models.py`** — Truy vấn SQLAlchemy 2.x Async luôn gắn điều kiện cô lập `user_id == current_user.id`.

### 3.2 Lớp Hạ tầng Lõi (`backend/app/core/`)
- **`config.py`:** Cấu hình tập trung qua `pydantic-settings`, tự động chặn khởi động ở `staging`/`production` nếu thiếu HTTPS CORS, bật `DEBUG`, tắt `COOKIE_SECURE` hoặc dùng khóa mẫu.
- **`security.py`:** Argon2id password hashing, JWT `HS256` ngắn hạn (15 phút), Refresh Token xoay vòng kèm phát hiện tái sử dụng (reuse detection), cookie `HttpOnly + Secure + SameSite`, kiểm tra CSRF `Origin`/`Referer` cho mọi yêu cầu thay đổi dữ liệu.
- **`logging.py`:** Ghi log JSON có cấu trúc (`JsonLogFormatter`) gắn `request_id` xuyên suốt qua `contextvars`.
- **`errors.py`:** Bắt tập trung `AppError`, `RequestValidationError`, `IntegrityError` (ánh xạ ràng buộc DB sang mã lỗi nghiệp vụ 409) và lỗi 500 không rò rỉ stack trace ra client; hàm `serialize_safe_context` tự ẩn mọi khóa nhạy cảm.
- **`rate_limit.py` & `cache.py`:** Bộ chuyển đổi linh hoạt dùng **Redis** ở production và **In-Memory** ở môi trường phát triển cục bộ.

---

## 4. Vòng Đời Yêu Cầu & Bảo Mật

1. **Ingress (Caddy/Nginx):** Chấm dứt TLS 1.3, thêm `HSTS`, chuyển tiếp `X-Forwarded-Proto` và `X-Real-IP`.
2. **Request Context Middleware (`main.py`):** Gắn `X-Request-ID`, đo độ trễ `duration_ms`, đính kèm Security Headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` cho `/auth/*`, `HSTS` ở production) và ghi 1 bản log JSON hoàn chỉnh.
3. **Authentication & Ownership Isolation:** Mọi endpoint nghiệp vụ phụ thuộc `get_current_user` (xác thực cookie `hh_access_token`) và `verify_csrf_origin` (cho `POST/PUT/PATCH/DELETE`). Mọi bản ghi không thuộc `current_user.id` đều trả `404 RESOURCE_NOT_FOUND` (ngăn IDOR và tránh rò rỉ sự tồn tại của tài nguyên).
4. **Sanitization:** Nội dung Rich Text của Nhật ký được làm sạch phía server bằng `nh3` trước khi lưu xuống PostgreSQL.
