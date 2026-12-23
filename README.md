# HelloHabit Clone

Ứng dụng web theo dõi thói quen và nâng cao năng suất cá nhân với chất lượng thương mại (lấy cảm hứng từ HelloHabit), được phát triển theo quy trình Spec-Driven Development (**GitHub Spec Kit**) và sẵn sàng triển khai Production bằng Docker.

## Kiến Trúc & Công Nghệ

- **Frontend (`frontend/`):** Next.js 15 (App Router, Standalone Docker build), React 19, TypeScript (`strict`), Tailwind CSS v4 (Design System v2 Light/OLED Dark), TanStack Query v5, React Hook Form, Zod.
- **Backend (`backend/`):** Python 3.12, FastAPI, SQLAlchemy 2.x Async (`asyncpg`), Pydantic v2, Alembic, Argon2id, Structured JSON Logging.
- **Cơ sở dữ liệu & Hạ tầng:** PostgreSQL 16 (Persistent Volumes), Redis 7 (AOF + Rate Limiting), Caddy 2 / Nginx HTTPS Reverse Proxy.
- **Kiểm thử & CI/CD:** Pytest, Vitest, Playwright (Mobile `390×844`, Tablet `768×1024`, Desktop `1440×900`), GitHub Actions (CI + GHCR Release/Deploy).

---

## Tài Liệu Dự Án

| Nhóm tài liệu | Tệp |
|---|---|
| **Triển khai Production** | [docs/deployment.md](docs/deployment.md) *(Docker Prod, HTTPS Caddy/Nginx, Backup, Migrations, Rollback)* |
| **Kiến trúc Hệ thống** | [docs/architecture.md](docs/architecture.md) |
| **Tài liệu API** | [docs/api.md](docs/api.md) · [OpenAPI 3.1 YAML](specs/001-hellohabit-clone/contracts/openapi-v1.yaml) |
| **Tài liệu Cơ sở dữ liệu** | [docs/database.md](docs/database.md) · [Chi tiết ERD](specs/001-hellohabit-clone/data-model.md) |
| **Biến môi trường** | [docs/environment.md](docs/environment.md) · [.env.example](.env.example) · [.env.production.example](.env.production.example) |
| **Báo cáo QA & UI Audit** | [docs/qa/qa-report.md](docs/qa/qa-report.md) · [research/design-system-v2.md](research/design-system-v2.md) |
| **Spec Kit** | [Constitution](.specify/memory/constitution.md) · [Spec](specs/001-hellohabit-clone/spec.md) · [Plan](specs/001-hellohabit-clone/plan.md) · [Tasks](specs/001-hellohabit-clone/tasks.md) |

---

## Khởi Chạy Cục Bộ (Development — < 10 Phút)

### 1. Tạo tệp biến môi trường (không commit)
```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```
*(Đảm bảo `JWT_SECRET_KEY` trong `backend/.env` dài tối thiểu 32 ký tự.)*

### 2. Chạy bằng Docker Compose
```bash
# Cách 1: Chỉ chạy PostgreSQL (để chạy Backend/Frontend trực tiếp trên máy)
docker compose up -d postgres

# Cách 2: Chạy toàn bộ stack (PostgreSQL + Redis + Migrate + Backend + Frontend)
docker compose --profile full up --build -d
```

### 3. Hoặc chạy trực tiếp Backend & Frontend
```bash
# Backend (FastAPI + Alembic)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1   # Linux/macOS: source .venv/bin/activate
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# Frontend (Next.js)
cd frontend
npm install
npm run dev
```

- Ứng dụng Web: `http://localhost:3000` (Health: `GET /api/health`)
- Backend API: `http://localhost:8000/api/v1` (Liveness: `/health`, Readiness: `/health/ready`, Swagger UI: `/docs`)

---

## Triển Khai Môi Trường Thực Tế (Production Quickstart)

Xem hướng dẫn chi tiết từng bước tại **[docs/deployment.md](docs/deployment.md)**:

```bash
# 1. Tạo cấu hình production & sinh khóa bảo mật mạnh
cp .env.production.example .env.production
chmod 600 .env.production
# (Cập nhật APP_DOMAIN, TLS_EMAIL, POSTGRES_PASSWORD, REDIS_PASSWORD, JWT_SECRET_KEY, SMTP)

# 2. Khởi chạy toàn bộ stack Production (PostgreSQL + Redis + Migrate + Backend + Frontend + Caddy HTTPS)
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build

# 3. Kiểm tra trạng thái sức khỏe qua HTTPS
curl -fsS https://<APP_DOMAIN>/api/v1/health/ready
curl -fsS https://<APP_DOMAIN>/api/health
```

---

## Các Mô-đun Đã Triển Khai

| Mô-đun | Giao diện (Frontend) | Điểm cuối API (`/api/v1`) |
|---|---|---|
| **Xác thực & Hồ sơ** | `/login`, `/register`, `/forgot-password`, `/reset-password` | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me` |
| **Bảng điều khiển** | `/dashboard` | `GET /dashboard?date=&list_id=&search=` |
| **Thói quen & Theo dõi** | `/habits`, `/habits/[id]` | `/habit-categories`, `/habits`, `/habits/{id}/reminders`, `/habits/{id}/entries` |
| **Chuỗi & Phân tích** | `/habits/[id]?view=stats`, `/analytics/reports` | `GET /analytics/habits/{id}`, `GET /analytics/reports` |
| **Quản lý công việc** | `/tasks`, `/tasks/[id]` | `/task-lists`, `/tasks`, `/tasks/{id}/complete`, `/tasks/{id}/reopen` |
| **Lịch (Ngày/Tuần/Tháng)** | `/calendar` | `GET /calendar?view=day\|week\|month&anchor_date=&include_completed=` |
| **Mục tiêu (Goals)** | `/goals` | `/goals` (Ngày, Tuần, Tháng, Năm) |
| **Nhật ký (Journal)** | `/journal` | `/journal`, `/journal/{id}/bookmark`, `/journal/labels` |
| **Bộ đếm thời gian** | `/timer` | `/timer/sessions` |
| **Theo dõi từ bỏ** | `/quit` | `/quit-trackers`, `/quit-trackers/{id}/relapses` |
| **Cài đặt & Thông báo** | `/settings` | `/settings/*`, `/notifications/*` |

---

## Kiểm Tra Chất Lượng & Kiểm Thử

```bash
# Backend
cd backend
ruff check . && ruff format --check . && mypy app && pytest --cov=app

# Frontend
cd frontend
npm run lint && npm run typecheck && npm run test && npm run build
```
