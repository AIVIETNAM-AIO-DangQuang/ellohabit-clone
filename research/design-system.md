# Hệ Thống Thiết Kế Trực Quan (Visual Design System) — HelloHabit

> **Nguồn trích xuất:** Kiểm tra trực tiếp DOM/CSS trên `https://hellohabit.com/` và quan sát/đo đạc giao diện trực tiếp (Light & Dark Mode, Desktop & Mobile) trên `https://app.hellohabit.com/`.  
> **Triết lý thẩm mỹ:** **Minimalist Utility + Contextual Color**. Toàn bộ khung ứng dụng dùng bảng màu trung tính độ tương phản sắc nét (Đen tuyền, Trắng, Xám nhạt/đậm), bề mặt phẳng với viền mảnh `1px`, để màu sắc của từng thói quen và tác vụ trở thành ngôn ngữ thị giác dẫn hướng.

---

## 1. Màu Sắc (Colors)

### 1.1 Màu Thương Hiệu & Điểm Nhấn (Brand & Accent)

| Token đề xuất | Giá trị quan sát | Vị trí sử dụng thực tế |
|---|---|---|
| `--brand-primary` | `#5B6AC0` (`rgb(91, 106, 192)`) | Logo vòng tròn dấu tích, nút `Continue on Web`, nút `Bắt đầu`, nút `Tiếp theo` Onboarding, banner `HelloHabit Premium`, công tắc bật (Active Toggle), liên kết `Đăng nhập` |
| `--brand-primary-strong` | `#4F5FC4` | Trạng thái nhấn/tương tác đậm trên web app, tiêu đề nhấn trong onboarding |
| `--brand-ink-dark` | `#1E1E1E` (`rgb(30, 30, 30)`) | Nút CTA chính trong app (`Lưu thói quen`, `Tiếp theo`, `Bắt đầu` Timer, `Yêu cầu hỗ trợ`), FAB `+`, nút tải Android/iOS, đồng hồ Stopwatch pill |
| `--brand-rating-gold` | `#F5CB00` (`rgb(245, 203, 0)`) | 5 ngôi sao đánh giá `4.8 Stars` trên landing page |
| `--accent-coral` | `#E8463A` | Checkmark stat card, ưu tiên Cao (High Priority flag), mục tiêu cảnh báo |
| `--accent-orange` | `#EB710E` | Checkmark stat card, biểu tượng ngọn lửa chuỗi đang hoạt động (`🔥`), ưu tiên Trung bình |
| `--accent-emerald` | `#43A383` | Checkmark stat card, trạng thái hoàn thành tích cực |
| `--accent-violet` | `#764BDB` | Checkmark stat card, nhãn & biểu tượng chế độ hiển thị |

### 1.2 Bảng Màu Trung Tính — Chế Độ Sáng (Light Mode)

| Token đề xuất | Giá trị | Vai trò giao diện |
|---|---|---|
| `--surface-rail` | `#000000` | Thanh điều hướng dọc bên trái trên Desktop (`~80px`) — luôn đen tuyền để tạo tương phản kiến trúc |
| `--surface-rail-active` | `#1A1A1A` | Nền tab đang chọn trên thanh điều hướng trái |
| `--surface-gutter` | `#F4F4F4` | Hai dải lề ngoài cột nội dung trung tâm trên Desktop |
| `--surface-canvas-dashboard` | `#E8E8E8` / `#EFEFEF` | Nền khu vực chứa thẻ trên Dashboard (`#/track`) |
| `--surface-canvas-page` | `#FFFFFF` | Nền trang biểu mẫu, Lịch, Nhật ký, Bộ hẹn giờ, Cài đặt, Landing Page |
| `--surface-card` | `#FFFFFF` / `#FBFBFB` | Bề mặt thẻ Tác vụ, Thói quen, Modal, Ô nhập liệu |
| `--surface-subtle` | `#F0F0F0` / `#EDEDED` | Thẻ thống kê, pill chưa chọn trên dải ngày, nút phụ, thanh footer landing page |
| `--surface-secondary-btn` | `#CCCCCC` / `#DCDCDC` | Nút phụ (`Quay lại`, `Hủy`, `Vòng`, `Dừng`, nút footer landing) |
| `--border-subtle` | `#E5E5E5` | Viền mảnh `1px` của thẻ, đường kẻ lưới Lịch, đường phân cách hàng cài đặt |
| `--border-strong` | `#BDBDBD` | Viền nút chọn đang tập trung, khung nút vuông checkbox chưa tích |
| `--text-primary` | `#040404` / `#111111` | Chữ `Habit`, tiêu đề trang, tên tác vụ, số liệu chính |
| `--text-secondary` | `#6A6A6A` | Chữ `Hello`, phụ đề, mô tả mờ, nhãn phụ ngày trong tuần, copyright |
| `--text-on-dark` | `#F0F0F0` / `#FFFFFF` | Chữ trên nút đen `#1E1E1E`, nút thương hiệu `#5B6AC0`, icon active trên thanh trái |

