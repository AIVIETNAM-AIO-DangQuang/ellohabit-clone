# Tài Liệu Biến Môi Trường (Environment Variables Reference)

Toàn bộ cấu hình nhạy cảm được đọc từ biến môi trường hoặc tệp `.env` cục bộ (đã bị loại trừ trong `.gitignore`). Tuyệt đối **không commit** `.env`, `.env.local`, hoặc `.env.production` lên Git.

## 1. Tệp Mẫu Có Sẵn

| Tệp mẫu | Mục đích | Cách tạo tệp chạy thật |
|---|---|---|
| [.env.example](../.env.example) | Docker Compose phát triển cục bộ | `cp .env.example .env` |
| [.env.production.example](../.env.production.example) | Docker Compose **Production** | `cp .env.production.example .env.production && chmod 600 .env.production` |
| [backend/.env.example](../backend/.env.example) | Chạy Backend trực tiếp cục bộ | `cp backend/.env.example backend/.env` |
| [frontend/.env.example](../frontend/.env.example) | Chạy Frontend trực tiếp cục bộ | `cp frontend/.env.example frontend/.env.local` |

---

## 2. Biến Môi Trường Backend (`backend/app/core/config.py`)

| Biến | Bắt buộc | Mặc định (Dev) | Giá trị Production khuyến nghị | Mô tả & Ràng buộc |
|---|---|---|---|---|
| `APP_ENV` | Có | `development` | `production` | `development` \| `test` \| `staging` \| `production`. Khi là `production`: tắt `/docs` & `/redoc`, bật HSTS và siết kiểm tra bảo mật. |
| `APP_NAME` | Không | `HelloHabit Clone API` | `HelloHabit Clone API` | Tên dịch vụ trả về trong `/api/v1/health`. |
| `APP_VERSION` | Không | `0.1.0` | `1.0.0` | Phiên bản ứng dụng. |
| `DEBUG` | Không | `true` (dev) | **`false`** | Bắt buộc `false` ở `staging`/`production`. |
| `LOG_LEVEL` | Không | `INFO` | `INFO` | `DEBUG` \| `INFO` \| `WARNING` \| `ERROR` \| `CRITICAL`. |
| `LOG_JSON` | Không | `false` (dev) | **`true`** | Bật `true` ở production để xuất log JSON có cấu trúc ra `stdout`. |
| `UVICORN_WORKERS` | Không | `1` | `2` (hoặc `2 × vCPU`) | Số tiến trình Uvicorn trong container production. |
| `DATABASE_URL` | **Có** | `postgresql+asyncpg://...` | `postgresql+asyncpg://...@postgres:5432/...` | Chuỗi kết nối PostgreSQL Async. |
| `TEST_DATABASE_URL` | Không | `postgresql+asyncpg://.../hellohabit_test` | *(để trống)* | Chỉ dùng khi `APP_ENV=test`. |
| `DB_POOL_SIZE` | Không | `5` | `10` | Số kết nối cố định trong pool (`1–50`). |
| `DB_MAX_OVERFLOW` | Không | `10` | `20` | Kết nối tràn tối đa (`0–100`). |
| `DB_ECHO` | Không | `false` | `false` | Không bật ở production (tránh in SQL ra log). |
| `JWT_SECRET_KEY` | **Có** | *(khóa dev)* | `openssl rand -hex 32` | Bắt buộc `>= 32` ký tự; cấm dùng chuỗi placeholder ở `staging`/`production`. |
| `JWT_ALGORITHM` | Không | `HS256` | `HS256` | Thuật toán ký JWT. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Không | `15` | `15` | Thời hạn access token (`1–60` phút). |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Không | `14` | `14` | Thời hạn refresh token (`1–90` ngày). |
| `COOKIE_SECURE` | Không | `false` | **`true`** | Bắt buộc `true` ở `staging`/`production` (HTTPS only). |
| `COOKIE_SAMESITE` | Không | `lax` | `lax` | `lax` \| `strict` \| `none`. |
| `COOKIE_DOMAIN` | Không | *(trống)* | *(trống hoặc `.example.com`)* | Để trống khi frontend và API chung 1 tên miền. |
| `CORS_ORIGINS` | **Có** | `http://localhost:3000` | `https://app.example.com` | Danh sách origin cách nhau bằng dấu phẩy; **cấm `*`** và **bắt buộc `https://`** ở `production`. |
| `REDIS_URL` | Không | *(trống)* | `redis://:<PASS>@redis:6379/0` | Để trống dùng bộ nhớ cục bộ; khuyến nghị bật Redis ở production cho rate-limit đa worker. |
| `MAIL_MODE` | Không | `console` | `smtp` | `console` (in link reset ra log ở dev) hoặc `smtp` (gửi email thật). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | Khi `smtp` | *(trống)* | Thông số nhà cung cấp SMTP | Cấu hình gửi email khôi phục mật khẩu. |

---

## 3. Biến Môi Trường Frontend (`frontend/`)

| Biến | Thời điểm đọc | Development | Production | Mô tả |
|---|---|---|---|---|
| `NEXT_PUBLIC_APP_ENV` | Build & Runtime | `development` | `production` | Nhãn môi trường hiển thị & `/api/health`. |
| `NEXT_PUBLIC_APP_NAME` | Build & Runtime | `HelloHabit Clone` | `HelloHabit Clone` | Tên ứng dụng. |
| `NEXT_PUBLIC_API_BASE_URL` | **Build-time (`ARG`)** & Runtime | `http://localhost:8000/api/v1` | `https://app.example.com/api/v1` | URL API mà trình duyệt gọi tới (đồng thời tự động cho phép trong CSP `connect-src`). |
| `INTERNAL_API_BASE_URL` | Server Runtime | `http://localhost:8000/api/v1` | `http://backend:8000/api/v1` | URL nội bộ trong mạng Docker cho server-side requests. |

---

## 4. Biến Hạ Tầng Docker Production (`docker-compose.prod.yml`)

| Biến | Mô tả |
|---|---|
| `APP_DOMAIN` | Tên miền chính phục vụ HTTPS (ví dụ `app.example.com`). |
| `TLS_EMAIL` | Email nhận thông báo chứng chỉ Let's Encrypt từ Caddy. |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Thông tin khởi tạo và kết nối PostgreSQL 16. |
| `REDIS_PASSWORD` | Mật khẩu xác thực Redis (`--requirepass`). |
| `BACKEND_IMAGE`, `FRONTEND_IMAGE` | Tên & tag Docker image khi kéo từ GHCR (mặc định build cục bộ). |
