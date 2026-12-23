# Database Architecture & Data Model: HelloHabit Clone

**Branch**: `001-hellohabit-clone` | **Date**: 2026-12-23 | **DBMS**: PostgreSQL 16+ (SQLAlchemy 2.x Async + Alembic)

---

## 1. Sơ Đồ Thực Thể - Mối Quan Hệ (ERD)

```mermaid
erDiagram
    users ||--|| user_preferences : "has 1:1"
    users ||--o{ refresh_tokens : "owns"
    users ||--o{ password_reset_tokens : "requests"
    users ||--o{ habit_categories : "defines"
    users ||--o{ habits : "owns"
    users ||--o{ habit_entries : "logs"
    users ||--o{ goals : "sets"
    users ||--o{ task_lists : "organizes"
    users ||--o{ task_recurrences : "defines"
    users ||--o{ tasks : "owns"
    users ||--o{ journal_entries : "writes"
    users ||--o{ journal_labels : "creates"
    users ||--o{ timer_sessions : "records"
    users ||--o{ quit_trackers : "tracks"
    users ||--o{ notifications : "receives"

    habit_categories ||--o{ habits : "categorizes"
    habits ||--o{ habit_reminders : "schedules"
    habits ||--o{ habit_entries : "has logs"
    habits ||--o{ goals : "has period goals"
    habits ||--o{ timer_sessions : "focused by (SET NULL)"
    habits ||--o{ journal_entry_habits : "linked in (SET NULL)"

    task_lists ||--o{ tasks : "contains"
    task_recurrences ||--o{ tasks : "generates"

    journal_entries ||--o{ journal_entry_habits : "references"
    journal_entries ||--o{ journal_entry_labels : "tagged with"
    journal_labels ||--o{ journal_entry_labels : "applied to"

    habit_entries |o--o| timer_sessions : "created from"
    quit_trackers ||--o{ quit_relapses : "records history"

    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar display_name
        varchar avatar_url
        timestamptz created_at
        timestamptz updated_at
    }

    user_preferences {
        uuid user_id PK,FK
        varchar theme
        varchar week_starts_on
        varchar timezone
        varchar default_timer_mode
        boolean notifications_enabled
        boolean habit_reminders_enabled
        boolean quit_milestones_enabled
        boolean timer_alerts_enabled
        timestamptz updated_at
    }

    habit_categories {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar icon
        varchar color
        boolean is_system
        int sort_order
    }

    habits {
        uuid id PK
        uuid user_id FK
        uuid category_id FK
        varchar name
        text description
        varchar icon
        varchar color
        varchar tracking_type
        varchar goal_direction
        numeric target_value
        varchar unit
        numeric increment_step
        varchar goal_period
        varchar frequency_type
        smallint_arr schedule_weekdays
        smallint schedule_days_per_week
        int custom_interval_days
        date start_date
        timestamptz archived_at
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    habit_reminders {
        uuid id PK
        uuid habit_id FK
        uuid user_id FK
        time reminder_time
        smallint_arr weekdays
        boolean enabled
    }

    habit_entries {
        uuid id PK
        uuid habit_id FK
        uuid user_id FK
        date entry_date
        timestamptz logged_at
        numeric amount
        varchar status
        varchar source
        boolean is_binary_habit
        varchar idempotency_key
        text note
        timestamptz created_at
        timestamptz updated_at
    }

    goals {
        uuid id PK
        uuid user_id FK
        uuid habit_id FK
        varchar title
        varchar period
        varchar direction
        numeric target_value
        varchar unit
        date effective_from
        date effective_to
        boolean is_active
    }

    task_lists {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar icon
        varchar color
        boolean is_default
        int sort_order
    }

    task_recurrences {
        uuid id PK
        uuid user_id FK
        varchar recurrence_type
        int interval_value
        smallint_arr weekdays
        smallint day_of_month
        varchar end_type
        date end_date
        int max_occurrences
        int occurrences_generated
        date anchor_date
        boolean is_active
    }

    tasks {
        uuid id PK
        uuid user_id FK
        uuid task_list_id FK
        uuid recurrence_id FK
        varchar title
        text description
        varchar category
        varchar color
        varchar priority
        date due_date
        time due_time
        time end_time
        date occurrence_date
        varchar status
        timestamptz completed_at
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    journal_entries {
        uuid id PK
        uuid user_id FK
        jsonb content_rich
        text content_plain
        timestamptz entry_at
        boolean is_bookmarked
        timestamptz created_at
        timestamptz updated_at
    }

    journal_entry_habits {
        uuid id PK
        uuid journal_entry_id FK
        uuid habit_id FK
        varchar habit_name_snapshot
        varchar habit_color_snapshot
        numeric amount_snapshot
        varchar unit_snapshot
    }

    journal_labels {
        uuid id PK
        uuid user_id FK
        varchar name
        varchar color
    }

    journal_entry_labels {
        uuid journal_entry_id PK,FK
        uuid label_id PK,FK
    }

    timer_sessions {
        uuid id PK
        uuid user_id FK
        uuid focus_habit_id FK
        varchar habit_name_snapshot
        uuid habit_entry_id FK
        varchar mode
        int target_duration_sec
        int elapsed_sec
        jsonb events_json
        timestamptz started_at
        timestamptz ended_at
    }

    quit_trackers {
        uuid id PK
        uuid user_id FK
        varchar name
        text reason
        varchar icon
        varchar color
        timestamptz quit_start_at
        boolean milestone_notifications_enabled
        int longest_streak_sec
        timestamptz archived_at
        timestamptz created_at
        timestamptz updated_at
    }

    quit_relapses {
        uuid id PK
        uuid quit_tracker_id FK
        uuid user_id FK
        timestamptz previous_start_at
        timestamptz relapsed_at
        int streak_duration_sec
        text note
        timestamptz created_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        varchar type
        varchar reference_type
        uuid reference_id
        varchar title
        text body
        timestamptz scheduled_for
        timestamptz delivered_at
        timestamptz read_at
        timestamptz created_at
    }
```