### 1.3 Bảng Màu Trung Tính — Chế Độ Tối (Dark Mode — Đã xác minh trực tiếp)

| Token đề xuất | Giá trị | Vai trò giao diện |
|---|---|---|
| `--dark-surface-rail` | `#000000` | Thanh trái và 2 dải lề ngoài hòa thành nền đen tuyền `#000000` |
| `--dark-surface-canvas` | `#141414` / `#161616` | Nền cột nội dung trung tâm Dashboard và trang chi tiết |
| `--dark-surface-card` | `#242424` / `#262626` | Bề mặt thẻ Tác vụ, Thói quen, Thẻ mốc thời gian Quit |
| `--dark-surface-elevated` | `#2A2A2A` | Nút biểu tượng trên thanh trên cùng, ô ngày chưa chọn |
| `--dark-border-subtle` | `#383838` | Viền mảnh `1px` phân tách thẻ và đường chia khu vực |
| `--dark-border-active` | `#6E6E6E` | Viền pill ngày `Hôm nay` đang được chọn |
| `--dark-text-primary` | `#F2F2F2` | Tiêu đề, nội dung chính |
| `--dark-text-secondary` | `#9E9E9E` | Nhãn phụ, chuỗi 0, ngày không chọn |

### 1.4 Hệ Thống Màu Thói Quen Thích Ứng (Adaptive Habit Swatch System)

Từ 65 màu mẫu thu được trên marquee và thư viện gợi ý thói quen, HelloHabit áp dụng **3 quy tắc màu thông minh**:

1. **Bảng màu phong phú (~24–65 sắc độ):** Bao phủ từ pastel dịu (`#C8CEF0` Lavender, `#8ACDFE` Sky, `#B9ECBE` Mint, `#F8BBD0` Pink, `#FCE09B` Butter) đến màu bão hòa/trầm (`#00896D` Deep Teal, `#AF320C` Rust, `#7D6357` Coffee, `#654FDA` Violet, `#880E4F` Berry, `#4D4D4D` Charcoal).
2. **Tự động đảo cực chữ theo độ chói (WCAG Contrast Polarity):**
   - Nền swatch sáng -> chữ `#040404` (ví dụ: `Uống nước` nền `#C8CEF0`, chữ đen).
   - Nền swatch đậm -> chữ `#F0F0F0` / `#FFFFFF` (ví dụ: `Bỏ cà phê` nền `#7D6357`, chữ trắng).
3. **Tự động nâng độ sáng trong Dark Mode (Dark Mode Desaturation/Lightening):**
   - Đã xác minh thực tế trên thẻ **Bỏ cà phê**: ở Light Mode dùng nâu trầm `#7D6357` (chữ trắng), nhưng khi bật Dark Mode tự động chuyển sang nâu sáng `#B7A094` (chữ đen) để nổi bật trên nền thẻ `#242424` mà không bị chìm.
