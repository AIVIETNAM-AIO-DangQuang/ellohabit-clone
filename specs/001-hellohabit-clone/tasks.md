---
description: "Detailed, dependency-ordered implementation task list for HelloHabit Clone"
---

# Tasks: HelloHabit Clone

**Input**: Design documents from `specs/001-hellohabit-clone/`
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/api-conventions.md](./contracts/api-conventions.md), [contracts/openapi-v1.yaml](./contracts/openapi-v1.yaml), [quickstart.md](./quickstart.md), [constitution.md](../../.specify/memory/constitution.md)

**Tests**: Bắt buộc theo Điều lệ dự án (Nguyên tắc VI & X) và yêu cầu đặc tả (`NFR-08`). Mỗi giai đoạn đều có tiêu chí kiểm thử độc lập (`Pytest`, `Vitest`, `Playwright`).

## Format: `[ID] [P?] [Story?] Description with file path`

- **`[P]`**: Có thể thực hiện song song (khác tệp, không phụ thuộc tác vụ chưa xong).
- **`[US1]`..`[US9]`**: Ánh xạ tới User Story trong [spec.md](./spec.md) (Phase 1, Phase 3 và Phase 10 là hạ tầng/thiết kế/QA dùng chung nên không gắn nhãn Story).
- **Ưu tiên:** Mọi tác vụ đều gắn nhãn `[P0]`, `[P1]` hoặc `[P2]` theo lộ trình `P0 (MVP) → P1 → P2`.

## Path Conventions

- **Backend (FastAPI + SQLAlchemy 2.x + Alembic):** `backend/app/`, `backend/alembic/`, `backend/tests/`
- **Frontend (Next.js App Router + TypeScript + Tailwind + shadcn/ui):** `frontend/src/`, `frontend/tests/`
- **DevOps & Docs:** `docker-compose.yml`, `.github/workflows/ci.yml`, `README.md`

---

## Phase 1: Nền Tảng Dự Án (Project Foundation — P0)

**Purpose**: Khởi tạo khung Monorepo, Docker Compose, PostgreSQL, Alembic, công cụ lint/format, lõi Backend/Frontend và hạ tầng kiểm thử (`Pytest`, `Vitest`, `Playwright`, CI).

- [X] T001 Tạo cấu trúc thư mục gốc Monorepo và tệp môi trường mẫu tại `docker-compose.yml`, `backend/.env.example`, `frontend/.env.example`, `README.md`
  - **Yêu cầu liên quan:** `NFR-06`, Nguyên tắc II, VII, IX (`P0`)
  - **Phụ thuộc:** Không
  - **Tệp dự kiến:** `docker-compose.yml`, `backend/.env.example`, `frontend/.env.example`, `README.md`, `.gitignore`
  - **Chi tiết triển khai:** Khai báo service `postgres` (PostgreSQL 16 + healthcheck + volume), service `redis` tùy chọn theo profile `cache`, bộ biến môi trường khớp [quickstart.md](./quickstart.md), và bản nháp `README.md` mô tả tổng quan & cách chạy cục bộ.
  - **Tiêu chí nghiệm thu:** `docker compose config` hợp lệ; khởi động `docker compose up -d postgres` đạt trạng thái `healthy`; không commit tệp `.env` thật.
  - **Yêu cầu kiểm thử:** Kiểm tra bằng lệnh `docker compose config` và kết nối thành công tới PostgreSQL local.

- [X] T002 [P] Khởi tạo dự án Backend Python/FastAPI và quản lý phụ thuộc tại `backend/pyproject.toml`, `backend/app/main.py`, `backend/app/core/config.py`
  - **Yêu cầu liên quan:** `NFR-05`, `NFR-06`, Nguyên tắc II, III (`P0`)
  - **Phụ thuộc:** `T001`
  - **Tệp dự kiến:** `backend/pyproject.toml`, `backend/app/main.py`, `backend/app/core/config.py`, `backend/Dockerfile`
  - **Chi tiết triển khai:** Cài đặt `fastapi`, `uvicorn`, `sqlalchemy[asyncio]`, `asyncpg`, `pydantic>=2`, `pydantic-settings`, `alembic`, `argon2-cffi`, `PyJWT`, `nh3`; cấu hình nạp biến môi trường nghiêm ngặt qua `pydantic-settings` và endpoint `GET /api/v1/health` khớp [openapi-v1.yaml](./contracts/openapi-v1.yaml).
  - **Tiêu chí nghiệm thu:** `uvicorn app.main:app` chạy sạch và `GET /api/v1/health` trả về `200 OK` đúng chuẩn envelope.
  - **Yêu cầu kiểm thử:** API smoke test cho `GET /api/v1/health` trong `backend/tests/integration/test_health.py`.