---

## 2. Quy Tắc Thiết Kế Lược Đồ Cốt Lõi (Cross-Cutting Schema Rules)

1. **Cô lập dữ liệu người dùng (Strict Tenant Isolation):**
   - Mọi bảng nghiệp vụ đều mang cột `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`.
   - Mọi chỉ mục truy vấn chính đều đặt `user_id` làm cột dẫn đầu `(user_id, ...)` để vừa tối ưu tốc độ vừa ngăn lỗi truy vấn chéo người dùng.
2. **Định danh & Thời gian:**
   - Toàn bộ khóa chính dùng `UUID` (`gen_random_uuid()` / UUIDv7 sắp xếp tốt cho B-Tree).
   - Thời điểm tuyệt đối dùng `TIMESTAMPTZ` (luôn lưu UTC).
   - Ngày lịch nghiệp vụ (`entry_date`, `start_date`, `due_date`) dùng `DATE` theo múi giờ người dùng tại thời điểm tạo (`DEC-05`).
3. **Ngăn chặn bản ghi hoàn thành trùng lặp ở tầng cơ sở dữ liệu:**
   - **Thói quen nhị phân (`FR-04.5`):** Partial Unique Index:
     `CREATE UNIQUE INDEX uq_habit_entries_binary_day ON habit_entries (habit_id, entry_date) WHERE is_binary_habit = TRUE AND status = 'logged';`
   - **Chống lặp mạng (Idempotency — `BR-04.6`):** Partial Unique Index:
     `CREATE UNIQUE INDEX uq_habit_entries_idempotency ON habit_entries (user_id, idempotency_key) WHERE idempotency_key IS NOT NULL;`
   - **Tác vụ lặp cùng ngày trong cùng chuỗi:** Partial Unique Index:
     `CREATE UNIQUE INDEX uq_tasks_recurrence_occurrence ON tasks (recurrence_id, occurrence_date) WHERE recurrence_id IS NOT NULL AND occurrence_date IS NOT NULL;`

---

## 3. Đặc Tả Chi Tiết Từng Bảng, Ràng Buộc & Chỉ Mục

### 3.1 Nhóm Xác Thực & Tùy Chọn (`users`, `user_preferences`, `refresh_tokens`, `password_reset_tokens`)
- **`users`**:
  - `email`: `VARCHAR(254) NOT NULL` — Unique Index trên `LOWER(email)` để chống đăng ký trùng khác hoa/thường (`BR-01.1`).
  - `password_hash`: `VARCHAR(255) NOT NULL` (Argon2id).
  - `display_name`: `VARCHAR(80) NOT NULL CHECK (LENGTH(TRIM(display_name)) >= 1)`.