4. **Màu ngữ cảnh lan tỏa (Contextual Tinting):**
   - **Thanh tiến độ trên thẻ thói quen:** Dùng chính màu thói quen ở độ mờ `~15%–20%` (`alpha`) trải từ trái sang phải theo tỷ lệ `current / target`.
   - **Thanh tiêu đề động (Dynamic Header):** Trang Tạo thói quen, Chi tiết thói quen (`Theo dõi / Thống kê / Lịch sử hoạt động`) và Bộ hẹn giờ khi đã chọn Thói quen Tập trung sẽ nhuộm toàn bộ thanh header theo màu của thói quen đó.

---

## 2. Kiểu Chữ (Typography)

### 2.1 Họ Phông Chữ (Font Families)

| Khu vực | Font thực tế quan sát | Đề xuất cho ứng dụng Web |
|---|---|---|
| Landing Page (`hellohabit.com`) | `Inter`, `"Inter Fallback"` (Variable `100..900`) | `Inter` (cho trang tiếp thị & dữ liệu số) |
| App & Tutorial (`/tutorial`, `app.hellohabit.com`) | `Rubik` (`"Tutorial Rubik"`) + System Sans-Serif (`-apple-system, BlinkMacSystemFont, sans-serif`) | `Rubik` hoặc `Inter` làm mặc định (hỗ trợ đầy đủ dấu tiếng Việt), kèm tùy chọn đổi font trong Cài đặt (`Hệ thống`, `Sans`, `Rounded`, `Serif`, `Mono`) |
| Số liệu đếm giờ & tiến độ | Chữ số dạng `tabular-nums` (chống rung giật khi giây tăng) | Bắt buộc áp dụng `font-variant-numeric: tabular-nums` cho Timer, Quit Ticker và Counter |

### 2.2 Thang Kiểu Chữ (Type Scale)

| Vai trò | Kích thước (Desktop) | Kích thước (Mobile) | Độ đậm (Weight) | Line-Height | Ghi chú |
|---|---|---|---|---|---|
| **Brand Wordmark (`HelloHabit`)** | `32px` | `28px–30px` | `600` (`Hello`: `#6A6A6A`, `Habit`: `#040404`) | `1.5` (`48px`) | Hai tông màu trên cùng một từ |
| **Landing Subtitle** | `22.4px` | `18px–20px` | `400` | `1.5` (`33.6px`) | Màu `#6A6A6A` |
| **Timer Hero Digits (`00:00.00`)** | `32px–36px` | `28px–32px` | `500–600` | `1.1` | `tabular-nums`, căn giữa |
| **App Top Bar Title (`Hôm nay`, `Lịch`)** | `18px–20px` | `17px–18px` | `600–700` | `1.3` | Căn giữa thanh tiêu đề |
| **Section Heading (`Thói quen hằng ngày`)** | `15px–16px` | `15px` | `600` | `1.4` | Kèm icon `18px` bên trái, số đếm bên phải |
| **Card Primary / Button / Input** | `15px–16px` | `14px–15px` | `500–600` (label) / `400` (input) | `1.35–1.5` | Nút chính thường `500–600` |
| **Habit Chip / Badge Label** | `14px–14.4px` | `13.5px–14px` | `500–600` | `1.4` | Không xuống dòng (`nowrap`), cắt bằng `...` nếu quá dài |
| **Metadata / Timestamp / Calendar Hour** | `12px–13px` | `11px–12px` | `400–500` | `1.3` | Màu `#6A6A6A` / `#9E9E9E` |
| **Micro Label (Thứ trong tuần `T2..CN`, nhãn `giờ phút giây`)** | `11px` | `10px–11px` | `600` | `1.2` | In hoa / gọn gàng |

*(Ghi chú: Cài đặt ứng dụng hỗ trợ thay đổi **Cỡ chữ**: `Nhỏ / Mặc định / Lớn`, nên toàn bộ thang chữ trong ứng dụng web cần dùng đơn vị `rem` gắn với biến root scale.)*

