# Tài Liệu API — HelloHabit Clone (`/api/v1`)

> **Đặc tả OpenAPI 3.1 chi tiết:** [specs/001-hellohabit-clone/contracts/openapi-v1.yaml](../specs/001-hellohabit-clone/contracts/openapi-v1.yaml)  
> **Swagger UI (chỉ bật ở `development` / `test`):** `http://localhost:8000/docs` *(tự động vô hiệu hóa ở `production`)*

---

## 1. Quy Ước Chung

### Base URL
- **Development:** `http://localhost:8000/api/v1`
- **Production:** `https://<APP_DOMAIN>/api/v1`

### Xác Thực & Bảo Mật Cookie / CSRF
- Xác thực sử dụng cặp cookie `HttpOnly`:
  - `hh_access_token` (`Path=/`, sống `15` phút)
  - `hh_refresh_token` (`Path=/api/v1/auth`, sống `14` ngày, xoay vòng mỗi lần refresh)
- Ở `production`: bắt buộc `Secure=true`, `SameSite=Lax` (khuyến nghị đặt frontend và backend chung tên miền qua Caddy/Nginx).
- Mọi yêu cầu `POST`, `PUT`, `PATCH`, `DELETE` có gửi cookie đều phải vượt qua kiểm tra `Origin` / `Referer` khớp danh sách `CORS_ORIGINS`.

### Phong Bì Phản Hồi Chuẩn (Response Envelopes)

**Thành công (`2xx`):**
```json
{
  "data": { "...": "..." },
  "meta": {
    "request_id": "req_a1b2c3d4e5f6",
    "pagination": {
      "limit": 20,
      "next_cursor": null,
      "has_more": false
    }
  }
}
```

**Lỗi (`4xx` / `5xx`):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu đầu vào không hợp lệ.",
    "details": [{ "field": "email", "reason": "value is not a valid email address" }],
    "request_id": "req_a1b2c3d4e5f6"
  }
}
```

### Idempotency & Giới Hạn Tần Suất (Rate Limiting)
- Các điểm cuối ghi nhận hành động lặp nhanh (`POST /habits/{id}/entries`) hỗ trợ header tùy chọn `Idempotency-Key` để chống gửi trùng khi mạng chập chờn.
- Các điểm cuối nhạy cảm (`/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`) áp dụng Rate Limiting trả `429 RATE_LIMIT_EXCEEDED` kèm header `Retry-After`.

---

## 2. Danh Mục Điểm Cuối (Endpoints Reference)

### 2.1 Health Checks (Công khai)
| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/v1/health` | Liveness probe — trả `200 OK` kèm tên dịch vụ, phiên bản và môi trường. |
| `GET` | `/api/v1/health/ready` | Readiness probe — kiểm tra kết nối thật tới PostgreSQL (`SELECT 1`) và Redis (`PING`); trả `200` khi sẵn sàng hoặc `503` khi suy giảm. |

*(Ngoài ra Frontend cung cấp `GET /api/health` trả `200 OK` cho container & load balancer.)*

### 2.2 Xác Thực (`Auth`)
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Đăng ký tài khoản mới + khởi tạo tùy chọn & danh mục mặc định. |
| `POST` | `/api/v1/auth/login` | Public | Đăng nhập bằng email & mật khẩu, thiết lập cookie phiên. |
| `POST` | `/api/v1/auth/refresh` | Refresh Cookie | Xoay vòng refresh token & cấp mới access token. |
| `POST` | `/api/v1/auth/logout` | Cookie | Thu hồi phiên hiện tại và xóa cookie. |
| `GET` | `/api/v1/auth/me` | Required | Lấy hồ sơ người dùng & `preferences` hiện tại. |
| `POST` | `/api/v1/auth/forgot-password` | Public | Gửi token đặt lại mật khẩu qua email (ẩn sự tồn tại email). |
| `POST` | `/api/v1/auth/reset-password` | Public | Đặt mật khẩu mới bằng token hợp lệ & thu hồi toàn bộ phiên cũ. |