- **`user_preferences`**:
  - `user_id`: `UUID PK REFERENCES users(id) ON DELETE CASCADE`.
  - `theme`: `CHECK (theme IN ('system', 'light', 'dark')) DEFAULT 'system'`.
  - `week_starts_on`: `CHECK (week_starts_on IN ('monday', 'sunday')) DEFAULT 'monday'`.
  - `timezone`: `VARCHAR(64) NOT NULL DEFAULT 'UTC'` (kiểm chứng theo chuẩn IANA ở tầng Pydantic).
  - `default_timer_mode`: `CHECK (default_timer_mode IN ('stopwatch', 'countdown')) DEFAULT 'countdown'`.
- **`refresh_tokens`**:
  - `id UUID PK`, `user_id FK`, `family_id UUID NOT NULL`, `token_hash CHAR(64) UNIQUE NOT NULL`, `expires_at TIMESTAMPTZ NOT NULL`, `revoked_at TIMESTAMPTZ NULL`, `created_at TIMESTAMPTZ`.
  - Index: `(user_id, revoked_at)`, `(family_id)`.
- **`password_reset_tokens`**:
  - `id UUID PK`, `user_id FK`, `token_hash CHAR(64) UNIQUE NOT NULL`, `expires_at TIMESTAMPTZ NOT NULL`, `used_at TIMESTAMPTZ NULL`, `created_at TIMESTAMPTZ`.
  - Index: `(user_id, expires_at)`.

### 3.2 Nhóm Thói Quen, Lịch Trình, Lịch Sử & Mục Tiêu (`habit_categories`, `habits`, `habit_reminders`, `habit_entries`, `goals`)
- **`habit_categories`**:
  - `UNIQUE (user_id, LOWER(name))` — mỗi người dùng không có 2 danh mục trùng tên.
- **`habits`** *(gộp lõi `HabitSchedule` theo `DEC-04`)*:
  - `tracking_type`: `CHECK (tracking_type IN ('binary', 'count'))`.
  - `goal_direction`: `CHECK (goal_direction IN ('positive', 'reduce'))`.
  - `target_value`: `NUMERIC(12, 2) NOT NULL CHECK (target_value > 0 AND target_value <= 1000000)`.
  - `increment_step`: `NUMERIC(12, 2) NOT NULL DEFAULT 1 CHECK (increment_step > 0)`.
  - `goal_period`: `CHECK (goal_period IN ('daily', 'weekly', 'monthly', 'yearly'))`.
  - `frequency_type`: `CHECK (frequency_type IN ('every_day', 'specific_weekdays', 'days_per_week', 'custom_interval'))`.
  - `schedule_weekdays`: `SMALLINT[]` (`0=Mon..6=Sun`, kiểm chứng không rỗng khi `frequency_type = 'specific_weekdays'`).
  - `schedule_days_per_week`: `SMALLINT CHECK (schedule_days_per_week BETWEEN 1 AND 7)`.
  - `custom_interval_days`: `INT CHECK (custom_interval_days BETWEEN 2 AND 365)`.
  - `start_date`: `DATE NOT NULL`.
  - `archived_at`: `TIMESTAMPTZ NULL`.
  - Indexes: `(user_id, archived_at, sort_order)`.
- **`habit_reminders`**:
  - `habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE`, `user_id FK`, `reminder_time TIME NOT NULL`, `weekdays SMALLINT[] NOT NULL`, `enabled BOOLEAN DEFAULT TRUE`.
  - `UNIQUE (habit_id, reminder_time, weekdays)` chống trùng lời nhắc.
- **`habit_entries`**:
  - `amount`: `NUMERIC(12, 2) NOT NULL CHECK (amount >= 0 AND amount <= 1000000)` (`amount = 0` chỉ hợp lệ khi `status = 'skipped'`; `amount > 0` khi `status = 'logged'`).
  - `status`: `CHECK (status IN ('logged', 'skipped'))`.
  - `source`: `CHECK (source IN ('quick', 'manual', 'timer'))`.
  - `is_binary_habit`: `BOOLEAN NOT NULL` (đồng bộ từ `habits.tracking_type = 'binary'` trong service transaction để hỗ trợ Partial Unique Index trực tiếp ở DB).
  - Indexes:
    - `(user_id, entry_date DESC)` — truy vấn Dashboard & Calendar cực nhanh.
    - `(habit_id, entry_date DESC)` — tính chuỗi, biểu đồ và lịch sử thói quen.
    - `uq_habit_entries_binary_day` & `uq_habit_entries_idempotency` (như mục 2).