---

## 3. Khoảng Cách (Spacing) & Lưới Bố Cục (Layout Grid)

Hệ thống vận hành theo lưới cơ sở **4px / 8px** kết hợp các thông số đo thực tế từ DOM:

| Token / Thành phần | Desktop (`1440×900`) | Mobile (`390×844`) |
|---|---|---|
| **Left Navigation Rail** | Rộng cố định `~80px` (`76px–80px`) | Ẩn; chuyển thành Bottom Tab Bar cao `~56px–64px` + safe-area |
| **Top App Bar Height** | `56px–64px` (hoặc `~104px` khi có sub-tabs) | `56px` |
| **Main Content Container Max-Width** | `~960px` căn giữa trong vùng còn lại (có 2 gutter ngoài) | `100%` (`390px`), padding ngang `12px–16px` |
| **Dashboard Grid Columns** | **2 cột bằng nhau** (`gap: 12px`), hiển thị ô trống làm placeholder đối xứng | **1 cột xếp dọc** (`gap: 8px–10px`) |
| **Habit Reports Month Grid** | **6 cột** thẻ lịch tháng | **2–3 cột** hoặc xếp dọc theo độ rộng |
| **Card Internal Padding** | `10px 12px` (thẻ nhỏ gọn, cao `~64px–72px`) | `10px 12px` |
| **Section Vertical Gap** | `16px–20px` giữa các nhóm (`To-Do`, `Daily Habits`, `Other Habits`) | `16px` |
| **Form Row Vertical Padding** | `16px 20px` giữa các hàng phân tách bằng đường kẻ `1px` | `14px 16px` |
| **Marketing CTA Button** | `254px × 64px`, `padding: 13px 16px 13px 13px` | `254px × 64px` (xếp dọc, gap `12px`) |
| **Marketing Stat Card** | `240px × 108px`, `padding: 10px` | 2 thẻ ngang co giãn tỷ lệ, `gap: 10px` |
| **Habit Marquee Chip** | Cao `42px`, `padding: 10px 13px`, `margin-inline: 5px` | Cao `38px–42px`, tràn cạnh ngang |

---

## 4. Độ Bo Góc (Border Radius)

HelloHabit tránh phong cách quá sắc cạnh (`0px`) lẫn quá tròn dạng viên thuốc toàn phần ở thẻ lớn — thay vào đó dùng **hệ bo góc mềm kỹ thuật (squircle-inspired)**:

| Token | Giá trị | Áp dụng |
|---|---|---|
| `--radius-xs` | `4px–6px` | Ô ngày trong bản đồ nhiệt Năm (Year Heatmap), khối sự kiện nhỏ trên Lịch |
| `--radius-sm` | `8px` | Nút bấm tiêu chuẩn, Chip/Badge tên thói quen, Pill ngày trên dải ngày, Nút vuông icon trên Top Bar, Ô nhập liệu, Checkbox vuông, Nút footer |
| `--radius-md` | `12px` | Thẻ Tác vụ, Thẻ Thói quen, Thẻ thống kê/kỷ lục, Hộp thoại Modal, Coachmark Popover |
| `--radius-lg` | `13px–16px` | Thẻ Stat trên Landing Page (`13px`), Khung bộ đếm vuông phân đoạn (`16px`), Thanh công cụ nổi của Nhật ký (`16px`) |
| `--radius-full` | `9999px` | FAB `+` (`56×56px`), Nút tròn `-`/`+` trong chi tiết thói quen, Nút gửi `↑` trong modal Tác vụ, Công tắc gạt (Toggle Switch), Nút thu gọn nhóm tròn (`⌄`), Khuyên tròn `?` trợ giúp |

---

## 5. Đổ Bóng & Độ Nổi (Shadows & Elevation)

HelloHabit theo trường phái **Flat-Surface + Hairline Border**: phần lớn thẻ nằm phẳng trên nền xám nhạt với viền `1px` thay vì dùng bóng đổ nặng.