- [X] T003 [P] Khởi tạo dự án Frontend Next.js + TypeScript + Tailwind CSS + shadcn/ui tại `frontend/package.json`, `frontend/tsconfig.json`, `frontend/next.config.ts`
  - **Yêu cầu liên quan:** `NFR-01`, `NFR-06`, Nguyên tắc III, IV (`P0`)
  - **Phụ thuộc:** `T001`
  - **Tệp dự kiến:** `frontend/package.json`, `frontend/tsconfig.json`, `frontend/next.config.ts`, `frontend/tailwind.config.ts`, `frontend/components.json`, `frontend/Dockerfile`
  - **Chi tiết triển khai:** Khởi tạo Next.js App Router với TypeScript `strict: true`, cài Tailwind CSS, shadcn/ui, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`.
  - **Tiêu chí nghiệm thu:** `npm run build` và `npx tsc --noEmit` chạy không lỗi.
  - **Yêu cầu kiểm thử:** Xác minh build và kiểm tra kiểu tĩnh sạch lỗi.

- [X] T004 Cấu hình kết nối PostgreSQL Async, SQLAlchemy 2.x Base, Unit of Work và Alembic migrations tại `backend/app/db/session.py`, `backend/app/db/base.py`, `backend/app/db/uow.py`, `backend/alembic/env.py`
  - **Yêu cầu liên quan:** `NFR-04`, Nguyên tắc V (`P0`)
  - **Phụ thuộc:** `T002`
  - **Tệp dự kiến:** `backend/app/db/session.py`, `backend/app/db/base.py`, `backend/app/db/uow.py`, `backend/alembic.ini`, `backend/alembic/env.py`
  - **Chi tiết triển khai:** Thiết lập `create_async_engine`, `async_sessionmaker`, `Base` có kiểu UUID/TIMESTAMPTZ chuẩn, lớp `UnitOfWork` hỗ trợ `async with uow.transaction():` và cấu hình Alembic chạy async đọc từ `Settings.DATABASE_URL`.
  - **Tiêu chí nghiệm thu:** `alembic upgrade head` chạy thành công không lỗi trên PostgreSQL sạch và rollback tự động hoạt động khi có ngoại lệ trong `uow.transaction()`.
  - **Yêu cầu kiểm thử:** Unit/Integration test xác minh commit & rollback của `UnitOfWork` trong `backend/tests/integration/test_uow.py`.

- [X] T005 Xây dựng lõi xử lý lỗi, Response Envelope, phân trang cursor, logging cấu trúc và adapter Rate Limit/Cache tại `backend/app/core/errors.py`, `backend/app/shared/envelopes.py`, `backend/app/shared/pagination.py`, `backend/app/core/rate_limit.py`, `backend/app/core/cache.py`
  - **Yêu cầu liên quan:** `NFR-03`, `NFR-05`, Nguyên tắc III, V, VII (`P0`)
  - **Phụ thuộc:** `T002`
  - **Tệp dự kiến:** `backend/app/core/errors.py`, `backend/app/core/logging.py`, `backend/app/core/rate_limit.py`, `backend/app/core/cache.py`, `backend/app/shared/envelopes.py`, `backend/app/shared/pagination.py`, `backend/app/shared/timezone.py`
  - **Chi tiết triển khai:** Hiện thực phong bì `{ data, meta }` và `{ error: { code, message, details, request_id } }` theo [api-conventions.md](./contracts/api-conventions.md), middleware gắn `X-Request-ID`, Global Exception Handlers (bắt cả `RequestValidationError` và PostgreSQL `IntegrityError`), adapter `RateLimiter` & `CacheStore` chạy in-memory mặc định hoặc Redis khi có `REDIS_URL`.
  - **Tiêu chí nghiệm thu:** Mọi lỗi 400/401/403/404/409/422/429/500 đều trả đúng Error Envelope kèm `request_id`, không lộ stack trace.
  - **Yêu cầu kiểm thử:** Unit test cho từng exception handler và cursor encoder/decoder trong `backend/tests/unit/test_core_envelopes.py`.

- [X] T006 [P] Cấu hình công cụ Linting & Formatting cho Backend và Frontend tại `backend/pyproject.toml`, `frontend/eslint.config.mjs`, `frontend/.prettierrc`
  - **Yêu cầu liên quan:** Nguyên tắc III (`P0`)
  - **Phụ thuộc:** `T002`, `T003`
  - **Tệp dự kiến:** `backend/pyproject.toml`, `frontend/eslint.config.mjs`, `frontend/.prettierrc`
  - **Chi tiết triển khai:** Cấu hình `ruff` (lint + format) và `mypy --strict` cho Backend; `eslint` (Next.js + TypeScript strict rules + jsx-a11y) và `prettier` cho Frontend.
  - **Tiêu chí nghiệm thu:** `ruff check .`, `mypy app`, `npm run lint`, `npm run typecheck` đều pass `0` lỗi.
  - **Yêu cầu kiểm thử:** Chạy trực tiếp 4 lệnh kiểm tra tĩnh xác nhận exit code `0`.

- [X] T007 [P] Thiết lập hạ tầng kiểm thử Backend (Pytest + Async PostgreSQL fixture) tại `backend/tests/conftest.py`
  - **Yêu cầu liên quan:** `NFR-08`, Nguyên tắc VI (`P0`)
  - **Phụ thuộc:** `T004`, `T005`
  - **Tệp dự kiến:** `backend/tests/conftest.py`, `backend/tests/factories.py`
  - **Chi tiết triển khai:** Tạo fixture kết nối `TEST_DATABASE_URL`, tự chạy Alembic migration đầu session, cô lập mỗi test case bằng nested transaction rollback và cung cấp `httpx.AsyncClient` test client.
  - **Tiêu chí nghiệm thu:** `pytest` chạy độc lập, không rò rỉ dữ liệu giữa các test case.
  - **Yêu cầu kiểm thử:** Chạy 2 test mẫu ghi dữ liệu và xác nhận DB sạch sau khi kết thúc.

- [X] T008 [P] Thiết lập hạ tầng kiểm thử Frontend (Vitest + RTL + MSW + Playwright 3 viewports) tại `frontend/vitest.config.ts`, `frontend/playwright.config.ts`
  - **Yêu cầu liên quan:** `NFR-01`, `NFR-08`, Nguyên tắc VI (`P0`)
  - **Phụ thuộc:** `T003`
  - **Tệp dự kiến:** `frontend/vitest.config.ts`, `frontend/tests/setup.ts`, `frontend/playwright.config.ts`, `frontend/tests/e2e/smoke.spec.ts`
  - **Chi tiết triển khai:** Cấu hình Vitest (jsdom, Testing Library, MSW) và Playwright với 3 project viewport chuẩn (`mobile: 390×844`, `tablet: 768×1024`, `desktop: 1440×900`).
  - **Tiêu chí nghiệm thu:** `npm run test` (Vitest) và `npx playwright test --list` hoạt động sạch sẽ.
  - **Yêu cầu kiểm thử:** Chạy 1 smoke unit test và 1 smoke Playwright test.

- [X] T009 Xây dựng tầng giao tiếp API & TanStack Query client phía Frontend tại `frontend/src/lib/api-client.ts`, `frontend/src/lib/query-client.ts`, `frontend/src/lib/date-tz.ts`, `frontend/src/lib/draft-storage.ts`
  - **Yêu cầu liên quan:** `FR-01`, `BR-01.5`, `NFR-05`, `NFR-07` (`P0`)
  - **Phụ thuộc:** `T003`, `T005`
  - **Tệp dự kiến:** `frontend/src/lib/api-client.ts`, `frontend/src/lib/query-client.ts`, `frontend/src/lib/date-tz.ts`, `frontend/src/lib/draft-storage.ts`, `frontend/src/types/api.ts`
  - **Chi tiết triển khai:** Tạo `apiClient` luôn gửi `credentials: "include"`, tự phân tích Response/Error Envelope, tự xoay vòng 1 lần `POST /api/v1/auth/refresh` có hàng đợi khóa (mutex) khi nhận `401 SESSION_EXPIRED`, hỗ trợ header `Idempotency-Key`, và tiện ích lưu/xóa bản nháp cục bộ `draft-storage.ts` khi phiên hết hạn.
  - **Tiêu chí nghiệm thu:** Yêu cầu song song gặp `401` chỉ gọi `/auth/refresh` đúng 1 lần rồi tự retry; khi refresh thất bại lưu bản nháp và chuyển hướng `/login`.
  - **Yêu cầu kiểm thử:** Unit test với MSW cho luồng refresh mutex, retry, map lỗi và `draft-storage` tại `frontend/tests/unit/api-client.test.ts`.

- [X] T010 [P] Cấu hình GitHub Actions CI pipeline tại `.github/workflows/ci.yml`
  - **Yêu cầu liên quan:** Nguyên tắc VI, X (`P0`)
  - **Phụ thuộc:** `T006`, `T007`, `T008`
  - **Tệp dự kiến:** `.github/workflows/ci.yml`
  - **Chi tiết triển khai:** Tạo 3 job chạy tự động trên PR/push: `backend-ci` (ruff, mypy, alembic, pytest + PostgreSQL service), `frontend-ci` (eslint, tsc, vitest, next build), `e2e-ci` (docker compose + playwright).
  - **Tiêu chí nghiệm thu:** Cấu hình YAML hợp lệ, có cache pip/npm và tải lên artifact báo cáo Playwright khi fail.
  - **Yêu cầu kiểm thử:** Kiểm tra cú pháp YAML và xác nhận các lệnh khớp chính xác scripts trong `pyproject.toml` & `package.json`.

**Checkpoint Phase 1**: Hạ tầng Monorepo, PostgreSQL, Alembic, lõi API/Frontend, kiểm thử và CI đã sẵn sàng.

---

## Phase 2: Xác Thực — Authentication (`[US1]` — Priority: P0) 🎯 MVP Gate

**Goal**: Cung cấp đầy đủ đăng ký, đăng nhập, xoay vòng phiên HttpOnly, đăng xuất, khôi phục mật khẩu, bảo vệ mọi tuyến đường nội bộ và hồ sơ người dùng (`FR-01`).
**Independent Test**: Kiểm thử độc lập trọn vẹn vòng đời: đăng ký -> vào trang bảo vệ -> sửa hồ sơ -> đăng xuất -> bị chặn khi truy cập lại -> khôi phục mật khẩu -> kiểm tra cách ly dữ liệu giữa 2 tài khoản.

- [X] T011 [US1] Tạo mô hình ORM và Alembic migration cho bảng xác thực & tùy chọn tại `backend/app/modules/auth/models.py`, `backend/app/modules/settings/models.py`, `backend/alembic/versions/0001_auth_and_preferences.py`
  - **Yêu cầu liên quan:** `FR-01`, `FR-12`, `BR-01.1`, `BR-01.2` (`P0`)
  - **Phụ thuộc:** `T004`
  - **Tệp dự kiến:** `backend/app/modules/auth/models.py`, `backend/app/modules/settings/models.py`, `backend/alembic/versions/0001_auth_and_preferences.py`
  - **Chi tiết triển khai:** Khai báo bảng `users`, `user_preferences`, `refresh_tokens`, `password_reset_tokens` bám sát [data-model.md](./data-model.md) cho toàn bộ trường có ràng buộc: `users.email` (unique `LOWER(email)`), `users.password_hash`, `users.display_name`, `user_preferences.theme`, `user_preferences.week_starts_on`, `user_preferences.timezone`, `user_preferences.default_timer_mode`, `refresh_tokens.token_hash`, `refresh_tokens.expires_at`, `refresh_tokens.revoked_at`, `password_reset_tokens.token_hash`, `password_reset_tokens.expires_at`, `password_reset_tokens.used_at`.
  - **Tiêu chí nghiệm thu:** `alembic upgrade head` và `alembic downgrade -1` chạy sạch; DB từ chối email trùng khác hoa/thường và `theme` sai enum.
  - **Yêu cầu kiểm thử:** Integration test kiểm chứng ràng buộc bảng trong `backend/tests/integration/test_auth_models.py`.

- [X] T012 [US1] Cài đặt tiện ích bảo mật Argon2id, JWT, Refresh Token hash và CSRF Origin guard tại `backend/app/core/security.py`, `backend/app/modules/auth/dependencies.py`
  - **Yêu cầu liên quan:** `FR-01.5`, `NFR-03`, Nguyên tắc VII (`P0`)
  - **Phụ thuộc:** `T011`
  - **Tệp dự kiến:** `backend/app/core/security.py`, `backend/app/modules/auth/dependencies.py`
  - **Chi tiết triển khai:** Cài đặt băm/xác minh Argon2id, tạo/giải mã JWT `hh_access_token` (15 phút), tạo chuỗi ngẫu nhiên 256-bit + SHA-256 cho `refresh_token`/`password_reset_token`, dependency `get_current_user` đọc cookie `HttpOnly` và middleware xác minh `Origin` cho các mutation.
  - **Tiêu chí nghiệm thu:** Token sai chữ ký/hết hạn trả `401`; mutation sai `Origin` trả `403 CSRF_VALIDATION_FAILED`.
  - **Yêu cầu kiểm thử:** Unit test cho Argon2id, JWT expiry, SHA-256 token và CSRF guard tại `backend/tests/unit/test_security.py`.

- [X] T013 [US1] Cài đặt AuthRepository, AuthService (ACID transactions) và `/api/v1/auth/*` Router tại `backend/app/modules/auth/repository.py`, `backend/app/modules/auth/service.py`, `backend/app/modules/auth/schemas.py`, `backend/app/modules/auth/router.py`
  - **Yêu cầu liên quan:** `FR-01.1`–`FR-01.6`, `BR-01.1`–`BR-01.4` (`P0`)
  - **Phụ thuộc:** `T005`, `T011`, `T012`
  - **Tệp dự kiến:** `backend/app/modules/auth/repository.py`, `backend/app/modules/auth/service.py`, `backend/app/modules/auth/schemas.py`, `backend/app/modules/auth/router.py`
  - **Chi tiết triển khai:** Triển khai toàn bộ 7 endpoint `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me`, `/auth/password-reset/request`, `/auth/password-reset/confirm` khớp [openapi-v1.yaml](./contracts/openapi-v1.yaml); bật Rate Limiting (`10/15m` login, `5/1h` register & reset), Refresh Token Rotation (phát hiện tái sử dụng thu hồi cả `family_id`), phản hồi trung tính khi yêu cầu reset, thu hồi mọi phiên khi đổi mật khẩu (`BR-01.3`), và khởi tạo `user_preferences` mặc định khi đăng ký trong cùng transaction.
  - **Tiêu chí nghiệm thu:** Khớp 100% mã HTTP, cookie flags (`HttpOnly`, `SameSite=Lax`, `Secure` theo env) và phong bì phản hồi.
  - **Yêu cầu kiểm thử:** API contract & security test cho toàn bộ 7 endpoint (bao gồm reuse detection & rate limit `429`) tại `backend/tests/integration/test_auth_api.py`.

- [X] T014 [P] [US1] Xây dựng các trang xác thực Frontend (`/login`, `/register`, `/forgot-password`, `/reset-password`) tại `frontend/src/features/auth/`, `frontend/src/app/(auth)/`
  - **Yêu cầu liên quan:** `FR-01.1`–`FR-01.4`, Nguyên tắc IV (`P0`)
  - **Phụ thuộc:** `T009`, `T013`
  - **Tệp dự kiến:** `frontend/src/features/auth/schemas.ts`, `frontend/src/features/auth/api.ts`, `frontend/src/features/auth/components/AuthCard.tsx`, `frontend/src/app/(auth)/login/page.tsx`, `frontend/src/app/(auth)/register/page.tsx`, `frontend/src/app/(auth)/forgot-password/page.tsx`, `frontend/src/app/(auth)/reset-password/page.tsx`
  - **Chi tiết triển khai:** Giao diện căn giữa tối giản theo `research/ui-analysis.md`, biểu mẫu React Hook Form + Zod kiểm chứng email, mật khẩu (`>=8` ký tự có chữ & số), xác nhận mật khẩu, trạng thái đang gửi (chống bấm đúp), hiển thị lỗi từng trường và thông báo trung tính khi gửi yêu cầu khôi phục.
  - **Tiêu chí nghiệm thu:** Biểu mẫu chặn dữ liệu sai trước khi gửi API; map lỗi backend về đúng trường; đăng nhập thành công điều hướng về `?next=` hoặc `/dashboard`.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest cho validation & error states tại `frontend/tests/unit/auth-forms.test.tsx`.

- [X] T015 [US1] Cài đặt bảo vệ tuyến đường nội bộ (Protected Routes) và cơ chế khôi phục bản nháp khi hết phiên tại `frontend/src/middleware.ts`, `frontend/src/features/auth/hooks/useAuth.ts`, `frontend/src/app/(app)/layout.tsx`
  - **Yêu cầu liên quan:** `FR-01.5`, `BR-01.5` (`P0`)
  - **Phụ thuộc:** `T009`, `T014`
  - **Tệp dự kiến:** `frontend/src/middleware.ts`, `frontend/src/features/auth/hooks/useAuth.ts`, `frontend/src/app/(app)/layout.tsx`
  - **Chi tiết triển khai:** Kiểm tra cookie phiên ở middleware & xác thực lại bằng `GET /api/v1/auth/me` trong `(app)/layout.tsx`; người dùng chưa đăng nhập truy cập mọi đường dẫn trong `(app)` bị chuyển sang `/login?next=<path>`; xóa sạch `draft-storage` và cache TanStack Query khi đăng xuất chủ động.
  - **Tiêu chí nghiệm thu:** Không thể truy cập `/dashboard`, `/habits`, `/tasks`, `/calendar`, `/journal`, `/settings` khi chưa đăng nhập; sau khi đăng nhập quay đúng trang đích.
  - **Yêu cầu kiểm thử:** Unit/Component test cho guard redirect và E2E auth flow cơ bản tại `frontend/tests/e2e/auth.spec.ts`.

- [X] T016 [P] [US1] Cài đặt tính năng Hồ sơ người dùng cơ bản (xem & cập nhật tên hiển thị/avatar) tại `backend/app/modules/settings/router.py`, `frontend/src/features/settings/components/ProfileCard.tsx`
  - **Yêu cầu liên quan:** `FR-01.6`, `FR-12.1` (`P0`)
  - **Phụ thuộc:** `T013`, `T015`
  - **Tệp dự kiến:** `backend/app/modules/settings/schemas.py`, `backend/app/modules/settings/service.py`, `backend/app/modules/settings/router.py`, `frontend/src/features/settings/components/ProfileCard.tsx`
  - **Chi tiết triển khai:** Triển khai `PATCH /api/v1/settings/profile` (kiểm chứng `users.display_name` theo [data-model.md](./data-model.md)) và thẻ hồ sơ có initials avatar mặc định khi chưa có `avatar_url`.
  - **Tiêu chí nghiệm thu:** Cập nhật tên hiển thị lưu bền vững vào PostgreSQL và đồng bộ tức thì vào `['auth', 'me']`.
  - **Yêu cầu kiểm thử:** API test cho `PATCH /api/v1/settings/profile` tại `backend/tests/integration/test_profile_api.py`.

- [ ] T017 [US1] Kiểm thử tích hợp xác thực đầu cuối (FE + BE) cho toàn bộ `US1` tại `frontend/tests/e2e/auth.spec.ts`
  - **Yêu cầu liên quan:** `FR-01`, `SC-001`, `SC-008` (`P0`)
  - **Phụ thuộc:** `T015`, `T016`
  - **Tệp dự kiến:** `frontend/tests/e2e/auth.spec.ts`
  - **Chi tiết triển khai:** Kiểm chứng luồng Đăng ký -> Protected route -> Cập nhật hồ sơ -> Đăng xuất -> Chặn truy cập -> Khôi phục mật khẩu -> Đăng nhập lại bằng mật khẩu mới.
  - **Tiêu chí nghiệm thu:** 100% kịch bản `US1` pass trên Playwright.
  - **Yêu cầu kiểm thử:** `npx playwright test tests/e2e/auth.spec.ts`.

**Checkpoint Phase 2**: Xác thực & Hồ sơ hoạt động độc lập, bảo vệ toàn bộ khu vực nội bộ.

---

## Phase 3: Hệ Thống Thiết Kế & Khung Giao Diện Thích Ứng (Design System — P0)

**Purpose**: Hiện thực trọn vẹn hệ thống thiết kế trực quan từ [research/design-system.md](../../research/design-system.md) và khung App Shell đáp ứng 3 mốc Responsive (`NFR-01`) & WCAG 2.1 AA (`NFR-02`).

- [X] T018 [P] Thiết lập Design Tokens (Màu sắc Light/Dark, Adaptive Habit Swatches, Typography `tabular-nums`, Spacing, Radius, Shadows) tại `frontend/src/app/globals.css`, `frontend/src/lib/habit-colors.ts`, `frontend/src/app/layout.tsx`
  - **Yêu cầu liên quan:** `NFR-02`, Nguyên tắc I, IV (`P0`)
  - **Phụ thuộc:** `T003`
  - **Tệp dự kiến:** `frontend/src/app/globals.css`, `frontend/src/lib/habit-colors.ts`, `frontend/src/app/layout.tsx`
  - **Chi tiết triển khai:** Định nghĩa biến CSS `:root` và `.dark` (`#000000` rail, `#FFFFFF`/`#F0F0F0`/`#E8E8E8` light, `#141414`/`#242424` dark, `#5B6AC0` brand, `#1E1E1E` primary dark), nạp font `Inter`/`Rubik`, script chống FOUC cho Dark Mode trước hydration, và bảng 24+ màu thói quen có tự động đảo cực chữ Light/Dark đạt tương phản `>= 4.5:1`.
  - **Tiêu chí nghiệm thu:** Chuyển Light/Dark đổi toàn bộ token tức thì không chớp trắng; mọi cặp swatch trong `habit-colors.ts` đạt tương phản WCAG AA.
  - **Yêu cầu kiểm thử:** Unit test kiểm chứng tỷ lệ tương phản WCAG cho toàn bộ bảng màu tại `frontend/tests/unit/habit-colors.test.ts`.

- [X] T019 [P] Xây dựng nhóm thành phần cơ sở Buttons, Badges, Inputs, Steppers & Form Controls tại `frontend/src/components/ui/button.tsx`, `frontend/src/components/ui/input.tsx`, `frontend/src/components/ui/stepper.tsx`, `frontend/src/components/ui/segmented-control.tsx`
  - **Yêu cầu liên quan:** `NFR-02`, Nguyên tắc IV (`P0`)
  - **Phụ thuộc:** `T018`
  - **Tệp dự kiến:** `frontend/src/components/ui/button.tsx`, `frontend/src/components/ui/input.tsx`, `frontend/src/components/ui/stepper.tsx`, `frontend/src/components/ui/segmented-control.tsx`, `frontend/src/components/ui/switch.tsx`, `frontend/src/components/ui/badge.tsx`
  - **Chi tiết triển khai:** Tùy biến shadcn/ui đúng thông số bo góc `8px`/`12px`, biến thể `brand` (`#5B6AC0`), `primary-dark` (`#1E1E1E`), `secondary`, `icon-square`, FAB `+` (`56×56px`), vùng chạm di động `>= 44×44px` và `aria-label` bắt buộc cho nút icon.
  - **Tiêu chí nghiệm thu:** Hỗ trợ đầy đủ trạng thái hover/focus-visible/disabled/loading và điều hướng bàn phím.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest tại `frontend/tests/unit/ui-primitives.test.tsx`.

- [X] T020 [P] Xây dựng nhóm Cards, Dialogs, Modals, Confirmation Dialogs & Drawers tại `frontend/src/components/ui/card.tsx`, `frontend/src/components/ui/dialog.tsx`, `frontend/src/components/ui/sheet.tsx`, `frontend/src/components/ui/confirm-dialog.tsx`
  - **Yêu cầu liên quan:** `NFR-01`, `NFR-02`, Nguyên tắc I, IV (`P0`)
  - **Phụ thuộc:** `T018`
  - **Tệp dự kiến:** `frontend/src/components/ui/card.tsx`, `frontend/src/components/ui/dialog.tsx`, `frontend/src/components/ui/sheet.tsx`, `frontend/src/components/ui/confirm-dialog.tsx`
  - **Chi tiết triển khai:** Thiết kế thẻ phẳng viền `1px` (`rounded-xl`), Modal căn giữa Desktop / thích ứng Mobile có focus trap & đóng bằng `Escape`, và `ConfirmDialog` chuẩn cho mọi hành động hủy diệt (xóa thói quen, đặt lại Quit Tracker, xóa tài khoản).
  - **Tiêu chí nghiệm thu:** Focus trap hoạt động chính xác; `ConfirmDialog` ngăn thao tác nhầm khi hủy.
  - **Yêu cầu kiểm thử:** Component test cho Dialog/ConfirmDialog keyboard accessibility tại `frontend/tests/unit/dialogs.test.tsx`.

- [X] T021 [P] Xây dựng bộ thành phần phản hồi 4 trạng thái (Loading Skeleton, Empty State, Error State, Toast) tại `frontend/src/components/feedback/`
  - **Yêu cầu liên quan:** Nguyên tắc IV (`P0`)
  - **Phụ thuộc:** `T019`
  - **Tệp dự kiến:** `frontend/src/components/feedback/LoadingSkeleton.tsx`, `frontend/src/components/feedback/EmptyState.tsx`, `frontend/src/components/feedback/ErrorState.tsx`, `frontend/src/components/feedback/Toaster.tsx`
  - **Chi tiết triển khai:** Tạo skeleton cho thẻ thói quen/tác vụ/biểu đồ, `EmptyState` nhận icon + tiêu đề + nút CTA, `ErrorState` kèm nút `Thử lại`, và Toast thông báo kết quả/hoàn tác.
  - **Tiêu chí nghiệm thu:** Mọi mô-đun có thể tái sử dụng đồng nhất 4 trạng thái không cần viết lại UI lặp.
  - **Yêu cầu kiểm thử:** Component test kiểm tra render & hành động nút `Thử lại` tại `frontend/tests/unit/feedback.test.tsx`.

- [X] T022 Xây dựng Khung Điều Hướng & Bố Cục Thích Ứng 3 Mốc Viewport (Mobile / Tablet / Desktop) tại `frontend/src/components/layout/`
  - **Yêu cầu liên quan:** `NFR-01`, `NFR-02`, `research/ui-analysis.md` (`P0`)
  - **Phụ thuộc:** `T019`, `T020`, `T021`
  - **Tệp dự kiến:** `frontend/src/components/layout/AppShell.tsx`, `frontend/src/components/layout/LeftBlackRail.tsx`, `frontend/src/components/layout/MobileBottomNav.tsx`, `frontend/src/components/layout/TopAppBar.tsx`, `frontend/src/components/layout/ThemeToggle.tsx`
  - **Chi tiết triển khai:**
    - `< 768px` (Mobile): `MobileBottomNav` 4 tab cố định đáy (`Dashboard`, `Journal`, `Calendar`, `Settings`), nút FAB nổi phía trên thanh đáy.
    - `768px–1023px` (Tablet): `LeftBlackRail` dọc (`76px`).
    - `>= 1024px` (Desktop): `LeftBlackRail` đen `80px` có Logo trên cùng, 4 tab chính và công tắc gạt nhanh Sáng/Tối ở đáy trái; vùng nội dung căn giữa `max-w-[960px]`.
  - **Tiêu chí nghiệm thu:** Không tràn ngang ở `390px`, `768px`, `1440px`; chuyển đổi tab giữ đúng active indicator và chỉ báo Timer đang chạy trên `TopAppBar`.
  - **Yêu cầu kiểm thử:** Component & responsive snapshot/layout test tại `frontend/tests/unit/app-shell.test.tsx`.

- [X] T023 [P] Xây dựng thành phần chọn ngày cuộn ngang (`DateStrip`) và Ngăn kéo Chế độ xem (`ViewsDrawer`) tại `frontend/src/components/layout/DateStrip.tsx`, `frontend/src/components/layout/ViewsDrawer.tsx`
  - **Yêu cầu liên quan:** `FR-02`, `NFR-01` (`P0`)
  - **Phụ thuộc:** `T020`, `T022`
  - **Tệp dự kiến:** `frontend/src/components/layout/DateStrip.tsx`, `frontend/src/components/layout/ViewsDrawer.tsx`
  - **Chi tiết triển khai:** `DateStrip` hiển thị 7 ngày trên Mobile và ~20 ngày trên Desktop kèm nút quay nhanh `Hôm nay` và nhãn năm mới (`1/1 '27`); `ViewsDrawer` trượt từ trái chứa chế độ xem (`Hôm nay`, `Tất cả công việc`, `Tất cả thói quen`, danh sách tùy chỉnh), ô tìm kiếm nhanh (debounce `250ms`).
  - **Tiêu chí nghiệm thu:** Chuyển ngày cập nhật state ngay; tìm kiếm debounce không gọi thừa request.
  - **Yêu cầu kiểm thử:** Unit test cho `DateStrip` (đổi tuần theo `week_starts_on`) và `ViewsDrawer` tại `frontend/tests/unit/navigation-controls.test.tsx`.

- [X] T024 Tích hợp `AppShell` và `ThemeProvider` vào `(app)/layout.tsx` tại `frontend/src/app/(app)/layout.tsx`, `frontend/src/components/providers/ThemeProvider.tsx`
  - **Yêu cầu liên quan:** `FR-12.2`, `NFR-01` (`P0`)
  - **Phụ thuộc:** `T015`, `T022`, `T023`
  - **Tệp dự kiến:** `frontend/src/components/providers/ThemeProvider.tsx`, `frontend/src/app/(app)/layout.tsx`
  - **Chi tiết triển khai:** Đồng bộ `user_preferences.theme` từ `/auth/me` vào `ThemeProvider`, cho phép gạt nhanh Sáng/Tối gọi `PATCH /api/v1/settings/preferences` theo Optimistic UI.
  - **Tiêu chí nghiệm thu:** Chuyển chế độ Sáng/Tối phản hồi tức thì và giữ nguyên sau khi tải lại trang.
  - **Yêu cầu kiểm thử:** Component test đồng bộ theme trong `frontend/tests/unit/theme-provider.test.tsx`.

**Checkpoint Phase 3**: Design System & Responsive App Shell hoàn chỉnh, sẵn sàng lắp ghép mọi mô-đun nghiệp vụ.

---

## Phase 4: Bảng Điều Khiển — Dashboard (`[US2]` — Priority: P0) 🎯 MVP Core

**Goal**: Xây dựng màn hình trung tâm `Hôm nay` hợp nhất thói quen trong ngày, công việc trong ngày, tỷ lệ hoàn thành, chuỗi hiện tại, tiến độ theo tuần và thao tác nhanh (`FR-02`).
**Independent Test**: Có thể kiểm thử độc lập với dữ liệu rỗng (Empty state) và dữ liệu mẫu qua `GET /api/v1/dashboard?date=...`; sau khi Phase 5–7 hoàn tất sẽ vận hành end-to-end với dữ liệu thật.

- [X] T025 [US2] Xây dựng API tổng hợp Bảng điều khiển `GET /api/v1/dashboard` tại `backend/app/modules/dashboard/schemas.py`, `backend/app/modules/dashboard/service.py`, `backend/app/modules/dashboard/router.py`
  - **Yêu cầu liên quan:** `FR-02.1`–`FR-02.5`, `BR-02.1`–`BR-02.4` (`P0`)
  - **Phụ thuộc:** `T013` *(mở rộng tích hợp repository từ `T032`, `T038`, `T045`, `T063` khi sẵn sàng)*
  - **Tệp dự kiến:** `backend/app/modules/dashboard/schemas.py`, `backend/app/modules/dashboard/service.py`, `backend/app/modules/dashboard/router.py`
  - **Chi tiết triển khai:** Trả về payload chuẩn khớp [openapi-v1.yaml](./contracts/openapi-v1.yaml): `date`, `daily_habits`, `other_habits`, `tasks` (đến hạn + quá hạn), `daily_completion_rate` (chỉ tính mục `>= 100%`, không phạt `skipped` theo `BR-02.1`), `weekly_progress` (7 ngày căn theo `user_preferences.week_starts_on`), hỗ trợ lọc `list_id` và `search`.
  - **Tiêu chí nghiệm thu:** Tính đúng tỷ lệ ngày `0%` khi rỗng (không `NaN`), tách đúng nhóm `daily_habits` / `other_habits`, phản hồi `< 200ms`.
  - **Yêu cầu kiểm thử:** Unit & API test công thức tỷ lệ ngày và tiến độ tuần tại `backend/tests/integration/test_dashboard_api.py`.

- [X] T026 [US2] Xây dựng bố cục trang Bảng điều khiển và các nhóm thu gọn tại `frontend/src/app/(app)/dashboard/page.tsx`, `frontend/src/features/dashboard/components/DashboardSection.tsx`, `frontend/src/features/dashboard/hooks/useDashboard.ts`
  - **Yêu cầu liên quan:** `FR-02.1`, `FR-02.2`, `NFR-01` (`P0`)
  - **Phụ thuộc:** `T023`, `T024`, `T025`
  - **Tệp dự kiến:** `frontend/src/app/(app)/dashboard/page.tsx`, `frontend/src/features/dashboard/api.ts`, `frontend/src/features/dashboard/hooks/useDashboard.ts`, `frontend/src/features/dashboard/components/DashboardSection.tsx`
  - **Chi tiết triển khai:** Kết nối `GET /api/v1/dashboard?date=...` bằng TanStack Query; hiển thị 3 nhóm thu gọn (`Danh sách việc cần làm`, `Thói quen hằng ngày`, `Thói quen khác`) với lưới 1 cột trên Mobile / 2 cột (có ghost placeholder khi lẻ) trên Desktop; xử lý đủ 4 trạng thái Loading/Empty/Error/Success và tự cập nhật khi đồng hồ hệ thống qua mốc `00:00`.
  - **Tiêu chí nghiệm thu:** Chuyển ngày trên `DateStrip` nạp đúng dữ liệu ngày đó; trạng thái rỗng hiển thị lời mời tạo Thói quen/Tác vụ đầu tiên.
  - **Yêu cầu kiểm thử:** Component test cho 4 trạng thái và thu gọn nhóm tại `frontend/tests/unit/dashboard-page.test.tsx`.

- [X] T027 [P] [US2] Xây dựng khối Tóm tắt mức độ hoàn thành trong ngày & Tiến độ hàng tuần tại `frontend/src/features/dashboard/components/DailyCompletionSummary.tsx`, `frontend/src/features/dashboard/components/WeeklyProgressBar.tsx`
  - **Yêu cầu liên quan:** `FR-02.3`, `FR-02.4`, `FR-02.5` (`P0`)
  - **Phụ thuộc:** `T026`
  - **Tệp dự kiến:** `frontend/src/features/dashboard/components/DailyCompletionSummary.tsx`, `frontend/src/features/dashboard/components/WeeklyProgressBar.tsx`
  - **Chi tiết triển khai:** Hiển thị phần trăm & tỷ số hoàn thành ngày (`completed / total`), chuỗi nổi bật hiện tại (`🔥`) và dải 7 ngày trong tuần biểu diễn mức độ hoàn thành từng ngày theo `week_starts_on`.
  - **Tiêu chí nghiệm thu:** Cập nhật tức thì theo cache Optimistic UI mỗi khi người dùng chấm thói quen hoặc tích tác vụ.
  - **Yêu cầu kiểm thử:** Component test kiểm chứng tính hiển thị chính xác ở mức `0%`, `50%`, `100%` tại `frontend/tests/unit/dashboard-summary.test.tsx`.

- [X] T028 [P] [US2] Xây dựng Thẻ Thói quen (`DashboardHabitCard`) và Thẻ Tác vụ (`DashboardTaskCard`) với thao tác nhanh 1 chạm tại `frontend/src/features/dashboard/components/DashboardHabitCard.tsx`, `frontend/src/features/dashboard/components/DashboardTaskCard.tsx`
  - **Yêu cầu liên quan:** `FR-02.1`, `FR-02.2`, `FR-02.4`, `FR-02.6` (`P0`)
  - **Phụ thuộc:** `T019`, `T026`
  - **Tệp dự kiến:** `frontend/src/features/dashboard/components/DashboardHabitCard.tsx`, `frontend/src/features/dashboard/components/DashboardTaskCard.tsx`
  - **Chi tiết triển khai:** Thẻ thói quen có lớp nền tiến độ màu thói quen mờ tỷ lệ `current/target` (tối đa 100%), pill tên thích ứng tương phản (gạch ngang khi hoàn thành), badge chuỗi `N 🔥`, nút `+` viền đứt chuyển thành `✓` đặc màu khi hoàn thành; Thẻ tác vụ có icon danh sách màu, hạn/giờ, cờ ưu tiên, nhãn quá hạn màu `#E8463A` và checkbox vuông `36×36px`.
  - **Tiêu chí nghiệm thu:** Chạm nút hành động phản hồi tức thì `< 100ms`; vô hiệu hóa nút `+` thói quen khi xem ngày tương lai kèm tooltip rõ ràng.
  - **Yêu cầu kiểm thử:** Component test tương tác Optimistic UI & rollback lỗi tại `frontend/tests/unit/dashboard-cards.test.tsx`.

- [X] T029 [US2] Xây dựng Menu Thao tác nhanh FAB (`+`) chọn Tạo Tác vụ / Tạo Thói quen và phím tắt điều hướng tại `frontend/src/features/dashboard/components/QuickActionsFab.tsx`
  - **Yêu cầu liên quan:** `FR-02.6`, Nguyên tắc I (`P0`)
  - **Phụ thuộc:** `T020`, `T026`
  - **Tệp dự kiến:** `frontend/src/features/dashboard/components/QuickActionsFab.tsx`
  - **Chi tiết triển khai:** Nút FAB đen `56×56px` góc dưới phải mở popover chọn `Công việc` (mở modal thêm tác vụ nhanh) hoặc `Thói quen` (điều hướng `/habits/new`); nút nhanh trên `TopAppBar` dẫn sang `/analytics/reports` và `/timer`.
  - **Tiêu chí nghiệm thu:** Đóng popover bằng `Escape` hoặc bấm ra ngoài; không che khuất thẻ cuối danh sách trên Mobile.
  - **Yêu cầu kiểm thử:** Component test mở/đóng popover và điều hướng tại `frontend/tests/unit/quick-actions-fab.test.tsx`.

- [X] T030 [US2] Tích hợp dữ liệu thực tế giữa Dashboard với các mô-đun Habits, Tracking, Tasks và Quit Tracker tại `backend/app/modules/dashboard/service.py`, `frontend/src/features/dashboard/hooks/useDashboardMutations.ts`
  - **Yêu cầu liên quan:** `FR-02`, `BR-02.4` (`P0`)
  - **Phụ thuộc:** `T025`, `T028`, `T039`, `T045`
  - **Tệp dự kiến:** `backend/app/modules/dashboard/service.py`, `frontend/src/features/dashboard/hooks/useDashboardMutations.ts`
  - **Chi tiết triển khai:** Kết nối truy vấn thật không gây `N+1` từ `habits`, `habit_entries`, `tasks` (và `quit_trackers` ở P1); cấu hình hủy/cập nhật chéo query cache (`dashboard`, `habits`, `calendar`, `analytics`) sau mọi mutation nhanh trên Dashboard.
  - **Tiêu chí nghiệm thu:** Mọi thao tác trên Dashboard đồng bộ 100% sang trang Chi tiết thói quen, Lịch và Thống kê mà không cần tải lại trang.
  - **Yêu cầu kiểm thử:** Integration test tổng hợp `GET /api/v1/dashboard` với dữ liệu thật tại `backend/tests/integration/test_dashboard_integration.py`.

**Checkpoint Phase 4**: Bảng điều khiển hoàn chỉnh bố cục, tổng hợp chỉ số và thao tác nhanh 1 chạm.

---

## Phase 5: Quản Lý Thói Quen — Habit Management (`[US2]` — Priority: P0 lõi / P1 lưu trữ & lời nhắc) 🎯 MVP Core

**Goal**: Cho phép tạo, sửa, xóa, lưu trữ/khôi phục thói quen, quản lý danh mục, cấu hình biểu tượng/màu sắc, tần suất (hằng ngày, thứ cụ thể, `N` ngày/tuần, mỗi `N` ngày), mục tiêu ngày/tuần, ngày bắt đầu và lời nhắc (`FR-03`).
**Independent Test**: Tạo 3 thói quen với 3 kiểu tần suất khác nhau, sửa mục tiêu, lưu trữ và khôi phục, thêm/xóa lời nhắc và xác minh dữ liệu lưu đúng & cô lập theo người dùng.

- [X] T031 [US2] Tạo mô hình ORM và Alembic migration cho `habit_categories`, `habits`, `habit_reminders` tại `backend/app/modules/habits/models.py`, `backend/alembic/versions/0002_habits_core.py`
  - **Yêu cầu liên quan:** `FR-03.1`–`FR-03.7` (`P0`/`P1`)
  - **Phụ thuộc:** `T011`
  - **Tệp dự kiến:** `backend/app/modules/habits/models.py`, `backend/alembic/versions/0002_habits_core.py`
  - **Chi tiết triển khai:** Định nghĩa bảng theo [data-model.md](./data-model.md) với đầy đủ ràng buộc trích dẫn chính xác: `habit_categories.name` (unique per user), `habits.tracking_type`, `habits.goal_direction`, `habits.target_value`, `habits.increment_step`, `habits.goal_period`, `habits.frequency_type`, `habits.schedule_weekdays`, `habits.schedule_days_per_week`, `habits.custom_interval_days`, `habits.start_date`, `habits.archived_at`, `habit_reminders.reminder_time`, `habit_reminders.weekdays`, `habit_reminders.enabled`; bổ sung seed danh mục mặc định vào `AuthService.register`.
  - **Tiêu chí nghiệm thu:** Migration chạy sạch upgrade/downgrade; DB từ chối `target_value <= 0` và `custom_interval_days` ngoài `[2, 365]`.
  - **Yêu cầu kiểm thử:** Integration test kiểm chứng các `CHECK` & `UNIQUE` constraints tại `backend/tests/integration/test_habit_models.py`.

- [X] T032 [P] [US2] Cài đặt bộ lập lịch thói quen thuần (`habit_scheduler.py`) tại `backend/app/modules/habits/domain/habit_scheduler.py`
  - **Yêu cầu liên quan:** `FR-03.4`, `FR-03.6`, `FR-05` (`P0`)
  - **Phụ thuộc:** `T002`
  - **Tệp dự kiến:** `backend/app/modules/habits/domain/habit_scheduler.py`
  - **Chi tiết triển khai:** Cài đặt hàm thuần `is_scheduled_on(habit, target_date)` cho cả 4 loại tần suất (`every_day`, `specific_weekdays`, `days_per_week`, `custom_interval` mỗi `N` ngày từ `start_date`) và `get_period_bounds(period, target_date, week_starts_on)` cho ngày/tuần/tháng/năm (xử lý năm nhuận và tháng 28–31 ngày).
  - **Tiêu chí nghiệm thu:** Hàm thuần 100% không import DB/FastAPI; bao phủ mọi tổ hợp tần suất và mốc `week_starts_on`.
  - **Yêu cầu kiểm thử:** Unit test toàn diện đạt 100% branch coverage tại `backend/tests/unit/test_habit_scheduler.py`.

- [X] T033 [US2] Cài đặt HabitRepository, HabitService (ACID transactions) và API `/api/v1/habit-categories`, `/api/v1/habits/*`, `/reminders` tại `backend/app/modules/habits/repository.py`, `backend/app/modules/habits/service.py`, `backend/app/modules/habits/schemas.py`, `backend/app/modules/habits/router.py`
  - **Yêu cầu liên quan:** `FR-03.1`–`FR-03.7`, `BR-03.1`–`BR-03.4` (`P0`/`P1`)
  - **Phụ thuộc:** `T013`, `T031`, `T032`
  - **Tệp dự kiến:** `backend/app/modules/habits/repository.py`, `backend/app/modules/habits/service.py`, `backend/app/modules/habits/schemas.py`, `backend/app/modules/habits/router.py`
  - **Chi tiết triển khai:** Triển khai toàn bộ endpoint CRUD danh mục, CRUD thói quen, `/archive`, `/unarchive`, và CRUD `/reminders` theo [openapi-v1.yaml](./contracts/openapi-v1.yaml); luôn lọc `user_id` trong repository chống IDOR; khi đổi `target_value` tạo mốc mục tiêu mới trong `goals` (kết nối `T055`); khi xóa vĩnh viễn đảm bảo bảo toàn `journal_entry_habits` và `timer_sessions` bằng snapshot (`BR-03.2`).
  - **Tiêu chí nghiệm thu:** Toàn bộ validation trả `422` chi tiết theo trường; trùng tên danh mục/lời nhắc trả `409`; user khác truy cập trả `404`.
  - **Yêu cầu kiểm thử:** API contract & IDOR test tại `backend/tests/integration/test_habits_api.py`.

- [X] T034 [US2] Xây dựng luồng Tạo & Chỉnh sửa Thói quen Frontend (Thư viện gợi ý + Biểu mẫu cấu hình + Modal Lời nhắc) tại `frontend/src/features/habits/`, `frontend/src/app/(app)/habits/new/page.tsx`
  - **Yêu cầu liên quan:** `FR-03.1`–`FR-03.7`, `research/user-flows.md` Hành trình 2 (`P0`/`P1`)
  - **Phụ thuộc:** `T020`, `T024`, `T033`
  - **Tệp dự kiến:** `frontend/src/features/habits/api.ts`, `frontend/src/features/habits/schemas.ts`, `frontend/src/features/habits/constants/presets.ts`, `frontend/src/features/habits/components/HabitCatalogStep.tsx`, `frontend/src/features/habits/components/HabitConfigForm.tsx`, `frontend/src/features/habits/components/HabitRemindersModal.tsx`, `frontend/src/app/(app)/habits/new/page.tsx`
  - **Chi tiết triển khai:** Bước 1 chọn gợi ý theo danh mục hoặc `Thói quen tùy chỉnh`; Bước 2 biểu mẫu header nhuộm màu động theo màu thói quen chọn (Tên, Danh mục, Biểu tượng, Màu, Nhị phân/Số liệu, Tích cực/Giảm bớt, Mục tiêu + Đơn vị + Kỳ, Tần suất gồm mỗi `N` ngày, Ngày bắt đầu, Bước tăng); Bước 3 Modal thêm Lời nhắc & Mô tả; tái sử dụng biểu mẫu cho chế độ Chỉnh sửa.
  - **Tiêu chí nghiệm thu:** Đổi màu đổi header ngay; Zod chặn tên rỗng, mục tiêu `<= 0` và `specific_weekdays` rỗng; lưu xong chuyển về `/dashboard` thấy ngay thói quen mới.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest cho cả 3 bước tạo & sửa thói quen tại `frontend/tests/unit/habit-form.test.tsx`.

- [X] T035 [P] [US2] Xây dựng trang Danh sách Thói quen (Hoạt động / Đã lưu trữ) & Quản lý Danh mục tại `frontend/src/app/(app)/habits/page.tsx`, `frontend/src/features/habits/components/CategoryManagerDialog.tsx`
  - **Yêu cầu liên quan:** `FR-03.1`, `FR-03.2`, `BR-03.1` (`P0`/`P1`)
  - **Phụ thuộc:** `T033`, `T034`
  - **Tệp dự kiến:** `frontend/src/app/(app)/habits/page.tsx`, `frontend/src/features/habits/components/CategoryManagerDialog.tsx`
  - **Chi tiết triển khai:** Hiển thị tab `Đang theo dõi` và `Đã lưu trữ` (có nút `Khôi phục`), bộ lọc theo danh mục, hộp thoại tạo/sửa/xóa danh mục tùy chỉnh và hộp thoại `ConfirmDialog` khi xóa vĩnh viễn thói quen.
  - **Tiêu chí nghiệm thu:** Lưu trữ ẩn khỏi Dashboard ngay; khôi phục đưa thói quen trở lại Dashboard; trạng thái trống hiển thị rõ ràng.
  - **Yêu cầu kiểm thử:** Component test lọc danh mục & luồng lưu trữ/khôi phục tại `frontend/tests/unit/habits-list.test.tsx`.

- [X] T036 [US2] Xây dựng trang Chi tiết Thói quen khung 3 Sub-tabs (`Theo dõi | Thống kê | Lịch sử hoạt động`) tại `frontend/src/app/(app)/habits/[id]/page.tsx`
  - **Yêu cầu liên quan:** `FR-03`, `FR-04`, `FR-06` (`P0`)
  - **Phụ thuộc:** `T034`, `T035`
  - **Tệp dự kiến:** `frontend/src/app/(app)/habits/[id]/page.tsx`, `frontend/src/features/habits/components/HabitDetailHeader.tsx`
  - **Chi tiết triển khai:** Header nhuộm màu thói quen với nút quay lại `<`, tên thói quen, menu `•••` (`Sửa`, `Lưu trữ`, `Xóa`) và 3 sub-tab gạch chân (`Theo dõi`, `Thống kê`, `Lịch sử hoạt động`) đồng bộ query param `?view=track|stats|activity`.
  - **Tiêu chí nghiệm thu:** Chuyển đổi sub-tab mượt mà không mất context; tải lại trang giữ đúng tab đang mở; xử lý `404` thân thiện.
  - **Yêu cầu kiểm thử:** Component test cho chuyển tab và menu thao tác tại `frontend/tests/unit/habit-detail-shell.test.tsx`.

**Checkpoint Phase 5**: Toàn bộ vòng đời Quản lý Thói quen, Danh mục, Lịch trình và Lời nhắc đã hoàn tất và kiểm chứng độc lập.

---

## Phase 6: Theo Dõi Thói Quen, Chuỗi & Thống Kê — Habit Tracking & Analytics (`[US2]`, `[US3]` — Priority: P0 lõi / P1 đầy đủ) 🎯 MVP Core

**Goal**: Cho phép chấm hoàn thành nhị phân (chặn trùng ở DB), ghi nhiều mục tiến độ số liệu, bỏ qua (`Skip`), chỉnh sửa/xóa lịch sử hoạt động, tính toán chuỗi liên tục chuẩn xác và hiển thị thống kê/biểu đồ/báo cáo (`FR-04`, `FR-06`).
**Independent Test**: Ghi nhận hoạt động nhị phân & số liệu (nhiều lượt/ngày), thử ghi trùng nhị phân xác nhận bị chặn `409`, sửa/xóa bản ghi quá khứ và kiểm tra chuỗi, tỷ lệ hoàn thành, biểu đồ tuần/tháng cập nhật khớp công thức 100%.

- [X] T037 [US2] Tạo mô hình ORM và Alembic migration cho `habit_entries` (kèm Partial Unique Indexes chống trùng lặp) tại `backend/app/modules/habits/entry_models.py`, `backend/alembic/versions/0003_habit_entries.py`
  - **Yêu cầu liên quan:** `FR-04.1`–`FR-04.6`, `BR-04.6` (`P0`)
  - **Phụ thuộc:** `T031`
  - **Tệp dự kiến:** `backend/app/modules/habits/entry_models.py`, `backend/alembic/versions/0003_habit_entries.py`
  - **Chi tiết triển khai:** Tạo bảng `habit_entries` theo [data-model.md](./data-model.md) cho toàn bộ trường có ràng buộc: `habit_entries.amount`, `habit_entries.status`, `habit_entries.source`, `habit_entries.is_binary_habit`, `habit_entries.entry_date`, `habit_entries.idempotency_key`; tạo 2 Partial Unique Index `uq_habit_entries_binary_day` và `uq_habit_entries_idempotency` cùng composite index `(user_id, entry_date DESC)` và `(habit_id, entry_date DESC)`.
  - **Tiêu chí nghiệm thu:** Chèn 2 bản ghi `logged` cùng `(habit_id, entry_date)` cho thói quen nhị phân bị PostgreSQL từ chối bằng `UniqueViolation`; chèn trùng `idempotency_key` bị chặn tuyệt đối.
  - **Yêu cầu kiểm thử:** Integration test kiểm chứng 2 Partial Unique Index dưới truy cập đồng thời tại `backend/tests/integration/test_habit_entry_constraints.py`.

- [X] T038 [P] [US3] Cài đặt Thuật toán tính chuỗi & thống kê thuần (`streak_engine.py`) tại `backend/app/modules/analytics/domain/streak_engine.py`
  - **Yêu cầu liên quan:** `FR-06.1`–`FR-06.5`, `BR-06.1`–`BR-06.4`, `SC-003` (`P0`/`P1`)
  - **Phụ thuộc:** `T032`
  - **Tệp dự kiến:** `backend/app/modules/analytics/domain/streak_engine.py`, `backend/app/modules/analytics/domain/reports.py`
  - **Chi tiết triển khai:** Hiện thực thuật toán `O(D)` theo mục 9 của [plan.md](./plan.md): đánh giá ngày (`positive`/`reduce`/`skipped`/`rest_day`), tính chuỗi theo ngày (hằng ngày, thứ cụ thể, mỗi `N` ngày) và theo kỳ (`N tuần` cho tuần/`N ngày mỗi tuần`, `N tháng` cho tháng), cơ chế ân hạn ngày/kỳ đang mở & vừa đổi múi giờ (`BR-06.4`), xử lý `archived`/`unarchived` đặt `current_streak = 0` nhưng giữ `longest_streak` (`BR-03.1`), tỷ lệ hoàn thành không chia cho `0`, chuỗi lịch sử và dữ liệu biểu đồ/bản đồ nhiệt.
  - **Tiêu chí nghiệm thu:** 100% pure functions; kết quả chính xác tuyệt đối với mọi trường hợp biên (chấm bù nối 2 chuỗi, `Skip`, đổi múi giờ, năm nhuận).
  - **Yêu cầu kiểm thử:** Bộ Pytest unit test đầy đủ mọi kịch bản biên (tối thiểu 25 test cases) tại `backend/tests/unit/test_streak_engine.py`.

- [X] T039 [US2] Cài đặt dịch vụ & API ghi nhận hoạt động `/api/v1/habits/{habit_id}/entries` tại `backend/app/modules/habits/entry_service.py`, `backend/app/modules/habits/entry_router.py`
  - **Yêu cầu liên quan:** `FR-04.1`–`FR-04.6`, `BR-04.1`–`BR-04.6` (`P0`)
  - **Phụ thuộc:** `T033`, `T037`, `T038`
  - **Tệp dự kiến:** `backend/app/modules/habits/entry_repository.py`, `backend/app/modules/habits/entry_service.py`, `backend/app/modules/habits/entry_router.py`
  - **Chi tiết triển khai:** Triển khai `GET`, `POST` (hỗ trợ header `Idempotency-Key`, chặn `entry_date > today` và `entry_date < start_date` trả `422`, bắt `uq_habit_entries_binary_day` trả `409 HABIT_ALREADY_COMPLETED_TODAY`), `PATCH`, `DELETE`; trả kèm tiến độ ngày và chuỗi mới sau mỗi thao tác.
  - **Tiêu chí nghiệm thu:** Ghi nhiều lượt cho thói quen số liệu hoạt động chuẩn; gửi trùng `Idempotency-Key` trả kết quả cũ không tạo bản ghi thứ 2; sửa/xóa bản ghi quá khứ trả chuỗi mới chính xác.
  - **Yêu cầu kiểm thử:** API & concurrency test tại `backend/tests/integration/test_habit_entries_api.py`.

- [X] T040 [US3] Cài đặt API Phân tích & Báo cáo (`/api/v1/analytics/habits/{id}`, `/api/v1/analytics/reports`) tại `backend/app/modules/analytics/service.py`, `backend/app/modules/analytics/router.py`
  - **Yêu cầu liên quan:** `FR-06.1`–`FR-06.5` (`P0`/`P1`)
  - **Phụ thuộc:** `T038`, `T039`
  - **Tệp dự kiến:** `backend/app/modules/analytics/schemas.py`, `backend/app/modules/analytics/service.py`, `backend/app/modules/analytics/router.py`
  - **Chi tiết triển khai:** Cung cấp thống kê theo 5 mức (`day`, `week`, `month`, `year`, `all`): chuỗi hiện tại, chuỗi dài nhất, danh sách chuỗi, tỷ lệ hoàn thành, tổng/trung bình, 4 cấp kỷ lục (ngày/tuần/tháng/năm), thời điểm tích cực nhất, dữ liệu biểu đồ cột và báo cáo bản đồ nhiệt tổng hợp (`week`, `month`, `year`); hỗ trợ cache tùy chọn qua `CacheStore` và xóa cache khi `habit_entries` thay đổi.
  - **Tiêu chí nghiệm thu:** Phản hồi `< 200ms` p95 cho dữ liệu 1 năm; tỷ lệ hoàn thành nhất quán tuyệt đối với Dashboard.
  - **Yêu cầu kiểm thử:** Integration test cho 5 mức thời gian và bản đồ nhiệt tại `backend/tests/integration/test_analytics_api.py`.

- [X] T041 [US2] Xây dựng Tab `Theo dõi` & Tab `Lịch sử hoạt động` trong Chi tiết Thói quen tại `frontend/src/features/habits/components/HabitTrackTab.tsx`, `frontend/src/features/habits/components/HabitActivityTab.tsx`
  - **Yêu cầu liên quan:** `FR-04.1`–`FR-04.6`, `research/user-flows.md` Hành trình 3 (`P0`)
  - **Phụ thuộc:** `T036`, `T039`
  - **Tệp dự kiến:** `frontend/src/features/habits/components/HabitTrackTab.tsx`, `frontend/src/features/habits/components/SegmentedProgressBox.tsx`, `frontend/src/features/habits/components/HabitMonthGrid.tsx`, `frontend/src/features/habits/components/ManualEntryDialog.tsx`, `frontend/src/features/habits/components/HabitActivityTab.tsx`
  - **Chi tiết triển khai:** Lịch tháng 7 cột tô màu tiến độ (chạm đổi ngày đang chấm), hộp vuông bo góc phân đoạn tiến độ kèm nút tròn `-`/`+`, 4 nút đen (`# Nhập`, `⏱ Bộ hẹn giờ`, `⏭ Bỏ qua`, `📝 Ghi chú`), và danh sách `Lịch sử hoạt động` phân trang cursor cho phép sửa/xóa từng bản ghi.
  - **Tiêu chí nghiệm thu:** Nhập số tay, tăng/giảm, bỏ qua và sửa/xóa log cập nhật tức thì lịch tháng và badge chuỗi; chặn tương tác ở ngày `< startDate` hoặc `> today`.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest tại `frontend/tests/unit/habit-tracking.test.tsx`.

- [X] T042 [US3] Xây dựng Tab `Thống kê` và Trang `Báo cáo Thói quen` (Biểu đồ & Bản đồ nhiệt) tại `frontend/src/features/analytics/components/HabitStatsTab.tsx`, `frontend/src/app/(app)/analytics/reports/page.tsx`
  - **Yêu cầu liên quan:** `FR-06.1`–`FR-06.5`, `research/user-flows.md` Hành trình 6 (`P0`/`P1`)
  - **Phụ thuộc:** `T036`, `T040`
  - **Tệp dự kiến:** `frontend/src/features/analytics/api.ts`, `frontend/src/features/analytics/components/HabitStatsTab.tsx`, `frontend/src/features/analytics/components/StreakHistoryDialog.tsx`, `frontend/src/features/analytics/components/HabitHeatmapGrid.tsx`, `frontend/src/app/(app)/analytics/reports/page.tsx`
  - **Chi tiết triển khai:** Bộ lọc `Tất cả / Năm / Tháng / Tuần / Ngày`, biểu đồ cột màu thói quen (code-split lazy loaded), thẻ Tổng & Trung bình, khối Kỷ lục thói quen + Modal `Xem tất cả Chuỗi liên tiếp`, và trang Báo cáo tổng hợp (`Tuần / Tháng / Năm`) có lọc danh mục (nút `Lưu ảnh` sẵn khung mở rộng P2).
  - **Tiêu chí nghiệm thu:** Chuyển kỳ cập nhật biểu đồ & chỉ số mượt mà; trạng thái trống hiển thị `0 ngày (chưa có chuỗi)` và `0%`.
  - **Yêu cầu kiểm thử:** Component test cho biểu đồ & báo cáo tại `frontend/tests/unit/analytics-views.test.tsx`.

- [ ] T043 [US2] Kiểm thử E2E luồng cốt lõi MVP (`Dashboard + Habit Management + Habit Tracking + Streaks`) tại `frontend/tests/e2e/habits-mvp.spec.ts`
  - **Yêu cầu liên quan:** `FR-02`, `FR-03`, `FR-04`, `FR-06`, `SC-002`, `SC-003` (`P0`)
  - **Phụ thuộc:** `T030`, `T041`, `T042`
  - **Tệp dự kiến:** `frontend/tests/e2e/habits-mvp.spec.ts`
  - **Chi tiết triển khai:** Kiểm chứng tạo thói quen nhị phân & số liệu, chấm hoàn thành trên Dashboard, kiểm tra chống trùng nhị phân, chấm nhiều lượt số liệu, sửa log quá khứ và kiểm tra chuỗi/thống kê cập nhật đúng.
  - **Tiêu chí nghiệm thu:** Pass 100% trên cả Mobile (`390×844`) và Desktop (`1440×900`).
  - **Yêu cầu kiểm thử:** `npx playwright test tests/e2e/habits-mvp.spec.ts`.

**Checkpoint Phase 6**: Toàn bộ lõi Theo dõi Thói quen, Chuỗi và Phân tích hoạt động chính xác và có kiểm thử toàn trình.

---

## Phase 7: Quản Lý Tác Vụ — Task Management (`[US4]` — Priority: P0 cơ bản / P1 lặp lại & danh sách tùy chỉnh) 🎯 MVP Core

**Goal**: Cho phép tạo/sửa/xóa/hoàn thành tác vụ, phân loại, mức ưu tiên, ngày đến hạn, danh sách tùy chỉnh và tác vụ lặp lại theo lịch gốc cố định (`FR-07`).
**Independent Test**: Tạo danh sách tùy chỉnh, tạo tác vụ 1 lần ưu tiên Cao và tác vụ lặp hằng tuần, hoàn thành tác vụ lặp xác nhận tự sinh bản tuần sau, thử sửa `this_only` vs `this_and_future` và xóa danh sách tùy chỉnh kiểm tra tác vụ chuyển về `Mặc định`.

- [X] T044 [US4] Tạo mô hình ORM và Alembic migration cho `task_lists`, `task_recurrences`, `tasks` tại `backend/app/modules/tasks/models.py`, `backend/alembic/versions/0004_tasks_and_recurrences.py`
  - **Yêu cầu liên quan:** `FR-07.1`–`FR-07.5`, `BR-07.1`–`BR-07.3` (`P0`/`P1`)
  - **Phụ thuộc:** `T011`
  - **Tệp dự kiến:** `backend/app/modules/tasks/models.py`, `backend/alembic/versions/0004_tasks_and_recurrences.py`
  - **Chi tiết triển khai:** Tạo bảng theo [data-model.md](./data-model.md) với đầy đủ ràng buộc trích dẫn chính xác: `task_lists.name`, `task_lists.is_default` (`uq_task_lists_default`), `task_recurrences.recurrence_type`, `task_recurrences.interval_value`, `task_recurrences.weekdays`, `task_recurrences.day_of_month`, `task_recurrences.end_type`, `task_recurrences.anchor_date`, `tasks.task_list_id` (`ON DELETE RESTRICT`), `tasks.recurrence_id`, `tasks.priority`, `tasks.status`, `tasks.due_date`, `tasks.due_time`, `tasks.end_time` (`end_time > due_time`), `tasks.occurrence_date` (`uq_tasks_recurrence_occurrence`); bổ sung tạo danh sách `Mặc định` trong `AuthService.register`.
  - **Tiêu chí nghiệm thu:** Migration chạy sạch; DB đảm bảo mỗi user chỉ có 1 danh sách `Mặc định` và không tạo 2 bản thể lặp trùng ngày.
  - **Yêu cầu kiểm thử:** Integration test kiểm chứng constraints tại `backend/tests/integration/test_task_models.py`.

- [X] T045 [P] [US4] Cài đặt Thuật toán lặp lại tác vụ thuần (`recurrence_engine.py`) tại `backend/app/modules/tasks/domain/recurrence_engine.py`
  - **Yêu cầu liên quan:** `FR-07.5`, `BR-07.2`, `BR-08.4` (`P1`)
  - **Phụ thuộc:** `T002`
  - **Tệp dự kiến:** `backend/app/modules/tasks/domain/recurrence_engine.py`
  - **Chi tiết triển khai:** Hiện thực `compute_next_occurrence(rule, after_date)` bám lịch gốc cố định (tự nhảy qua các mốc trễ hạn, kẹp ngày `29/30/31` theo cuối tháng, xử lý `29/02` năm nhuận, kiểm tra `on_date`/`after_count`) và `project_occurrences(rule, existing_dates, window_start, window_end)` cho dự phóng ảo trên Lịch.
  - **Tiêu chí nghiệm thu:** Hàm thuần 100%; xử lý chính xác mọi loại lặp (`daily`, `weekly`, `monthly`, `yearly`, `custom_interval`, `custom_weekdays`).
  - **Yêu cầu kiểm thử:** Bộ unit test đầy đủ (tối thiểu 20 test cases gồm trễ hạn và ngày 29/30/31) tại `backend/tests/unit/test_recurrence_engine.py`.

- [X] T046 [US4] Cài đặt TaskRepository, TaskService (ACID transactions) và API `/api/v1/task-lists/*`, `/api/v1/tasks/*` tại `backend/app/modules/tasks/repository.py`, `backend/app/modules/tasks/service.py`, `backend/app/modules/tasks/schemas.py`, `backend/app/modules/tasks/router.py`
  - **Yêu cầu liên quan:** `FR-07.1`–`FR-07.5`, `BR-07.1`–`BR-07.4` (`P0`/`P1`)
  - **Phụ thuộc:** `T013`, `T044`, `T045`
  - **Tệp dự kiến:** `backend/app/modules/tasks/repository.py`, `backend/app/modules/tasks/service.py`, `backend/app/modules/tasks/schemas.py`, `backend/app/modules/tasks/router.py`
  - **Chi tiết triển khai:** Triển khai đầy đủ endpoints trong [openapi-v1.yaml](./contracts/openapi-v1.yaml); bọc trong ACID transaction khi: (a) hoàn thành tác vụ lặp (`POST /tasks/{id}/complete`) + sinh bản kế tiếp, (b) xóa danh sách tùy chỉnh + chuyển tác vụ về `Mặc định`, (c) sửa/xóa theo `scope=this_only|this_and_future`; cấm xóa danh sách `Mặc định` (`400`).
  - **Tiêu chí nghiệm thu:** Chặn tạo tác vụ lặp không có `due_date` (`422`), chặn xóa danh sách `Mặc định` (`400`), cô lập `user_id` 100%.
  - **Yêu cầu kiểm thử:** API & transaction rollback test tại `backend/tests/integration/test_tasks_api.py`.

- [X] T047 [US4] Xây dựng Modal Thêm Nhanh Tác Vụ (Multi-add) & Biểu mẫu Chỉnh sửa Tác vụ (gồm Lặp lại) tại `frontend/src/features/tasks/components/TaskQuickAddModal.tsx`, `frontend/src/features/tasks/components/TaskDetailModal.tsx`
  - **Yêu cầu liên quan:** `FR-07.1`–`FR-07.5`, `research/user-flows.md` Hành trình 5 (`P0`/`P1`)
  - **Phụ thuộc:** `T020`, `T029`, `T046`
  - **Tệp dự kiến:** `frontend/src/features/tasks/api.ts`, `frontend/src/features/tasks/schemas.ts`, `frontend/src/features/tasks/components/TaskQuickAddModal.tsx`, `frontend/src/features/tasks/components/TaskDetailModal.tsx`, `frontend/src/features/tasks/components/RecurrencePicker.tsx`
  - **Chi tiết triển khai:** Modal thêm nhanh giữ mở sau khi bấm `Enter`/`↑` để nhập liên tục nhiều việc; chọn nhanh Ngày/Giờ/Lặp lại, Danh sách, Mức ưu tiên, Màu; khi sửa/xóa tác vụ lặp hiện hộp thoại hỏi phạm vi `Chỉ tác vụ này` hay `Tác vụ này và các lần lặp tiếp theo`.
  - **Tiêu chí nghiệm thu:** Nhập nhanh 3 tác vụ liên tiếp không cần mở lại modal; validation chặn `end_time <= due_time` và lặp lại thiếu ngày hạn.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest tại `frontend/tests/unit/task-modals.test.tsx`.

- [X] T048 [P] [US4] Xây dựng Trang `Tất cả công việc` & Quản lý Danh sách Tác vụ Tùy chỉnh tại `frontend/src/app/(app)/tasks/page.tsx`, `frontend/src/features/tasks/components/TaskListManager.tsx`
  - **Yêu cầu liên quan:** `FR-07.2`, `FR-07.3`, `BR-07.4` (`P0`/`P1`)
  - **Phụ thuộc:** `T046`, `T047`
  - **Tệp dự kiến:** `frontend/src/app/(app)/tasks/page.tsx`, `frontend/src/features/tasks/components/TaskListManager.tsx`
  - **Chi tiết triển khai:** Hiển thị tác vụ nhóm theo Quá hạn / Hôm nay / Sắp tới / Không hạn / Đã xong; bộ lọc theo Danh sách tùy chỉnh, Mức ưu tiên, Trạng thái (`pending`, `completed`, `wont_do`); hỗ trợ phân trang cursor và CRUD danh sách tùy chỉnh.
  - **Tiêu chí nghiệm thu:** Xóa danh sách tùy chỉnh chuyển tác vụ về `Mặc định` và cập nhật số đếm ngay lập tức; nút xóa bị ẩn/vô hiệu với danh sách `Mặc định`.
  - **Yêu cầu kiểm thử:** Component test lọc, phân trang & quản lý danh sách tại `frontend/tests/unit/tasks-page.test.tsx`.

- [ ] T049 [US4] Kiểm thử E2E luồng Quản lý Tác vụ & Tích hợp Dashboard MVP tại `frontend/tests/e2e/tasks.spec.ts`
  - **Yêu cầu liên quan:** `FR-07`, `FR-02`, `SC-002` (`P0`/`P1`)
  - **Phụ thuộc:** `T030`, `T047`, `T048`
  - **Tệp dự kiến:** `frontend/tests/e2e/tasks.spec.ts`
  - **Chi tiết triển khai:** Kiểm chứng tạo danh sách tùy chỉnh, thêm nhanh nhiều tác vụ, hoàn thành tác vụ lặp hằng tuần xác nhận sinh bản kế tiếp, và xác nhận Dashboard cập nhật tỷ lệ ngày chính xác.
  - **Tiêu chí nghiệm thu:** Pass 100% trên Playwright Desktop & Mobile.
  - **Yêu cầu kiểm thử:** `npx playwright test tests/e2e/tasks.spec.ts`.

**Checkpoint Phase 7 (ĐẠT CỘT MỐC MVP `P0`):** Toàn bộ luồng P0 (`Auth + Design System + Dashboard + Habits + Tracking + Streaks cơ bản + Tasks cơ bản + Profile/Theme`) hoạt động hoàn chỉnh và có thể phát hành bản MVP!

---

## Phase 8: Lịch — Calendar (`[US5]` — Priority: P1)

**Goal**: Cung cấp màn hình Lịch hợp nhất 3 chế độ xem (`Ngày`, `Tuần`, `Tháng`), hiển thị thói quen và tác vụ (gồm dự phóng ảo tác vụ lặp), xử lý múi giờ, tràn cột, qua nửa đêm và trạng thái hoàn thành (`FR-08`).
**Independent Test**: Mở Lịch ở cả 3 chế độ Ngày/Tuần/Tháng, kiểm tra tác vụ cả ngày, tác vụ theo giờ, dự phóng tuần sau, chồng lấp >3 sự kiện, lọc mục đã hoàn thành và tạo tác vụ trực tiếp từ ô giờ.

- [X] T050 [US5] Cài đặt Calendar Aggregator thuần và API `GET /api/v1/calendar` tại `backend/app/modules/calendar/domain/calendar_aggregator.py`, `backend/app/modules/calendar/service.py`, `backend/app/modules/calendar/router.py`
  - **Yêu cầu liên quan:** `FR-08.1`–`FR-08.4`, `BR-08.1`–`BR-08.5` (`P1`)
  - **Phụ thuộc:** `T032`, `T039`, `T045`, `T046`
  - **Tệp dự kiến:** `backend/app/modules/calendar/schemas.py`, `backend/app/modules/calendar/domain/calendar_aggregator.py`, `backend/app/modules/calendar/service.py`, `backend/app/modules/calendar/router.py`
  - **Chi tiết triển khai:** Tính cửa sổ ngày theo `view=day|week|month`, `anchor_date` và `week_starts_on`; gộp tác vụ thật, dự phóng ảo từ `recurrence_engine.project_occurrences`, thói quen theo lịch kèm trạng thái hoàn thành và lời nhắc giờ; hỗ trợ bộ lọc `include_completed`.
  - **Tiêu chí nghiệm thu:** Không sinh bản ghi DB thừa cho dự phóng ảo; trả chính xác `all_day_items`, `timed_blocks` và `daily_summaries`.
  - **Yêu cầu kiểm thử:** Unit test aggregator + API test cho 3 chế độ xem tại `backend/tests/integration/test_calendar_api.py`.

- [X] T051 [P] [US5] Cài đặt thuật toán bố cục Lịch phía Frontend (chia cột trùng giờ `2/3 + "+N"` & tách sự kiện qua nửa đêm) tại `frontend/src/features/calendar/utils/calendar-layout.ts`
  - **Yêu cầu liên quan:** `BR-08.2`, `NFR-01` (`P1`)
  - **Phụ thuộc:** `T003`
  - **Tệp dự kiến:** `frontend/src/features/calendar/utils/calendar-layout.ts`
  - **Chi tiết triển khai:** Hiện thực thuật toán sweep-line phân cột cho các khối chồng lấp (tối đa 2 cột trên Mobile / 3 cột trên Desktop, phần dư tạo thẻ `+N khác`) và hàm cắt sự kiện vượt `24:00` thành 2 đoạn liên tiếp giữa 2 cột ngày.
  - **Tiêu chí nghiệm thu:** Không bao giờ có 2 khối giờ vẽ đè khuất nhau hoàn toàn; mọi khối giờ có chiều cao tối thiểu dễ bấm (`>= 24px`).
  - **Yêu cầu kiểm thử:** Unit test Vitest cho trường hợp 2, 4, 6 khối trùng giờ và khối qua nửa đêm tại `frontend/tests/unit/calendar-layout.test.ts`.

- [X] T052 [US5] Xây dựng giao diện Lịch chế độ `Ngày` & `Tuần` (All-Day strip + Lưới 24 giờ + Vạch giờ thực tế) tại `frontend/src/features/calendar/components/CalendarWeekView.tsx`, `frontend/src/features/calendar/components/CalendarDayView.tsx`
  - **Yêu cầu liên quan:** `FR-08.1`–`FR-08.4`, `BR-08.1`, `BR-08.5` (`P1`)
  - **Phụ thuộc:** `T047`, `T050`, `T051`
  - **Tệp dự kiến:** `frontend/src/features/calendar/api.ts`, `frontend/src/features/calendar/components/CalendarHeader.tsx`, `frontend/src/features/calendar/components/CalendarAllDayRow.tsx`, `frontend/src/features/calendar/components/CalendarWeekView.tsx`, `frontend/src/features/calendar/components/CalendarDayView.tsx`
  - **Chi tiết triển khai:** Hiển thị hàng `Cả ngày` trên đỉnh cột, lưới `00:00–23:00`, vạch đen + chấm tròn chỉ giờ hiện tại tự cập nhật, nút `+N khác` mở popover, công tắc `Ẩn/Hiện mục đã hoàn thành`, và bấm vào ô giờ trống mở `TaskQuickAddModal` điền sẵn ngày & giờ.
  - **Tiêu chí nghiệm thu:** Chạm vào khối tác vụ/thói quen mở chi tiết hoặc đánh dấu hoàn thành ngay; sự kiện dự phóng ảo có dấu hiệu phân biệt rõ.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest tại `frontend/tests/unit/calendar-time-views.test.tsx`.

- [X] T053 [P] [US5] Xây dựng giao diện Lịch chế độ `Tháng` và trang `/calendar` hợp nhất tại `frontend/src/features/calendar/components/CalendarMonthView.tsx`, `frontend/src/app/(app)/calendar/page.tsx`
  - **Yêu cầu liên quan:** `FR-08.1`, `FR-08.3`, `FR-08.4`, `NFR-01` (`P1`)
  - **Phụ thuộc:** `T052`
  - **Tệp dự kiến:** `frontend/src/features/calendar/components/CalendarMonthView.tsx`, `frontend/src/app/(app)/calendar/page.tsx`
  - **Chi tiết triển khai:** Lưới 7 cột tháng căn theo `week_starts_on`, mỗi ô ngày hiển thị tóm tắt trạng thái hoàn thành & danh sách mục gọn (bấm vào ngày chuyển nhanh sang chế độ `Ngày` hoặc mở danh sách ngày đó); mặc định chế độ `Ngày` trên Mobile `< 768px` (cho phép chuyển sang `Tuần`/`Tháng` 1 chạm) và `Tuần` trên Desktop.
  - **Tiêu chí nghiệm thu:** Chuyển đổi mượt `Ngày / Tuần / Tháng` và `< Hôm nay >`; hiển thị rõ trên 3 mốc viewport.
  - **Yêu cầu kiểm thử:** Component test chuyển chế độ & điều hướng ngày tại `frontend/tests/unit/calendar-month.test.tsx`.

- [ ] T054 [US5] Kiểm thử E2E màn hình Lịch (3 chế độ xem + Dự phóng lặp + Mobile/Desktop) tại `frontend/tests/e2e/calendar.spec.ts`
  - **Yêu cầu liên quan:** `FR-08`, `SC-006` (`P1`)
  - **Phụ thuộc:** `T049`, `T053`
  - **Tệp dự kiến:** `frontend/tests/e2e/calendar.spec.ts`
  - **Chi tiết triển khai:** Kiểm chứng hiển thị tác vụ cả ngày, tác vụ theo giờ, dự phóng lặp tuần sau, bật/tắt lọc mục đã hoàn thành và tạo tác vụ trực tiếp từ Lịch.
  - **Tiêu chí nghiệm thu:** Pass 100% trên Mobile, Tablet và Desktop.
  - **Yêu cầu kiểm thử:** `npx playwright test tests/e2e/calendar.spec.ts`.

**Checkpoint Phase 8**: Màn hình Lịch Ngày/Tuần/Tháng đồng bộ chặt với Thói quen và Tác vụ.

---

## Phase 9: Các Tính Năng Nâng Cao — Goals, Journal, Timer, Quit Tracker & Settings (`[US3]`, `[US6]`, `[US7]`, `[US8]`, `[US9]` — Priority: P0/P1)

**Goal**: Hoàn thiện toàn bộ 5 mô-đun còn lại để đạt 100% phạm vi `FR-01`–`FR-12` (`P0 + P1`).

### 9A. Mục Tiêu — Goals (`[US3]` — `FR-05`)

- [X] T055 [US3] Tạo migration, mô hình ORM và API `/api/v1/goals/*` (Ngày, Tuần, Tháng, Năm + lịch sử mốc mục tiêu) tại `backend/app/modules/goals/`, `backend/alembic/versions/0005_goals.py`
  - **Yêu cầu liên quan:** `FR-05.1`–`FR-05.3`, `BR-05.1`–`BR-05.4` (`P0`/`P1`)
  - **Phụ thuộc:** `T031`, `T032`, `T039`
  - **Tệp dự kiến:** `backend/alembic/versions/0005_goals.py`, `backend/app/modules/goals/models.py`, `backend/app/modules/goals/repository.py`, `backend/app/modules/goals/service.py`, `backend/app/modules/goals/schemas.py`, `backend/app/modules/goals/router.py`
  - **Chi tiết triển khai:** Tạo bảng `goals` theo [data-model.md](./data-model.md) cho toàn bộ trường có ràng buộc (`goals.period`, `goals.direction`, `goals.target_value`, `goals.effective_from`, `goals.effective_to`, `goals.is_active`); nối logic đóng mốc cũ + mở mốc mới khi sửa mục tiêu thói quen (`BR-05.4`) và tính toán `progress_ratio` + trạng thái (`in_progress`, `achieved`, `exceeded`, `missed`).
  - **Tiêu chí nghiệm thu:** Đổi mục tiêu mới không làm đổi trạng thái kỳ đã chốt trong quá khứ; mục tiêu Giảm bớt đổi sang `exceeded` khi vượt ngưỡng.
  - **Yêu cầu kiểm thử:** Integration test cho mục tiêu ngày/tuần/tháng/năm và đổi mốc lịch sử tại `backend/tests/integration/test_goals_api.py`.

- [X] T056 [P] [US3] Xây dựng giao diện Quản lý & Theo dõi Mục Tiêu tại `frontend/src/app/(app)/goals/page.tsx`, `frontend/src/features/goals/`
  - **Yêu cầu liên quan:** `FR-05.1`–`FR-05.3` (`P1`)
  - **Phụ thuộc:** `T024`, `T055`
  - **Tệp dự kiến:** `frontend/src/features/goals/api.ts`, `frontend/src/features/goals/components/GoalCard.tsx`, `frontend/src/features/goals/components/GoalFormModal.tsx`, `frontend/src/app/(app)/goals/page.tsx`
  - **Chi tiết triển khai:** Bộ lọc kỳ (`Ngày`, `Tuần`, `Tháng`, `Năm`), thanh tiến độ trực quan, số còn thiếu / số vượt ngưỡng, tạo/sửa/xóa mục tiêu và trạng thái trống khuyến khích đặt mục tiêu dài hạn.
  - **Tiêu chí nghiệm thu:** Hiển thị đồng bộ với dữ liệu `HabitEntry`; tạo mục tiêu tháng/năm cập nhật ngay.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest tại `frontend/tests/unit/goals-page.test.tsx`.

### 9B. Nhật Ký — Journal (`[US6]` — `FR-09`)

- [X] T057 [US6] Tạo migration, mô hình ORM (kèm GIN FTS & snapshot) và API `/api/v1/journal/*` tại `backend/app/modules/journal/`, `backend/alembic/versions/0006_journal.py`
  - **Yêu cầu liên quan:** `FR-09.1`–`FR-09.4`, `BR-09.1`–`BR-09.4`, `NFR-03` (`P1`)
  - **Phụ thuộc:** `T031`, `T005`
  - **Tệp dự kiến:** `backend/alembic/versions/0006_journal.py`, `backend/app/shared/sanitize.py`, `backend/app/modules/journal/models.py`, `backend/app/modules/journal/repository.py`, `backend/app/modules/journal/service.py`, `backend/app/modules/journal/schemas.py`, `backend/app/modules/journal/router.py`
  - **Chi tiết triển khai:** Tạo bảng `journal_entries`, `journal_entry_habits`, `journal_labels`, `journal_entry_labels` theo [data-model.md](./data-model.md) cho các trường có ràng buộc (`journal_entries.content_rich`, `journal_entries.content_plain`, `journal_entries.is_bookmarked`, `journal_entry_habits.habit_id`, `journal_entry_habits.habit_name_snapshot`, `journal_entry_habits.habit_color_snapshot`, `journal_labels.name`) + chỉ mục `GIN (to_tsvector('simple', content_plain))`; tích hợp `nh3` sanitize chặn XSS và `javascript:` URLs.
  - **Tiêu chí nghiệm thu:** Tìm kiếm toàn văn + lọc đồng thời Bookmark/Thói quen/Nhãn + phân trang cursor chạy `< 1s`; xóa thói quen giữ nguyên bài nhật ký kèm snapshot.
  - **Yêu cầu kiểm thử:** API & XSS sanitization test tại `backend/tests/integration/test_journal_api.py`.

- [X] T058 [US6] Xây dựng Màn hình Dòng thời gian Nhật ký & Trình soạn Rich Text (lazy loaded) tại `frontend/src/app/(app)/journal/page.tsx`, `frontend/src/features/journal/`
  - **Yêu cầu liên quan:** `FR-09.1`–`FR-09.4`, `NFR-07` (`P1`)
  - **Phụ thuộc:** `T024`, `T057`
  - **Tệp dự kiến:** `frontend/src/features/journal/api.ts`, `frontend/src/features/journal/components/JournalCard.tsx`, `frontend/src/features/journal/components/RichTextEditor.tsx`, `frontend/src/features/journal/components/FloatingToolbar.tsx`, `frontend/src/app/(app)/journal/page.tsx`, `frontend/src/app/(app)/journal/new/page.tsx`, `frontend/src/app/(app)/journal/[id]/page.tsx`
  - **Chi tiết triển khai:** Dòng thời gian có nút lọc Bookmark góc trái, ô tìm kiếm debounce, bộ lọc Nhãn & Thói quen liên kết; trình soạn Rich Text (đậm/nghiêng/gạch chân/danh sách/checklist/liên kết an toàn, thanh công cụ nổi phía dưới, không lưu bài rỗng, tự giữ bản nháp khi mất mạng/hết phiên).
  - **Tiêu chí nghiệm thu:** Render bài nhật ký an toàn không dùng `dangerouslySetInnerHTML` thô; liên kết nhiều thói quen hiển thị đúng màu badge.
  - **Yêu cầu kiểm thử:** Component test cho trình soạn thảo, lọc kết hợp & bookmark tại `frontend/tests/unit/journal.test.tsx`.

### 9C. Bộ Đếm Thời Gian — Timer (`[US7]` — `FR-10`)

- [X] T059 [US7] Tạo migration, mô hình ORM, bộ tính thời lượng thuần và API `/api/v1/timer/sessions` tại `backend/app/modules/timer/`, `backend/alembic/versions/0007_timer_sessions.py`
  - **Yêu cầu liên quan:** `FR-10.1`–`FR-10.4`, `BR-10.1`–`BR-10.3` (`P1`)
  - **Phụ thuộc:** `T037`, `T039`
  - **Tệp dự kiến:** `backend/alembic/versions/0007_timer_sessions.py`, `backend/app/modules/timer/domain/timer_calculator.py`, `backend/app/modules/timer/models.py`, `backend/app/modules/timer/repository.py`, `backend/app/modules/timer/service.py`, `backend/app/modules/timer/schemas.py`, `backend/app/modules/timer/router.py`
  - **Chi tiết triển khai:** Tạo bảng `timer_sessions` theo [data-model.md](./data-model.md) cho các trường có ràng buộc (`timer_sessions.focus_habit_id`, `timer_sessions.habit_name_snapshot`, `timer_sessions.habit_entry_id`, `timer_sessions.mode`, `timer_sessions.elapsed_sec`); khi `POST /timer/sessions` gắn với thói quen đơn vị thời gian -> tự quy đổi chính xác sang đơn vị thói quen và tạo `habit_entries` + `timer_sessions` trong cùng ACID transaction (hỗ trợ `Idempotency-Key`).
  - **Tiêu chí nghiệm thu:** Phiên `< 1s` bị từ chối `422`; lỗi tạo `habit_entry` rollback sạch `timer_session`; xóa thói quen giữ nguyên lịch sử phiên.
  - **Yêu cầu kiểm thử:** Unit test quy đổi đơn vị (`giây/phút/giờ`) + Integration ACID test tại `backend/tests/integration/test_timer_api.py`.

- [X] T060 [US7] Xây dựng Bộ đếm thời gian Frontend (Stopwatch + Lap & Countdown + Ring + ActiveTimerContext xuyên trang) tại `frontend/src/app/(app)/timer/page.tsx`, `frontend/src/features/timer/`
  - **Yêu cầu liên quan:** `FR-10.1`–`FR-10.4`, `BR-10.1`, `BR-10.4`, `SC-007` (`P1`)
  - **Phụ thuộc:** `T024`, `T059`
  - **Tệp dự kiến:** `frontend/src/features/timer/context/ActiveTimerContext.tsx`, `frontend/src/features/timer/components/StopwatchPanel.tsx`, `frontend/src/features/timer/components/CountdownPanel.tsx`, `frontend/src/features/timer/components/TimerHistoryList.tsx`, `frontend/src/app/(app)/timer/page.tsx`
  - **Chi tiết triển khai:** Tính thời gian bằng `Date.now() - startedAt - pausedMs` (không trôi khi chuyển tab), cô lập tick trong component con, header nhuộm màu thói quen `Tập trung`, ghi nhật ký `Start/Pause/Resume`, vòng tiến độ Countdown, tùy chọn Web Notification khi hết giờ và lưu `activeTimer` giữ phiên khi chuyển trang.
  - **Tiêu chí nghiệm thu:** Sai số `<= ±1s` sau chuyển tab nền; kết thúc phiên gắn thói quen tự cập nhật ngay Dashboard & Chi tiết thói quen.
  - **Yêu cầu kiểm thử:** Unit test giả lập clock (Vitest fake timers) cho drift-resistance & pause/resume tại `frontend/tests/unit/timer-logic.test.ts`.

### 9D. Theo Dõi Từ Bỏ — Quit Tracker (`[US8]` — `FR-11`)

- [X] T061 [US8] Tạo migration, bộ tính 14 cột mốc thuần và API `/api/v1/quit-trackers/*` tại `backend/app/modules/quit_tracker/`, `backend/alembic/versions/0008_quit_trackers.py`
  - **Yêu cầu liên quan:** `FR-11.1`–`FR-11.5`, `BR-11.1`–`BR-11.4` (`P1`)
  - **Phụ thuộc:** `T011`, `T013`
  - **Tệp dự kiến:** `backend/alembic/versions/0008_quit_trackers.py`, `backend/app/modules/quit_tracker/domain/quit_milestones.py`, `backend/app/modules/quit_tracker/models.py`, `backend/app/modules/quit_tracker/repository.py`, `backend/app/modules/quit_tracker/service.py`, `backend/app/modules/quit_tracker/schemas.py`, `backend/app/modules/quit_tracker/router.py`
  - **Chi tiết triển khai:** Tạo bảng `quit_trackers` và `quit_relapses` theo [data-model.md](./data-model.md) cho các trường có ràng buộc (`quit_trackers.quit_start_at`, `quit_trackers.longest_streak_sec`, `quit_relapses.previous_start_at`, `quit_relapses.relapsed_at`, `quit_relapses.streak_duration_sec`); cài đặt hàm thuần tính 14 cột mốc (`1 ngày → 4 năm` + mở rộng `5 năm+`); `POST /relapses` chạy trong ACID transaction lưu bản ghi bất biến vào `quit_relapses`, cập nhật `longest_streak_sec` và đặt lại `quit_start_at`.
  - **Tiêu chí nghiệm thu:** Chặn `quit_start_at` ở tương lai (`422`); tái phạm bảo toàn 100% lịch sử chuỗi cũ.
  - **Yêu cầu kiểm thử:** Unit test 14 mốc + vượt 4 năm và API ACID test tại `backend/tests/integration/test_quit_tracker_api.py`.

- [X] T062 [US8] Xây dựng giao diện Theo Dõi Từ Bỏ (Tạo mục tiêu, Đồng hồ sống cô lập tick, 14 Cột mốc & Modal Tái phạm) tại `frontend/src/app/(app)/quit/page.tsx`, `frontend/src/app/(app)/quit/[id]/page.tsx`, `frontend/src/features/quit/`
  - **Yêu cầu liên quan:** `FR-11.1`–`FR-11.5`, `BR-11.2`, `NFR-07` (`P1`)
  - **Phụ thuộc:** `T020`, `T024`, `T061`
  - **Tệp dự kiến:** `frontend/src/features/quit/api.ts`, `frontend/src/features/quit/components/QuitElapsedClock.tsx`, `frontend/src/features/quit/components/MilestoneStrip.tsx`, `frontend/src/features/quit/components/RelapseConfirmModal.tsx`, `frontend/src/app/(app)/quit/page.tsx`, `frontend/src/app/(app)/quit/[id]/page.tsx`
  - **Chi tiết triển khai:** Thẻ Quit có badge `⊘`, đồng hồ chạy từng giây (`tabular-nums`, cô lập trong `QuitElapsedClock`), thanh tiến độ tới cột mốc kế tiếp, danh sách 14 mốc đạt/chưa đạt, hộp thoại xác nhận tái phạm bắt buộc kèm ghi chú nguyên nhân, và bảng lịch sử tái phạm; đồng thời gắn thẻ Quit vào nhóm `Thói quen khác` trên Dashboard.
  - **Tiêu chí nghiệm thu:** Đồng hồ chạy mượt không gây re-render thẻ khác trên Dashboard; tái phạm đặt lại về `0s` và hiện ngay chuỗi cũ trong lịch sử.
  - **Yêu cầu kiểm thử:** Component test bằng Vitest tại `frontend/tests/unit/quit-tracker.test.tsx`.

### 9E. Thông Báo & Cài Đặt Hoàn Chỉnh — Notifications & Settings (`[US9]` — `FR-12`)

- [X] T063 [US9] Tạo migration, API Trung tâm Thông báo (`/api/v1/notifications/*`) và hoàn thiện API Cài đặt (`/api/v1/settings/*`) tại `backend/app/modules/notifications/`, `backend/app/modules/settings/`, `backend/alembic/versions/0009_notifications.py`
  - **Yêu cầu liên quan:** `FR-12.1`–`FR-12.5`, `BR-12.1`–`BR-12.3` (`P0`/`P1`)
  - **Phụ thuộc:** `T016`, `T033`, `T061`
  - **Tệp dự kiến:** `backend/alembic/versions/0009_notifications.py`, `backend/app/modules/notifications/models.py`, `backend/app/modules/notifications/service.py`, `backend/app/modules/notifications/router.py`, `backend/app/modules/settings/service.py`, `backend/app/modules/settings/router.py`
  - **Chi tiết triển khai:** Tạo bảng `notifications` theo [data-model.md](./data-model.md) (`notifications.type`, `notifications.scheduled_for`, `notifications.delivered_at`, `notifications.read_at`); hoàn thiện `PATCH /settings/preferences` (kiểm chứng múi giờ IANA hợp lệ), `POST /settings/password` (xác minh mật khẩu hiện tại, thu hồi phiên khác trong transaction), `DELETE /settings/account` (xác minh mật khẩu + cascade xóa toàn bộ dữ liệu); bổ sung worker tùy chọn phát lời nhắc/cột mốc khi bật cấu hình.
  - **Tiêu chí nghiệm thu:** Đổi múi giờ lưu chuẩn IANA; đổi mật khẩu sai mật khẩu cũ trả `401`; xóa tài khoản xóa sạch toàn bộ dữ liệu liên quan.
  - **Yêu cầu kiểm thử:** API test cho toàn bộ `/settings/*` và `/notifications/*` tại `backend/tests/integration/test_settings_notifications_api.py`.

- [X] T064 [US9] Xây dựng trang Cài Đặt đầy đủ (`/settings`) & Trung tâm Thông báo trong ứng dụng tại `frontend/src/app/(app)/settings/page.tsx`, `frontend/src/features/settings/`, `frontend/src/features/notifications/`
  - **Yêu cầu liên quan:** `FR-12.1`–`FR-12.5` (`P0`/`P1`)
  - **Phụ thuộc:** `T016`, `T024`, `T063`
  - **Tệp dự kiến:** `frontend/src/app/(app)/settings/page.tsx`, `frontend/src/features/settings/components/AppearanceSettings.tsx`, `frontend/src/features/settings/components/NotificationSettings.tsx`, `frontend/src/features/settings/components/TimezoneSettings.tsx`, `frontend/src/features/settings/components/AccountSecuritySection.tsx`, `frontend/src/features/notifications/components/NotificationBell.tsx`
  - **Chi tiết triển khai:** Gồm 5 nhóm rõ ràng khớp `FR-12`: Hồ sơ người dùng, Chủ đề (`Hệ thống/Sáng/Tối`) + `Bắt đầu tuần` (`Thứ Hai/Chủ Nhật`), Tùy chọn thông báo + chỉ báo quyền Web Notification trình duyệt, Bộ chọn Múi giờ IANA có tìm kiếm, và Bảo mật tài khoản (Đổi mật khẩu, Đăng xuất, Xóa tài khoản xác nhận 2 bước nhập mật khẩu).
  - **Tiêu chí nghiệm thu:** Mọi tùy chọn áp dụng tức thì không cần nút Save (trừ biểu mẫu hồ sơ/mật khẩu); đổi múi giờ/bắt đầu tuần làm mới query Dashboard & Lịch ngay.
  - **Yêu cầu kiểm thử:** Component test cho toàn bộ mục cài đặt tại `frontend/tests/unit/settings-page.test.tsx`.

- [ ] T065 [P] [US9] Bổ sung tìm kiếm toàn cục trong Cài đặt (`Tasks + Habits + Journal`) tại `backend/app/modules/dashboard/search_router.py`, `frontend/src/features/settings/components/GlobalAccountSearch.tsx`
  - **Yêu cầu liên quan:** `FR-09.3`, `FR-12`, `SC-005` (`P1`)
  - **Phụ thuộc:** `T033`, `T046`, `T057`, `T064`
  - **Tệp dự kiến:** `backend/app/modules/dashboard/search_router.py`, `frontend/src/features/settings/components/GlobalAccountSearch.tsx`
  - **Chi tiết triển khai:** Endpoint `GET /api/v1/search?q=...` trả kết quả phân nhóm (Tác vụ, Thói quen, Nhật ký) giới hạn 10 mục/nhóm, chỉ lọc dữ liệu của `current_user`, chạy dưới `1s`.
  - **Tiêu chí nghiệm thu:** Bấm kết quả điều hướng thẳng tới trang chi tiết tương ứng; trạng thái không có kết quả rõ ràng.
  - **Yêu cầu kiểm thử:** API test cô lập dữ liệu tìm kiếm tại `backend/tests/integration/test_global_search_api.py`.

- [ ] T066 [US6] Kiểm thử E2E liên mô-đun Phase 9 (`Goals + Journal + Timer -> Habit + Quit Relapse + Settings`) tại `frontend/tests/e2e/advanced-modules.spec.ts`
  - **Yêu cầu liên quan:** `FR-05`, `FR-09`, `FR-10`, `FR-11`, `FR-12`, `SC-004`, `SC-007` (`P1`)
  - **Phụ thuộc:** `T056`, `T058`, `T060`, `T062`, `T064`
  - **Tệp dự kiến:** `frontend/tests/e2e/advanced-modules.spec.ts`
  - **Chi tiết triển khai:** Thực thi đầy đủ kịch bản 4, 5, 6 trong [quickstart.md](./quickstart.md): Nhật ký + xóa thói quen giữ bài viết, Timer -> cộng tiến độ thói quen, Quit Tracker -> tái phạm giữ lịch sử, và đổi Theme/Timezone bền vững.
  - **Tiêu chí nghiệm thu:** 100% kịch bản E2E liên mô-đun pass không lỗi.
  - **Yêu cầu kiểm thử:** `npx playwright test tests/e2e/advanced-modules.spec.ts`.

**Checkpoint Phase 9**: Toàn bộ 12 mô-đun `P0 + P1` hoàn thiện và tích hợp liền mạch.

---

## Phase 10: Đảm Bảo Chất Lượng, Bảo Mật, Hiệu Năng & Tài Liệu (Quality Assurance & Polish)

**Purpose**: Kiểm toán toàn diện trước khi tuyên bố hoàn thành dự án theo Nguyên tắc VI, VII, VIII, IX và X.

- [ ] T067 [P] Hoàn thiện phủ kiểm thử đơn vị (Unit Tests) cho mọi hàm nghiệp vụ lõi và schema tại `backend/tests/unit/`, `frontend/tests/unit/`
  - **Yêu cầu liên quan:** `NFR-08`, `SC-003`, Nguyên tắc VI (`P0`/`P1`)
  - **Phụ thuộc:** `T032`, `T038`, `T045`, `T059`, `T061`
  - **Tệp dự kiến:** `backend/tests/unit/`, `frontend/tests/unit/`
  - **Chi tiết triển khai:** Rà soát coverage báo cáo từ `pytest --cov` và `vitest --coverage`; bổ sung test cho mọi nhánh biên còn thiếu trong `habit_scheduler`, `streak_engine`, `recurrence_engine`, `quit_milestones`, `timer_calculator`, `calendar-layout`.
  - **Tiêu chí nghiệm thu:** Đạt `100%` coverage trên `backend/app/modules/*/domain/` và `>= 85%` trên toàn dự án.
  - **Yêu cầu kiểm thử:** `pytest --cov=app/modules --cov-fail-under=85` và `npm run test -- --coverage`.

- [ ] T068 [P] Hoàn thiện bộ kiểm thử tích hợp & hợp đồng API (API Contract Tests) đối chiếu `openapi-v1.yaml` tại `backend/tests/integration/test_openapi_contract.py`
  - **Yêu cầu liên quan:** `NFR-05`, `NFR-08`, Nguyên tắc II, VI (`P0`/`P1`)
  - **Phụ thuộc:** `T063`, `T065`
  - **Tệp dự kiến:** `backend/tests/integration/test_openapi_contract.py`
  - **Chi tiết triển khai:** Đối chiếu toàn bộ route thực tế của FastAPI với [openapi-v1.yaml](./contracts/openapi-v1.yaml), xác minh mã HTTP, phong bì `{ data, meta }` / `{ error }` và các ranh giới ACID transaction.
  - **Tiêu chí nghiệm thu:** Không có endpoint nào sai lệch hợp đồng OpenAPI đã duyệt.
  - **Yêu cầu kiểm thử:** `pytest backend/tests/integration/test_openapi_contract.py`.

- [ ] T069 [P] Kiểm thử bảo mật toàn diện (IDOR, XSS, CSRF, Rate Limit, Auth Revocation) tại `backend/tests/integration/test_security_suite.py`
  - **Yêu cầu liên quan:** `NFR-03`, `SC-008`, Nguyên tắc VII (`P0`/`P1`)
  - **Phụ thuộc:** `T063`, `T065`
  - **Tệp dự kiến:** `backend/tests/integration/test_security_suite.py`
  - **Chi tiết triển khai:** Tạo 2 tài khoản `User A` & `User B` và kiểm thử chéo trên toàn bộ 12 mô-đun xác nhận `User B` không bao giờ đọc/sửa/xóa được dữ liệu của `User A` (`404`); kiểm thử payload XSS trong Nhật ký & mô tả thói quen; kiểm thử thu hồi phiên sau đặt lại mật khẩu và reuse detection của Refresh Token; kiểm tra security headers (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`).
  - **Tiêu chí nghiệm thu:** 100% bài kiểm thử tấn công mô phỏng bị chặn đúng đặc tả (`SC-008`).
  - **Yêu cầu kiểm thử:** `pytest backend/tests/integration/test_security_suite.py`.