- **`goals`**:
  - Lưu mục tiêu theo kỳ (`daily | weekly | monthly | yearly`) gắn với `habit_id` (`ON DELETE CASCADE`) hoặc mục tiêu độc lập (`habit_id NULL`).
  - Lưu `effective_from DATE NOT NULL`, `effective_to DATE NULL`, `is_active BOOLEAN NOT NULL DEFAULT TRUE`.
  - Khi người dùng đổi `target_value` của thói quen sang mức mới vào ngày `D`, mục tiêu cũ đóng lại (`effective_to = D - 1`, `is_active = FALSE`) và tạo bản ghi mục tiêu mới (`effective_from = D`, `is_active = TRUE`) — bảo toàn hoàn toàn độ chính xác lịch sử kỳ cũ (`BR-05.4`).
  - Index: `(user_id, is_active, period)`, `(habit_id, effective_from DESC)`.

### 3.3 Nhóm Tác Vụ & Lặp Lại (`task_lists`, `task_recurrences`, `tasks`)
- **`task_lists`**:
  - `UNIQUE (user_id, LOWER(name))`.
  - Partial Unique Index: `CREATE UNIQUE INDEX uq_task_lists_default ON task_lists (user_id) WHERE is_default = TRUE;` (đảm bảo mỗi người dùng có đúng 1 danh sách `Mặc định`).
- **`task_recurrences`**:
  - `recurrence_type`: `CHECK (recurrence_type IN ('daily', 'weekly', 'monthly', 'yearly', 'custom_interval', 'custom_weekdays'))`.
  - `interval_value`: `INT NOT NULL DEFAULT 1 CHECK (interval_value >= 1 AND interval_value <= 365)`.
  - `weekdays`: `SMALLINT[] NULL`, `day_of_month`: `SMALLINT CHECK (day_of_month BETWEEN 1 AND 31)`.
  - `end_type`: `CHECK (end_type IN ('never', 'on_date', 'after_count')) DEFAULT 'never'`.
  - `anchor_date`: `DATE NOT NULL` (mốc tính lịch gốc cố định).
- **`tasks`**:
  - `task_list_id`: `UUID NOT NULL REFERENCES task_lists(id) ON DELETE RESTRICT` (service chuyển tác vụ về danh sách mặc định trong cùng transaction trước khi xóa danh sách tùy chỉnh — `BR-07.1`).
  - `recurrence_id`: `UUID NULL REFERENCES task_recurrences(id) ON DELETE SET NULL`.
  - `priority`: `CHECK (priority IN ('none', 'low', 'medium', 'high')) DEFAULT 'none'`.
  - `status`: `CHECK (status IN ('pending', 'completed', 'wont_do')) DEFAULT 'pending'`.
  - `CHECK (end_time IS NULL OR (due_time IS NOT NULL AND end_time > due_time))`.
  - Indexes:
    - `(user_id, due_date, status)` — Dashboard hôm nay, tác vụ quá hạn và Calendar.
    - `(user_id, task_list_id, status, sort_order)` — lọc theo danh sách tùy chỉnh.
    - `uq_tasks_recurrence_occurrence`.

### 3.4 Nhóm Nhật Ký (`journal_entries`, `journal_entry_habits`, `journal_labels`, `journal_entry_labels`)
- **`journal_entries`**:
  - `content_rich`: `JSONB NOT NULL` (cây tài liệu Rich Text đã làm sạch bằng allowlist ở Backend).
  - `content_plain`: `TEXT NOT NULL CHECK (LENGTH(TRIM(content_plain)) >= 1)` (bản text thuần trích xuất từ `content_rich` phục vụ tìm kiếm toàn văn).
  - Indexes:
    - `(user_id, entry_at DESC)` — phân trang dòng thời gian.
    - `(user_id, is_bookmarked, entry_at DESC) WHERE is_bookmarked = TRUE` — lọc Bookmark tức thì.
    - `GIN (to_tsvector('simple', content_plain))` — tìm kiếm toàn văn tiếng Việt/Anh nhanh dưới `1s`.
- **`journal_entry_habits`**:
  - `habit_id UUID NULL REFERENCES habits(id) ON DELETE SET NULL`.
  - `habit_name_snapshot VARCHAR(80) NOT NULL`, `habit_color_snapshot VARCHAR(32) NOT NULL` — bảo toàn hiển thị khi thói quen bị xóa (`BR-09.3`).
  - Index: `(journal_entry_id)`, `(habit_id)`.
- **`journal_labels`**: `UNIQUE (user_id, LOWER(name))`.