| Mức độ | Thông số đề xuất | Áp dụng thực tế |
|---|---|---|
| **Level 0 — Flat** | `box-shadow: none` | Nút trên Landing, Thẻ Stat, Thẻ Tác vụ/Thói quen, Bảng Cài đặt (chỉ dùng `1px solid var(--border-subtle)`) |
| **Level 1 — Subtle Lift** | `0 1px 3px rgba(0, 0, 0, 0.08)` | Pill ngày `Hôm nay` đang chọn trên dải ngày |
| **Level 2 — Floating Chrome** | `0 6px 20px rgba(0, 0, 0, 0.14)` | Thanh công cụ Rich Text nổi dưới màn hình Nhật ký, Coachmark Popover hướng dẫn |
| **Level 3 — FAB & Modal** | `0 8px 24px rgba(0, 0, 0, 0.20)` | Nút FAB `+` góc dưới phải, Cửa sổ Modal (`Thêm tác vụ`, `Lời nhắc & Cài đặt bổ sung`, `Chào mừng`) trên nền mờ `rgba(0, 0, 0, 0.45)` |

---

## 6. Biểu Tượng (Icons)

- **Phong cách:** Hệ biểu tượng hình học tối giản gần với **Material Symbols Rounded / Filled** (`viewBox="0 0 24 24"`, góc bo nhẹ, nét đồng nhất `1.8px–2px` cho icon dạng viền và đặc cho icon trạng thái đang chọn).
- **Kích thước chuẩn:**
  - Icon nhỏ trong badge / metadata (lửa chuỗi `🔥`, chuông, cờ ưu tiên, chấm hỏi `?`): `14px–16px`
  - Icon nút trong thẻ & section header: `18px–20px`
  - Icon thanh điều hướng (Left Rail / Bottom Tab Bar) & nút Top Bar: `22px–24px`
  - Logo thương hiệu (`HelloHabit` checkmark-circle): `37px × 37px` trên landing, `32px × 32px` trên rail trái.
- **Biểu tượng đặc trưng của sản phẩm:**
  - Logo vòng tròn khuyết có dấu tích (`#5B6AC0`).
  - Nhóm Tác vụ: biểu tượng danh sách có dấu tích (`✓≡`).
  - Nhóm Thói quen hằng ngày: biểu tượng bảng thẻ lặp.
  - Nhóm Thói quen khác / Từ bỏ: vòng tròn đứt nét / biểu tượng cấm `⊘`.
  - 4 Tab chính: (1) Hộp tích vuông (Home/Track), (2) Trang giấy nhật ký (Journal), (3) Lịch (Calendar), (4) Thanh trượt điều chỉnh (Settings).

---

## 7. Nút Bấm (Buttons)