- [ ] T070 [P] Kiểm thử & Tối ưu hóa Hiệu năng (DB `EXPLAIN ANALYZE`, N+1 audit, Frontend LCP & Bundle split) tại `backend/tests/integration/test_performance.py`, `frontend/tests/e2e/performance.spec.ts`
  - **Yêu cầu liên quan:** `NFR-07`, `SC-005`, Nguyên tắc VIII (`P1`)
  - **Phụ thuộc:** `T063`, `T066`
  - **Tệp dự kiến:** `backend/tests/integration/test_performance.py`, `frontend/tests/e2e/performance.spec.ts`
  - **Chi tiết triển khai:** Seed dữ liệu thực tế `1,000+` bản ghi (`habit_entries`, `tasks`, `journal_entries`) cho 1 user; kiểm tra `EXPLAIN ANALYZE` xác nhận sử dụng Index Scan (không Seq Scan toàn bảng), đếm số lượng SQL query mỗi request chống `N+1`, đo thời gian phản hồi API p95 `< 200ms`, tìm kiếm `< 1s`, xác nhận `RichTextEditor` & biểu đồ được lazy load.
  - **Tiêu chí nghiệm thu:** Đạt toàn bộ ngưỡng `NFR-07` và `SC-005`.
  - **Yêu cầu kiểm thử:** `pytest backend/tests/integration/test_performance.py` và kiểm tra Next.js bundle analyzer / Playwright timing.