### 3.5 Nhóm Bộ Đếm Giờ, Từ Bỏ & Thông Báo (`timer_sessions`, `quit_trackers`, `quit_relapses`, `notifications`)
- **`timer_sessions`**:
  - `focus_habit_id`: `UUID NULL REFERENCES habits(id) ON DELETE SET NULL`.
  - `habit_name_snapshot`: `VARCHAR(80) NULL`.
  - `habit_entry_id`: `UUID NULL REFERENCES habit_entries(id) ON DELETE SET NULL`.
  - `mode`: `CHECK (mode IN ('stopwatch', 'countdown'))`.
  - `elapsed_sec`: `INT NOT NULL CHECK (elapsed_sec >= 1)`.
  - Index: `(user_id, started_at DESC)`, `(focus_habit_id, started_at DESC)`.
- **`quit_trackers`**:
  - `quit_start_at`: `TIMESTAMPTZ NOT NULL`.
  - `longest_streak_sec`: `INT NOT NULL DEFAULT 0 CHECK (longest_streak_sec >= 0)`.
  - Index: `(user_id, archived_at)`.
- **`quit_relapses`**:
  - `quit_tracker_id`: `UUID NOT NULL REFERENCES quit_trackers(id) ON DELETE CASCADE`.
  - `CHECK (relapsed_at >= previous_start_at AND streak_duration_sec >= 0)`.
  - Index: `(quit_tracker_id, relapsed_at DESC)`.
- **`notifications`**:
  - `type`: `CHECK (type IN ('habit_reminder', 'task_reminder', 'quit_milestone', 'timer_complete', 'system'))`.
  - Indexes: `(user_id, read_at, created_at DESC)`, `(scheduled_for) WHERE delivered_at IS NULL`.

---

## 4. Ma Trận Ranh Giới Giao Dịch Cơ Sở Dữ Liệu (ACID Transaction Boundaries)

| Thao tác nghiệp vụ | Các bảng bị ghi đồng thời | Mục đích của Transaction |
|---|---|---|
| **Đăng ký tài khoản (`FR-01`)** | `users`, `user_preferences`, `task_lists` (tạo `Mặc định`), `habit_categories` (seed mặc định), `refresh_tokens` | Đảm bảo tài khoản mới luôn có đủ cấu hình mặc định và danh sách mặc định nguyên tử |
| **Đặt lại mật khẩu (`FR-01`)** | `password_reset_tokens` (đánh dấu đã dùng), `users` (cập nhật hash), `refresh_tokens` (thu hồi tất cả phiên) | Không để lọt phiên cũ hoặc dùng lại mã khôi phục |
| **Cập nhật mục tiêu thói quen (`FR-03`/`FR-05`)** | `habits`, `goals` (đóng mốc cũ + mở mốc mới) | Bảo toàn lịch sử mục tiêu quá khứ không bị lệch |
| **Hoàn thành tác vụ lặp lại (`FR-07`)** | `tasks` (đánh dấu bản hiện tại `completed`), `task_recurrences` (tăng `occurrences_generated`), `tasks` (tạo bản thể kế tiếp) | Không mất chuỗi lặp và không tạo trùng nhờ `uq_tasks_recurrence_occurrence` |
| **Xóa danh sách tùy chỉnh (`FR-07`)** | `tasks` (chuyển `task_list_id` sang `Mặc định`), `task_lists` (xóa danh sách) | Đảm bảo không có tác vụ mồ côi (`BR-07.1`) |
| **Kết thúc phiên Timer gắn thói quen (`FR-10`)** | `habit_entries` (ghi tiến độ quy đổi), `timer_sessions` (lưu phiên + `habit_entry_id`) | Đồng nhất 100% giữa lịch sử tập trung và tiến độ thói quen |
| **Ghi nhận tái phạm Quit Tracker (`FR-11`)** | `quit_relapses` (lưu chuỗi cũ bất biến), `quit_trackers` (cập nhật `quit_start_at` mới + `longest_streak_sec`) | Không bao giờ mất lịch sử chuỗi cũ khi đặt lại đồng hồ |
| **Xóa thói quen vĩnh viễn (`FR-03`)** | `journal_entry_habits` & `timer_sessions` (đảm bảo snapshot đã có, `ON DELETE SET NULL`), `habits` (xóa kéo theo `habit_entries`, `habit_reminders`, `goals`) | Bảo toàn trọn vẹn bài Nhật ký & lịch sử Timer (`BR-03.2`) |
