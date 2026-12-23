# Quickstart & Validation Guide: HelloHabit Clone

**Branch**: `001-hellohabit-clone` | **Spec**: [spec.md](./spec.md) | **Data Model**: [data-model.md](./data-model.md) | **API Contract**: [openapi-v1.yaml](./contracts/openapi-v1.yaml)

Tài liệu này mô tả cách thiết lập môi trường phát triển cục bộ và các kịch bản kiểm chứng toàn trình sau khi mã nguồn được triển khai ở giai đoạn `/speckit-implement`.

---

## 1. Điều Kiện Tiên Quyết (Prerequisites)
- **Node.js** `20 LTS+` & trình quản lý gói (`pnpm` hoặc `npm`)
- **Python** `3.12+` & trình quản lý môi trường (`uv` hoặc `poetry`/`venv`)
- **Docker** & **Docker Compose** (chạy PostgreSQL 16 và tùy chọn Redis 7)

---

## 2. Biến Môi Trường Bắt Buộc (`.env.example`)

### Backend (`backend/.env`)
| Biến | Bắt buộc | Ví dụ cục bộ | Mục đích |
|---|---|---|---|
| `APP_ENV` | Có | `development` | Môi trường chạy (`development` / `test` / `production`) |
| `DATABASE_URL` | Có | `postgresql+asyncpg://hh:hh@localhost:5432/hellohabit` | Chuỗi kết nối PostgreSQL async |
| `TEST_DATABASE_URL` | Khi test | `postgresql+asyncpg://hh:hh@localhost:5432/hellohabit_test` | CSDL riêng cho Pytest integration |
| `JWT_SECRET_KEY` | Có | `<chuỗi ngẫu nhiên >= 32 bytes>` | Khóa ký Access Token JWT |
| `CORS_ORIGINS` | Có | `http://localhost:3000` | Danh sách origin Frontend được phép gửi cookie |
| `COOKIE_SECURE` | Có | `false` (dev) / `true` (prod) | Bật cờ `Secure` trên HTTPS production |
| `REDIS_URL` | Tùy chọn | `redis://localhost:6379/0` | Bật rate limiting phân tán & cache Redis |
| `SMTP_HOST` / `MAIL_MODE` | Tùy chọn | `console` (dev) | In liên kết khôi phục mật khẩu ra log dev hoặc gửi SMTP thật |

### Frontend (`frontend/.env.local`)
| Biến | Bắt buộc | Ví dụ cục bộ | Mục đích |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Có | `http://localhost:8000/api/v1` | URL gốc gọi Backend API |

---

## 3. Quy Trình Khởi Chạy Cục Bộ (< 10 Phút)

1. **Khởi động hạ tầng (PostgreSQL + tùy chọn Redis):**
   - `docker compose up -d postgres` *(hoặc `docker compose --profile cache up -d` để bật thêm Redis)*.
2. **Chạy migration & khởi động Backend (FastAPI):**
   - `cd backend` -> tạo virtualenv -> cài dependencies -> `alembic upgrade head` -> `uvicorn app.main:app --reload --port 8000`.
   - Kiểm tra nhanh: `GET http://localhost:8000/api/v1/health` trả về `200 OK` và OpenAPI Docs tại `http://localhost:8000/docs`.
3. **Khởi động Frontend (Next.js):**
   - `cd frontend` -> cài dependencies -> `npm run dev` (mở `http://localhost:3000`).

---

## 4. Lệnh Chạy Cổng Kiểm Thử Chất Lượng

- **Backend (Lint + Typecheck + Unit + API/Integration):**
  - `ruff check .` && `mypy app` && `pytest --cov=app`
- **Frontend (Lint + Typecheck + Unit/Component):**
  - `npm run lint` && `npm run typecheck` && `npm run test` (Vitest)
- **End-to-End (Playwright — Desktop `1440×900`, Tablet `768×1024`, Mobile `390×844`):**
  - `npx playwright test`

---

## 5. Kịch Bản Kiểm Chứng Toàn Trình (End-to-End Validation Scenarios)

Sau khi triển khai hoàn tất theo từng cột mốc, xác minh lần lượt 6 luồng sau đối chiếu với [spec.md](./spec.md):

1. **Xác thực & Cô lập dữ liệu (`FR-01`):** Truy cập `/dashboard` khi chưa đăng nhập -> tự chuyển `/login`; đăng ký Tài khoản A -> vào `/dashboard`; dùng tài khoản B gọi API sửa thói quen của Tài khoản A -> nhận `404 RESOURCE_NOT_FOUND`; đăng xuất -> phiên bị thu hồi.
2. **Thói quen nhị phân vs Số liệu & Chuỗi (`FR-02`, `FR-03`, `FR-04`, `FR-06`):** Tạo 1 thói quen nhị phân (`Dậy sớm`) và 1 thói quen số liệu (`Uống nước: 10 cốc/ngày`). Chấm `Dậy sớm` 2 lần -> lần 2 bị chặn (`409` / không tạo trùng). Ghi `4 cốc` + `6 cốc` cho `Uống nước` -> tổng `10/10`, tỷ lệ ngày `100%`, chuỗi `1`. Sửa `6 cốc` thành `3 cốc` -> tổng `7/10`, trạng thái hoàn thành gỡ bỏ, chuỗi tính lại về `0`.
3. **Tác vụ lặp lại & Dự phóng Lịch (`FR-07`, `FR-08`):** Tạo tác vụ lặp hằng tuần vào Thứ Hai -> mở Lịch tuần sau thấy bản dự phóng ảo; hoàn thành bản Thứ Hai này -> bản này lưu trạng thái hoàn thành và bản Thứ Hai tuần sau được tạo thành bản ghi thật.
4. **Nhật ký & Xóa thói quen an toàn (`FR-09`, `BR-03.2`):** Tạo bài Nhật ký liên kết thói quen `Đọc sách` + đánh dấu Bookmark -> lọc theo Bookmark và từ khóa tìm thấy chính xác -> xóa vĩnh viễn thói quen `Đọc sách` -> bài Nhật ký vẫn còn nguyên nội dung kèm nhãn tên lưu trữ `Đọc sách`.
5. **Bộ đếm thời gian -> Tiến độ thói quen (`FR-10`):** Chạy phiên Đếm ngược gắn thói quen `Thiền (phút)` -> kết thúc phiên -> `timer_sessions` và `habit_entries` đồng thời được tạo trong 1 transaction.
6. **Theo dõi từ bỏ & Tái phạm (`FR-11`):** Tạo mục tiêu từ bỏ bắt đầu cách đây 2 ngày -> xác minh mốc `1 ngày` & `2 ngày` đạt, mốc kế tiếp `3 ngày` -> xác nhận ghi nhận tái phạm -> đồng hồ đặt lại về `0` và bản ghi chuỗi `2 ngày` cũ vẫn hiển thị nguyên vẹn trong lịch sử + kỷ lục chuỗi dài nhất.