- [ ] T071 [P] Kiểm thử Khả năng Thích Ứng (Responsive 3 Viewports) & Tiếp Cận (WCAG 2.1 AA) tại `frontend/tests/e2e/responsive-a11y.spec.ts`
  - **Yêu cầu liên quan:** `NFR-01`, `NFR-02`, `SC-006`, Nguyên tắc I, IV (`P0`/`P1`)
  - **Phụ thuộc:** `T066`
  - **Tệp dự kiến:** `frontend/tests/e2e/responsive-a11y.spec.ts`
  - **Chi tiết triển khai:** Chạy Playwright + `@axe-core/playwright` kiểm tra toàn bộ màn hình chính trên 3 viewport (`390×844` Mobile, `768×1024` Tablet, `1440×900` Desktop) ở cả Light Mode & Dark Mode: kiểm tra `scrollWidth <= clientWidth` (không tràn ngang), kiểm tra điều hướng bàn phím & `aria-label`, không có lỗi WCAG 2.1 AA mức Critical/Serious.
  - **Tiêu chí nghiệm thu:** 0 lỗi tràn ngang và 0 vi phạm WCAG 2.1 AA Critical/Serious trên cả 3 viewport và 2 chủ đề.
  - **Yêu cầu kiểm thử:** `npx playwright test tests/e2e/responsive-a11y.spec.ts`.

