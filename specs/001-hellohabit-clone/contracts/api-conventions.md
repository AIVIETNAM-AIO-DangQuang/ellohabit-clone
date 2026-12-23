# API Design Conventions & Contracts Guide: HelloHabit Clone (`/api/v1`)

**Branch**: `001-hellohabit-clone` | **Protocol**: REST over HTTPS (JSON UTF-8) | **OpenAPI Spec**: [openapi-v1.yaml](./openapi-v1.yaml)

---

## 1. Quy Ước URL & Phiên Bản
- Toàn bộ endpoint bắt đầu với tiền tố phiên bản: `/api/v1/...`.
- Tên tài nguyên dùng **danh từ số nhiều, kebab-case**: `/habits`, `/habit-categories`, `/task-lists`, `/quit-trackers`, `/timer/sessions`, `/journal/entries`.
- Endpoint kiểm tra sức khỏe (công khai): `GET /api/v1/health`.

---

## 2. Phong Bì Phản Hồi Nhất Quán (Standard Response Envelope)

### Thành công — Đối tượng đơn lẻ
```json
{
  "data": { "id": "0194...", "name": "Uống nước" },
  "meta": { "request_id": "req_9f2a..." }
}
```

### Thành công — Danh sách có phân trang
```json
{
  "data": [ ... ],
  "meta": {
    "request_id": "req_9f2a...",
    "pagination": {
      "limit": 20,
      "next_cursor": "eyJlbnRyeV9hdCI6IjIwMjYtMTItMjNUMDQ6MjA6MDBaIn0=",
      "has_more": true
    }
  }
}
```

### Lỗi nhất quán (Error Envelope)
```json
{
  "error": {
    "code": "HABIT_ALREADY_COMPLETED_TODAY",
    "message": "Thói quen này đã được đánh dấu hoàn thành trong ngày đã chọn.",
    "details": [
      { "field": "entry_date", "reason": "duplicate_binary_completion" }
    ],
    "request_id": "req_9f2a..."
  }
}
```

---

## 3. Bảng Mã Lỗi Chuẩn & Mã HTTP Tương Ứng

| HTTP Status | Mã lỗi chuẩn (`error.code`) | Ngữ cảnh sử dụng |
|---|---|---|
| `400` | `BAD_REQUEST` / `INVALID_DATE_RANGE` | Tham số truy vấn sai cú pháp, `start_date > end_date` |
| `401` | `UNAUTHENTICATED` / `SESSION_EXPIRED` / `INVALID_CREDENTIALS` | Chưa đăng nhập, token hết hạn/thu hồi, sai email/mật khẩu |
| `403` | `CSRF_VALIDATION_FAILED` / `FORBIDDEN` | Sai kiểm tra `Origin`/CSRF hoặc hành động bị cấm |
| `404` | `RESOURCE_NOT_FOUND` | Không tìm thấy tài nguyên hoặc tài nguyên thuộc người dùng khác (không lộ IDOR) |
| `409` | `EMAIL_ALREADY_EXISTS` / `DUPLICATE_NAME` / `HABIT_ALREADY_COMPLETED_TODAY` / `IDEMPOTENCY_CONFLICT` | Trùng email, trùng tên danh sách/danh mục, ghi lượt 2 cho thói quen nhị phân |
| `422` | `VALIDATION_ERROR` / `DATE_BEFORE_START_DATE` / `FUTURE_DATE_NOT_ALLOWED` | Lỗi kiểm chứng Pydantic (kèm `details[]` theo từng trường), chấm ngày tương lai hoặc trước `start_date` |
| `429` | `RATE_LIMIT_EXCEEDED` | Vượt ngưỡng gọi trên `/auth/login`, `/auth/register`, `/auth/password-reset/*` (kèm header `Retry-After`) |
| `500` | `INTERNAL_SERVER_ERROR` | Lỗi ngoài dự kiến (không bao giờ lộ stack trace cho client; ghi log cấu trúc kèm `request_id`) |

---

## 4. Xác Thực, Chống Trùng Lặp & Giới Hạn Tần Suất

- **Xác thực:** Cookie `HttpOnly`, `Secure`, `SameSite=Lax` (`hh_access_token` 15 phút + `hh_refresh_token` 14 ngày). Frontend gửi kèm `credentials: "include"`.
- **Chống lặp mạng (Idempotency):** Header tùy chọn `Idempotency-Key: <uuid>` hỗ trợ trên các endpoint tạo mới có rủi ro double-click (`POST /habits/{id}/entries`, `POST /timer/sessions`, `POST /quit-trackers/{id}/relapses`). Nếu nhận lại đúng khóa trong cùng người dùng -> trả về kết quả bản ghi đã tạo thay vì tạo trùng.
- **Rate Limiting mặc định:**
  - `POST /api/v1/auth/login`: tối đa `10` lần / `15 phút` / (IP + email chuẩn hóa).
  - `POST /api/v1/auth/register`: tối đa `5` lần / `1 giờ` / IP.
  - `POST /api/v1/auth/password-reset/request`: tối đa `5` lần / `1 giờ` / (IP + email).
  - Các endpoint mutation chung: `120` lần / `1 phút` / user.