| Loại nút | Kiểu dáng & Màu sắc | Kích thước / Padding | Trạng thái |
|---|---|---|---|
| **Primary Brand** | Nền `#5B6AC0`, chữ trắng, bo `8px` | Cao `44px–64px`, padding ngang `16px–24px` | Hover: tối hơn 8%; Disabled: opacity `0.45` |
| **Primary Dark** | Nền `#1E1E1E`, chữ `#F0F0F0`, bo `8px` | Cao `44px–48px` (trong app), `64px` (store badge) | Dùng cho hành động chốt chính (`Tiếp theo`, `Lưu thói quen`, `Bắt đầu`, `Yêu cầu hỗ trợ`) |
| **Secondary Neutral** | Nền `#DCDCDC` (Light) / `#2E2E2E` (Dark), chữ chính, bo `8px` | Cao `44px–48px` | Dùng cho `Quay lại`, `Hủy`, `Vòng`, `Dừng`, `Hướng dẫn` |
| **OAuth Buttons** | Apple: nền `#000000`, chữ trắng; Google: nền `#FFFFFF`, viền `1px solid #D0D0D0`, chữ đen | Cao `48px–52px`, bo `8px–10px` | Căn giữa toàn chiều rộng form Auth (`max-width: 340px`) |
| **Top Bar Icon Button** | Nền `#EDEDED` (Light) / `#2A2A2A` (Dark), bo `8px–10px` | `36px × 36px` hoặc nhóm gộp `≡ | 📊` | Giữ header gọn, cảm ứng dễ chạm trên mobile |
| **FAB (`+`)** | Hình tròn đặc `#1E1E1E` (Light) / `#2F2F2F` (Dark), dấu `+` trắng `24px`, đổ bóng Level 3 | `56px × 56px`, cố định góc dưới-phải (`right: 20px, bottom: 20px` trên desktop; trên Bottom Bar ở mobile) | Mở menu `Công việc / Thói quen` (Dashboard) hoặc tạo mới trực tiếp (Journal/Calendar) |
| **Habit Action Button** | Ô vuông `40px × 40px`, bo `8px` nằm mép phải thẻ thói quen | 3 biến thể trạng thái: (1) Viền nét đứt màu thói quen + dấu `+` khi chưa xong; (2) Nền đặc màu thói quen + dấu `✓` khi hoàn thành; (3) Viền xám + biểu tượng `↻` (Quit Reset / Health Sync) | Tương tác 1 chạm không cần mở chi tiết |

---

## 8. Thẻ (Cards)

1. **Thẻ Thói quen Số lượng (Count Habit Card):**
   - Bố cục ngang 1 hàng (cao `~64px`, bo `12px`, nền trắng/xám tối, viền `1px`).
   - **Lớp nền tiến độ:** Dải màu thói quen mờ (`~18% alpha`) chạy ngang từ trái sang phải tỷ lệ với `% hoàn thành`.
   - **Trái:** Pill tên thói quen (màu thói quen, bo `8px`, chữ tự đổi đen/trắng; gạch ngang khi hoàn thành) + Pill chuỗi (`N 🔥`, nền xám nhạt bo `8px`).
   - **Phải:** Tỷ số tiến độ đậm (`1 / 10 cốc`, `6,250 / 10,000 steps`) + Nút hành động vuông `40×40px`.
2. **Thẻ Thói quen Từ bỏ (Quit Habit Card):**
   - Tương tự thẻ Count nhưng thay pill chuỗi bằng ô vuông biểu tượng `⊘`, phần số liệu hiển thị đồng hồ chạy trực tiếp (`35d, 2h 15m, 33s` / `2ph, 5s`), nền tiến độ thể hiện `%` tiến tới cột mốc tiếp theo, nút phải là `↻` (Đặt lại).
3. **Thẻ Tác vụ (Task Card):**
   - Nền trắng/xám tối, bo `12px`, viền `1px`.
   - **Trái:** Ô vuông icon danh sách (`28×28px`, bo `6px`, nhuộm màu danh sách) + Tiêu đề tác vụ (đậm vừa).
   - **Phải:** Thời hạn (`Hôm nay`, `3:00 PM`) + dãy icon trạng thái nhỏ bên dưới (ghi chú, chuông nhắc, cờ ưu tiên màu) + Ô checkbox vuông `36×36px` bo `8px`.
4. **Thẻ Ô Trống Đối Xứng (Ghost Placeholder Slot — Desktop):**
   - Khi một nhóm trên lưới 2 cột Desktop có số phần tử lẻ, HelloHabit hiển thị 1 thẻ mờ rỗng cùng kích thước ở cột bên phải giúp bố cục 2 cột giữ nhịp thị giác cân bằng.
5. **Thẻ Nhật ký (Journal Entry Card):**
   - Bo `12px`, viền `1px`, chia 2 phần bởi đường kẻ ngang mảnh:
     - **Phần trên:** Nội dung Rich Text (chữ màu, đậm/nghiêng/gạch chân, checklist tương tác, danh sách dấu chấm, emoji).
     - **Phần dưới (Footer bar):** Chip thời gian (`Sep 22, 5:45 PM`), Pill màu liên kết Thói quen (`Study`), Chip định lượng (`2 hr 30 min`), nút `•••` bên phải.