- [X] T072 [P] Hoàn thiện Tài liệu Dự Án (`README.md`, Setup Guide, Biến môi trường, Kiến trúc & Tài liệu API) tại `README.md`, `docs/architecture.md`, `docs/api.md`, `docs/environment.md`
  - **Yêu cầu liên quan:** Nguyên tắc IX (`P0`/`P1`)
  - **Phụ thuộc:** `T063`, `T064`
  - **Tệp dự kiến:** `README.md`, `docs/architecture.md`, `docs/api.md`, `docs/environment.md`
  - **Chi tiết triển khai:** Cập nhật `README.md` đầy đủ hướng dẫn chạy `< 10 phút`, bảng biến môi trường đầy đủ (`docs/environment.md` đồng bộ `.env.example`), sơ đồ kiến trúc & mô-đun (`docs/architecture.md`), và liên kết hướng dẫn sử dụng OpenAPI Docs (`docs/api.md`).
  - **Tiêu chí nghiệm thu:** Một lập trình viên mới có thể làm theo `README.md` và khởi chạy toàn bộ ứng dụng + test thành công dưới 10 phút.
  - **Yêu cầu kiểm thử:** Thực hành kiểm chứng sạch theo đúng từng bước trong [quickstart.md](./quickstart.md).

- [ ] T073 Rà soát & Chạy toàn bộ Cổng Chất Lượng Cuối Cùng (Full CI Validation) trên toàn kho lưu trữ
  - **Yêu cầu liên quan:** Nguyên tắc X, `SC-001`–`SC-008` (`P0`/`P1`)
  - **Phụ thuộc:** `T067`, `T068`, `T069`, `T070`, `T071`, `T072`
  - **Tệp dự kiến:** Toàn bộ `backend/`, `frontend/`, `.github/workflows/ci.yml`
  - **Chi tiết triển khai:** Chạy trọn bộ lệnh chất lượng: `ruff`, `mypy`, `pytest --cov`, `eslint`, `tsc --noEmit`, `vitest`, `next build`, `playwright test` (3 viewports) và xác minh tất cả kịch bản trong [quickstart.md](./quickstart.md).
  - **Tiêu chí nghiệm thu:** 100% bước kiểm tra xanh không có cảnh báo chặn hoặc test bị skip.
  - **Yêu cầu kiểm thử:** Toàn bộ chuỗi lệnh CI pass với exit code `0`.

