# Tài Liệu Cơ Sở Dữ Liệu — HelloHabit Clone

> **Hệ quản trị:** PostgreSQL 16 (`asyncpg` + SQLAlchemy 2.x Async)  
> **Công cụ di chuyển lược đồ (Migrations):** Alembic (`backend/alembic/`)  
> **Đặc tả chi tiết bảng & cột:** [specs/001-hellohabit-clone/data-model.md](../specs/001-hellohabit-clone/data-model.md)

---

## 1. Sơ Đồ Thực Thể – Mối Quan Hệ (ERD)

```mermaid
erDiagram
    users ||--|| user_preferences : "has 1:1"
    users ||--o{ refresh_tokens : "owns"
    users ||--o{ password_reset_tokens : "requests"
    users ||--o{ habit_categories : "defines"
    users ||--o{ habits : "tracks"
    habit_categories ||--o{ habits : "groups"
    habits ||--o{ habit_reminders : "schedules"
    habits ||--o{ habit_entries : "logs"
    habits ||--o{ goals : "feeds"
    users ||--o{ goals : "sets"
    users ||--o{ task_lists : "organizes"
    task_lists ||--o{ tasks : "contains"
    task_recurrences ||--o{ tasks : "generates"
    users ||--o{ tasks : "owns"
    users ||--o{ task_recurrences : "defines"
    users ||--o{ journal_entries : "writes"
    journal_entries ||--o{ journal_entry_habits : "links"
    habits ||--o{ journal_entry_habits : "referenced_by"
    users ||--o{ journal_labels : "creates"
    journal_entries ||--o{ journal_entry_labels : "tagged"
    journal_labels ||--o{ journal_entry_labels : "tags"
    users ||--o{ timer_sessions : "records"
    habits ||--o{ timer_sessions : "focus_habit"
    users ||--o{ quit_trackers : "quits"
    quit_trackers ||--o{ quit_relapses : "history"
    users ||--o{ notifications : "receives"
```

---

## 2. Danh Mục 19 Bảng & Ràng Buộc Toàn Vẹn Quan Trọng

| Nhóm | Bảng | Ràng buộc & Chỉ mục cốt lõi |
|---|---|---|
| **Xác thực & Hồ sơ** | `users`, `user_preferences`, `refresh_tokens`, `password_reset_tokens` | Unique `LOWER(email)` trên `users`; `token_hash` unique trên `refresh_tokens`; `user_id` FK `ON DELETE CASCADE`. |
| **Thói quen** | `habit_categories`, `habits`, `habit_reminders`, `habit_entries` | Partial Unique Index `uq_habit_entries_binary_day` (ngăn hoàn thành trùng cho thói quen nhị phân trong cùng 1 ngày); Partial Unique Index `uq_habit_entries_skipped_day` (1 lần bỏ qua/ngày); `uq_habit_entries_idempotency` (chống double-submit); Index `(habit_id, entry_date)`. |
| **Công việc** | `task_lists`, `task_recurrences`, `tasks` | Partial Unique Index `uq_tasks_recurrence_occurrence` `(recurrence_id, due_date)` đảm bảo tác vụ lặp không bao giờ sinh trùng 2 lần cho cùng ngày; Index `(user_id, status, due_date)`. |
| **Mục tiêu** | `goals` | Gắn tùy chọn `habit_id` (`ON DELETE SET NULL`), tự động tổng hợp tiến độ theo kỳ (`daily`/`weekly`/`monthly`/`yearly`). |
| **Nhật ký** | `journal_entries`, `journal_entry_habits`, `journal_labels`, `journal_entry_labels` | Lưu snapshot `habit_name_snapshot` & `habit_color_snapshot` để **xóa thói quen không làm mất bài nhật ký**; GIN Full-Text Search index trên nội dung văn bản thuần. |
| **Đếm giờ & Từ bỏ** | `timer_sessions`, `quit_trackers`, `quit_relapses` | `quit_relapses` bất biến (append-only) lưu toàn bộ `streak_duration_sec` cũ trước mỗi lần đặt lại; `timer_sessions` gắn tùy chọn `habit_entry_id`. |
| **Thông báo** | `notifications` | Index `(user_id, read_at, created_at)` tối ưu truy vấn đếm chưa đọc. |