6. **Thẻ Báo cáo Bản đồ nhiệt (Report Heatmap Card):**
   - Dạng Tháng: Tiêu đề tên thói quen + `% hoàn thành` nằm trong hộp màu xám nhạt phía trên, bên dưới là lưới 7 cột các ô vuông nhỏ bo `4px` tô màu thói quen theo cường độ ngày.
   - Dạng Năm: Hàng ngang gồm tiêu đề `Tên - Mục tiêu`, tỷ lệ `%` bên phải, và lưới 52–53 cột × 7 hàng ô vuông màu siêu nhỏ kiểu GitHub contribution graph.

---

## 9. Điều Hướng (Navigation)

| Thành phần | Desktop (`1440×900`) | Mobile (`390×844`) |
|---|---|---|
| **Điều hướng cấp 1 (Primary Nav)** | **Left Vertical Black Rail** (`~80px`, nền `#000000`): Logo góc trên -> 4 icon tab (`Track`, `Journal`, `Calendar`, `Settings`, nền active `#1A1A1A`) -> Công tắc gạt Dark/Light ở góc dưới cùng. | **Bottom Tab Bar** (`56px`, nền trắng/tối, viền trên `1px`): 4 icon tab căn đều ngang; ẩn Logo và ẩn công tắc Dark/Light nhanh. |
| **Thanh tiêu đề trang (Top App Bar)** | Cố định trên cùng phần nội dung: trái là nút `≡` (Ngăn kéo) + `📊` (Báo cáo) hoặc `<` (Quay lại); giữa là Tiêu đề; phải là `⏱` (Timer) hoặc `•••`. | Cấu trúc tương tự, thu gọn khoảng đệm ngang. |
| **Dải chọn ngày (Horizontal Date Strip)** | Hiển thị ~20 ngày liên tiếp ngang toàn khung; ngày chọn nổi bằng thẻ trắng viền rõ; đầu năm mới đổi nhãn sang `1/1 '27`. | Hiển thị tròn 7 ngày (`T2–CN`) vuốt ngang theo tuần. |
| **Tab phụ dạng gạch chân (Sub-tabs)** | Dùng ở Chi tiết thói quen (`Theo dõi | Thống kê | Lịch sử hoạt động`) và Bộ hẹn giờ (`Bấm giờ | Đếm ngược`): thanh gạch dưới dày `2.5px` màu `#111111` (Light) / `#FFFFFF` (Dark). | Giống Desktop, căn đều chiều rộng. |
| **Ngăn kéo bên (Views/Lists Drawer)** | Trượt từ bên trái phủ lớp nền mờ (`width ~280px–300px`), gồm: nhóm `Danh sách / Bộ lọc`, nhóm `Hiển thị thói quen` (`Thu gọn / Hằng tuần / Hằng tháng / Hằng năm`), ô `Tìm công việc & thói quen...`, và nút đen `Quản lý danh sách / bộ lọc`. | Trượt từ mép trái chiếm `~80%` chiều rộng màn hình. |

---

## 10. Cửa Sổ Bật Lên & Biểu Mẫu (Modals & Forms)