- [ ] T074 *(Giai đoạn P2 — Mở rộng tùy chọn sau khi phê duyệt)* Lập danh sách mở rộng P2 (Xuất ảnh Báo cáo PNG, Smart Input ngày tự nhiên, Đính kèm ảnh/ghi âm Nhật ký, Xuất/Nhập JSON sao lưu, PWA)
  - **Yêu cầu liên quan:** Phạm vi `P2` trong [spec.md](./spec.md) (`P2`)
  - **Phụ thuộc:** `T073` (Chỉ thực hiện sau khi `P0 + P1` đã hoàn tất nghiệm thu và được chủ dự án phê duyệt mở khóa P2)
  - **Tệp dự kiến:** `specs/002-p2-enhancements/` *(feature branch riêng sau khi chốt P0+P1)*
  - **Chi tiết triển khai:** Tách riêng thành đặc tả `/speckit-specify` tiếp theo nhằm tuân thủ nghiêm nguyên tắc không mở rộng phạm vi khi chưa phê duyệt.
  - **Tiêu chí nghiệm thu:** Không làm trễ hoặc phình phạm vi phát hành `P0–P1`.
  - **Yêu cầu kiểm thử:** N/A cho bản phát hành `P0–P1`.

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Nền tảng):** Không phụ thuộc — khởi chạy đầu tiên; CHẶN toàn bộ các giai đoạn sau.
- **Phase 2 (`[US1]` Xác thực):** Phụ thuộc Phase 1 — CHẶN mọi mô-đun có tuyến đường bảo vệ và `user_id`.
- **Phase 3 (Design System & Responsive Shell):** Các tác vụ giao diện (`T018`–`T023`) có thể chạy **song song** với Phase 2 Backend (`T011`–`T013`); `T024` ghép nối hoàn chỉnh sau `T015`.
- **Phases 4, 5, 6, 7 (`P0` MVP Core):**
  - `T031`–`T033` (Habit Management BE) → `T037`–`T039` (Habit Tracking BE) → `T040` (Analytics BE)
  - `T044`–`T046` (Tasks BE) có thể chạy **song song** hoàn toàn với Phase 5 & Phase 6!
  - Phase 4 Dashboard (`T025`–`T029`) dựng khung & hợp đồng sớm, sau đó `T030` tích hợp dữ liệu thật khi `T039` và `T045` sẵn sàng.