---

## 3. Quy Tắc Xử Lý Múi Giờ & Giao Dịch ACID

1. **Chuẩn lưu trữ thời gian:**
   - Mọi cột thời điểm (`created_at`, `logged_at`, `completed_at`, `quit_start_at`, `relapsed_at`) lưu `TIMESTAMP WITH TIME ZONE` ở **UTC**.
   - Mọi cột ngày nghiệp vụ (`entry_date`, `start_date`, `due_date`, `end_date`) lưu kiểu **`DATE` thuần theo múi giờ IANA của người dùng tại thời điểm ghi nhận** — nhờ đó đổi múi giờ sau này không làm dịch chuyển lịch sử quá khứ.
2. **Ranh giới giao dịch ACID bắt buộc:**
   - **Đăng ký tài khoản:** Tạo `users` + `user_preferences` + danh mục & danh sách tác vụ mặc định trong 1 transaction.
   - **Hoàn thành tác vụ lặp:** Đánh dấu `tasks.status = 'completed'` và sinh bản ghi lặp kế tiếp (hoặc bỏ qua an toàn nếu đã tồn tại qua unique constraint) trong 1 transaction.
   - **Lưu phiên Bộ đếm giờ gắn thói quen:** Chèn `timer_sessions` + chèn `habit_entries` tương ứng trong cùng 1 transaction.
   - **Ghi nhận tái phát Quit Tracker:** Chèn `quit_relapses` + cập nhật `longest_streak_sec` & `quit_start_at` trong cùng 1 transaction.

---

## 4. Chuỗi Alembic Migrations (`backend/alembic/versions/`)

| Revision | Phụ thuộc | Nội dung thay đổi |
|---|---|---|
| `0001_auth_and_preferences` | `base` | `users`, `user_preferences`, `refresh_tokens`, `password_reset_tokens` |
| `0002_habits_core` | `0001` | `habit_categories`, `habits`, `habit_reminders` |
| `0003_habit_entries` | `0002` | `habit_entries` + các Partial Unique Indexes chống trùng lặp & idempotency |
| `0004_tasks_core` | `0003` | `task_lists`, `tasks` |
| `0005_task_recurrences` | `0004` | `task_recurrences`, cột `end_date`, `uq_tasks_recurrence_occurrence` |
| `0006_advanced_modules` | `0005` | `goals`, `journal_*` (kèm GIN FTS), `timer_sessions`, `quit_trackers`, `quit_relapses`, `notifications` |

### Lệnh vận hành Migration an toàn
```bash
# Kiểm tra bản revision hiện tại
alembic current

# Kiểm tra SQL sẽ chạy trước khi áp dụng lên Production (Dry-Run)
alembic upgrade head --sql

# Chạy nâng cấp thực tế trong Docker Production
docker compose -f docker-compose.prod.yml --env-file .env.production run --rm migrate
```

---

## 5. Kết Nối Pooling, Lưu Trữ Bền Vững & Sao Lưu

- **Connection Pool (`backend/app/db/session.py`):** Dùng `pool_pre_ping=True` (tự động phát hiện và thay kết nối chết sau khi PostgreSQL restart), mặc định `DB_POOL_SIZE=10`, `DB_MAX_OVERFLOW=20` ở Production (tổng tối đa `30` kết nối/worker; với `2` workers tối đa `60` kết nối, nằm an toàn dưới giới hạn `max_connections=100` mặc định của PostgreSQL).
- **Persistent Volume:** Volume `postgres_prod_data` gắn vào `/var/lib/postgresql/data` (`PGDATA=/var/lib/postgresql/data/pgdata`), giữ nguyên dữ liệu khi dừng/xóa/tạo lại container.
- **Sao lưu & Khôi phục:** Dùng `pg_dump` định kỳ hằng ngày và trước mọi lần chạy migration (xem chi tiết lệnh tại [docs/deployment.md](deployment.md#6-quy-trình-cập-nhật-phiên-bản-mới--rollback-an-toàn)).