### 2.3 Bảng Điều Khiển (`Dashboard`)
| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/v1/dashboard?date=YYYY-MM-DD&list_id=&search=` | Tổng hợp 1 request duy nhất cho ngày chọn: lời chào, tóm tắt tiến độ ngày, chuỗi hiện tại, biểu đồ tuần, thói quen ngày/khác, tác vụ, lời nhắc sắp tới, hoạt động gần đây. |

### 2.4 Thói Quen & Theo Dõi (`Habits` & `Analytics`)
| Method | Endpoint | Mô tả |
|---|---|---|
| `GET / POST` | `/api/v1/habit-categories` | Liệt kê / tạo danh mục thói quen. |
| `PATCH / DELETE` | `/api/v1/habit-categories/{category_id}` | Sửa / xóa danh mục. |
| `GET / POST` | `/api/v1/habits` | Liệt kê (lọc `archived`, `category_id`) / tạo thói quen kèm lịch & lời nhắc. |
| `GET / PATCH / DELETE` | `/api/v1/habits/{habit_id}` | Xem chi tiết / cập nhật / xóa thói quen. |
| `POST` | `/api/v1/habits/{habit_id}/archive` & `/unarchive` | Lưu trữ / khôi phục thói quen (bảo toàn lịch sử & chuỗi). |
| `POST / PATCH / DELETE` | `/api/v1/habits/{habit_id}/reminders[/{reminder_id}]` | Quản lý lời nhắc theo giờ & thứ trong tuần. |
| `GET / POST` | `/api/v1/habits/{habit_id}/entries` | Xem lịch sử hoạt động (phân trang cursor) / ghi nhận tiến độ (`logged` / `skipped`). |
| `PATCH / DELETE` | `/api/v1/habits/{habit_id}/entries/{entry_id}` | Sửa / xóa mục hoạt động lịch sử & tự tính lại chuỗi. |
| `GET` | `/api/v1/analytics/habits/{habit_id}?timeframe=all\|year\|month\|week\|day&anchor_date=` | Thống kê chi tiết thói quen, biểu đồ, kỷ lục cá nhân & danh sách chuỗi. |
| `GET` | `/api/v1/analytics/reports?view=week\|month\|year&anchor_date=&category_id=` | Báo cáo tổng hợp bản đồ nhiệt (heatmap) cho toàn bộ thói quen. |

### 2.5 Công Việc & Lịch (`Tasks` & `Calendar`)
| Method | Endpoint | Mô tả |
|---|---|---|
| `GET / POST / PATCH / DELETE` | `/api/v1/task-lists[/{list_id}]` | Quản lý danh sách công việc tùy chỉnh. |
| `GET / POST` | `/api/v1/tasks` | Liệt kê (lọc `status`, `priority`, `list_id`, `search`, phân trang cursor) / tạo tác vụ (hỗ trợ lặp lại & nhiều ngày). |
| `GET / PATCH / DELETE` | `/api/v1/tasks/{task_id}` | Xem / sửa / xóa tác vụ (hỗ trợ `scope=this_only\|this_and_future` cho tác vụ lặp). |
| `POST` | `/api/v1/tasks/{task_id}/complete` & `/reopen` | Hoàn thành (tự sinh lần lặp kế tiếp trong ACID transaction) / mở lại tác vụ. |
| `GET` | `/api/v1/calendar?view=day\|week\|month&anchor_date=&include_completed=` | Tổng hợp sự kiện thói quen & tác vụ theo ngày/tuần/tháng chuẩn múi giờ người dùng. |

### 2.6 Mô-đun Nâng Cao (`Goals`, `Journal`, `Timer`, `Quit Tracker`, `Settings`, `Notifications`)
| Mô-đun | Endpoints chính |
|---|---|
| **Mục tiêu** | `GET / POST /api/v1/goals`, `PATCH / DELETE /api/v1/goals/{goal_id}` |
| **Nhật ký** | `GET / POST /api/v1/journal`, `PATCH / DELETE /api/v1/journal/{id}`, `POST /api/v1/journal/{id}/bookmark`, `GET / POST /api/v1/journal/labels` |
| **Bộ đếm giờ** | `GET / POST /api/v1/timer/sessions`, `DELETE /api/v1/timer/sessions/{id}` *(ACID log sang thói quen khi `log_to_habit=true`)* |
| **Theo dõi từ bỏ** | `GET / POST /api/v1/quit-trackers`, `PATCH / DELETE /api/v1/quit-trackers/{id}`, `POST /api/v1/quit-trackers/{id}/relapses` |
| **Cài đặt** | `PATCH /api/v1/settings/profile`, `PATCH /api/v1/settings/preferences`, `POST /api/v1/settings/password`, `DELETE /api/v1/settings/account` |
| **Thông báo** | `GET /api/v1/notifications`, `POST /api/v1/notifications/{id}/read`, `POST /api/v1/notifications/read-all` |

---

## 3. Ví Dụ Kiểm Thử Nhanh Bằng `curl`

```bash
# Kiểm tra readiness
curl -s https://app.example.com/api/v1/health/ready | jq

# Đăng nhập và lưu cookie vào file tạm
curl -i -c cookies.txt -X POST https://app.example.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "Origin: https://app.example.com" \
  -d '{"email":"user@example.com","password":"StrongPassword123"}'

# Lấy Dashboard hôm nay bằng cookie phiên
curl -s -b cookies.txt "https://app.example.com/api/v1/dashboard?date=2026-12-23" | jq
```