- **Phase 8 (`[US5]` Calendar — P1):** Phụ thuộc `T032`, `T039`, `T045`, `T046`.
- **Phase 9 (Goals, Journal, Timer, Quit, Settings — P1):** 5 tiểu nhóm (`9A`, `9B`, `9C`, `9D`, `9E`) có độ độc lập cao và có thể triển khai **song song** sau khi Phase 5–6 sẵn sàng.
- **Phase 10 (QA & Docs):** Thực hiện sau khi hoàn tất các giai đoạn mục tiêu (`P0` cho bản MVP, hoặc `P0 + P1` cho bản thương mại đầy đủ).

### Parallel Execution Examples

```text
# Song song trong Phase 1 (sau T001):
- T002 (Backend init)  ||  T003 (Frontend init)
- T006 (Lint/Format)   ||  T007 (Pytest infra)  ||  T008 (Vitest/Playwright infra)

# Song song giữa Phase 2 (BE) & Phase 3 (FE Design System):
- T011 -> T012 -> T013 (Auth Backend)  ||  T018 -> T019 / T020 / T021 (UI Primitives & Tokens)

# Song song giữa các mô-đun nghiệp vụ (sau Phase 2 & 3):
- Phase 5/6 Backend (Habits & Streaks: T031-T040)  ||  Phase 7 Backend (Tasks & Recurrence: T044-T046)

# Song song trong Phase 9 (P1 Modules):
- 9A Goals (T055-T056) || 9B Journal (T057-T058) || 9C Timer (T059-T060) || 9D Quit Tracker (T061-T062)
```