### 10.1 Các mẫu Modal quan sát được
1. **Modal Thêm Nhanh Tác Vụ (`Task Quick-Add`):** Hộp nổi căn giữa (`~420px` trên desktop, bottom-sheet/centered trên mobile), bo `12px`, gồm: ô nhập tiêu đề lớn (`Bạn muốn làm gì?`), nút giọt nước chọn màu bên phải, ô `Mô tả (Không bắt buộc)`, thanh công cụ dưới cùng (`[📅 Hôm nay]`, `[≡ Danh sách]`, `[🚩 Ưu tiên]`) và nút gửi tròn đen `↑` ở góc phải.
2. **Modal Hoàn Tất Tạo Thói Quen (`Lời nhắc & Cài đặt bổ sung`):** Nền header nhuộm màu thói quen ở đỉnh modal; bên trong chia 2 cụm thu gọn (`Lời nhắc` với nút `Thêm lời nhắc +` và `Cài đặt bổ sung`: Mô tả, Danh sách, Ưu tiên, Lượng tăng, Cài đặt bộ hẹn giờ); chân modal có 2 nút `Hủy` và `Lưu thói quen`.
3. **Coachmark Tooltips (Hướng dẫn theo ngữ cảnh):** Hộp nổi có mũi tên tam giác trỏ đúng vào nút mục tiêu (ví dụ: trỏ vào nút `≡` *Chọn chế độ xem*, nút `•••` *Sửa / Xóa thói quen*, nút `Hướng dẫn`), gồm icon màu `#5B6AC0` bên trái, tiêu đề đậm và mô tả ngắn 2 dòng.
4. **Menu chọn từ FAB (`+`):** Popover 2 nút nổi ngay trên nút FAB để chọn `Công việc` hoặc `Thói quen`.

### 10.2 Các thành phần Biểu mẫu (Form Controls)
- **Hàng biểu mẫu chuẩn (Settings / Habit Form Row):** Bố cục 2 cột — trái là Nhãn đậm + nút tròn `?` mở giải thích; phải là control tương tác (`Input`, `Select Pill`, `Color Swatch >`, `Toggle Switch`). Phân cách giữa các hàng bằng đường `1px solid var(--border-subtle)`.
- **Numeric Stepper (`< 10 >`):** Khung viền bo `8px`, nút giảm `⌄` bên trái, số căn giữa có thể gõ trực tiếp, nút tăng `⌃` bên phải.
- **Segmented Filter Pills:** Nhóm nút bo `8px` nền `#E5E5E5`, mục đang chọn chuyển nền `#1E1E1E` chữ trắng (dùng ở `Tuần / Tháng / Năm` và `Tất cả / Năm / Tháng / Tuần / Ngày`).
- **Radio Options:** Vòng tròn radio với tâm xanh `#5B6AC0` khi được chọn (chọn lịch thói quen).
- **Toggle Switch:** Viên thuốc ngang, nền `#5B6AC0` khi bật, `#D0D0D0` khi tắt, nút trượt tròn trắng.
- **Floating Rich-Text Toolbar (Journal Composer):** Thanh nổi trắng bo `16px` có bóng Level 2 đặt phía trên bàn phím/đáy màn hình: `[A Định dạng] [≡ Danh sách] | [🔗 Liên kết] [🖼 Ảnh] [🎙 Ghi âm] | [↶ Undo] [↷ Redo] | [⌨ Ẩn bàn phím]`.

---

## 11. Gợi Ý Quy Chuẩn Design Tokens Cho Spec Kit (`plan`)

Để chuyển hóa mượt sang hệ CSS / Tailwind khi bước vào giai đoạn kỹ thuật, toàn bộ giá trị trên nên ánh xạ thành 3 lớp token:
1. **Primitive Palette:** Neutrals (`0..1000`), Brand Indigo (`#5B6AC0`), 24–32 Habit Swatches (mỗi swatch gồm cặp `{ lightBg, lightFg, darkBg, darkFg, tintAlpha }`).
2. **Semantic Tokens:** `--bg-rail`, `--bg-gutter`, `--bg-canvas`, `--bg-surface`, `--bg-subtle`, `--border-default`, `--text-primary`, `--text-secondary`, `--action-primary`, `--action-brand` — tự động đổi theo `[data-theme="light" | "dark"]`.
3. **Contextual Dynamic Vars:** `--habit-color`, `--habit-fg`, `--habit-tint` được gán cục bộ trên từng thẻ thói quen, thanh tiêu đề chi tiết và bộ hẹn giờ để đảm bảo tính nhất quán màu sắc không cần viết CSS trùng lặp.