---

## Implementation Strategy

### 1. Chiến Lược Ưu Tiên MVP (`P0` First — 41 tác vụ lõi)
1. Hoàn tất **Phase 1** (`T001`–`T010`), **Phase 2** (`T011`–`T017`), **Phase 3** (`T018`–`T024`).
2. Hoàn tất phần `P0` của **Phase 5** (`T031`–`T036`), **Phase 6** (`T037`–`T043`), **Phase 7** (`T044`, `T046`–`T049` bỏ qua lặp lại ở lượt đầu), **Phase 4** (`T025`–`T030`) và `FR-12` lõi (`T063`–`T064` phần hồ sơ/chủ đề/múi giờ).
3. **DỪNG & NGHIỆM THU MVP:** Chạy `T043`, `T049`, `T069` (bảo mật) và `T071` (responsive/a11y) để xác nhận sản phẩm khả thi tối thiểu hoạt động vững chắc.

### 2. Giao Hàng Tăng Tiến (`P1` Full Commercial Release — +32 tác vụ)
1. Bổ sung phần `P1` của Habits (lưu trữ, lời nhắc), Tasks (tác vụ lặp lại `T045`, danh sách tùy chỉnh), Analytics đầy đủ (`T040`, `T042`).
2. Triển khai **Phase 8** (`T050`–`T054` Calendar) và **Phase 9** (`T055`–`T066` Goals, Journal, Timer, Quit Tracker, Notifications, Global Search).
3. Chốt **Phase 10** (`T067`–`T073`) kiểm toán toàn diện trước khi phát hành chính thức; giữ **P2** (`T074`) cho vòng đặc tả kế tiếp.
