# Báo Cáo Đánh Giá Giao Diện Người Dùng (UI Audit) — HelloHabit vs Ứng Dụng Hiện Tại

> **Ngày kiểm toán:** 2026-12-23  
> **Vai trò:** Senior UI/UX Designer · Design Systems Engineer · Frontend Visual Quality Auditor  
> **Phạm vi kiểm tra thực tế trên trình duyệt Chrome:**
> - **Tham chiếu (Reference):** `https://hellohabit.com/` (Next.js/Tailwind DOM) & `https://app.hellohabit.com/` (Flutter Web CanvasKit — truy cập công khai qua chế độ khách chính thức *"Tiếp tục không cần tài khoản"*).
> - **Ứng dụng hiện tại (Current App):** `http://localhost:3000/` (Next.js App Router + Tailwind CSS v4 + FastAPI Backend cục bộ), kiểm tra với tài khoản kiểm thử `audit.ui@example.com` và dữ liệu mẫu đầy đủ (3 thói quen ở 3 trạng thái `0%`, `25%`, `100%`; 2 nhiệm vụ ở trạng thái chờ & hoàn thành).
> - **Khung nhìn đồng bộ:** Desktop `1440×900` (Light & Dark), Tablet `768×1024` (Light), Mobile `390×844` (Light & Dark).
> - **Tính minh bạch:** Không suy đoán các màn hình cần đăng nhập OAuth bên thứ ba (Apple/Google Sync) hay tiện ích di động gốc (iOS Home Widget / Apple Health). Các màn hình minh họa chính thức trong luồng Onboarding của HelloHabit được ghi chú rõ là *"Official Onboarding Preview"*.

---

## PHẦN 1: KHẢO SÁT TRANG WEB THAM CHIẾU (`hellohabit.com` & `app.hellohabit.com`)

### 1.1 Danh Mục Ảnh Chụp Màn Hình Tham Chiếu (29 Ảnh)

Toàn bộ ảnh chụp được lưu tại thư mục [`research/screenshots/reference/`](file:///c:/project/copy_hellohabit/research/screenshots/reference):

| Nhóm | Màn hình & Trạng thái | Khung nhìn | Tệp ảnh |
|---|---|---|---|
| **Landing** | Trang chủ `hellohabit.com` (Desktop) | 1440×900 | [01-landing-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/01-landing-desktop-1440.png) |
| **Landing** | Trang chủ `hellohabit.com` (Tablet) | 768×1024 | [02-landing-tablet-768.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/02-landing-tablet-768.png) |
| **Landing** | Trang chủ `hellohabit.com` (Mobile) | 390×844 | [03-landing-mobile-390.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/03-landing-mobile-390.png) |
| **Onboarding** | Màn hình Welcome (`app.hellohabit.com`) | 1440×900 | [04-webapp-welcome-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/04-webapp-welcome-1440.png) |
| **Preview** | Official Preview — Today (To-Do + Daily Habits) | 1440×900 | [05-preview-today-light.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/05-preview-today-light.png) |
| **Preview** | Official Preview — Habit Reports (Year Heatmap) | 1440×900 | [06-preview-reports-year.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/06-preview-reports-year.png) |
| **Preview** | Official Preview — Weekly Calendar | 1440×900 | [07-preview-calendar-week.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/07-preview-calendar-week.png) |
| **Preview** | Official Preview — Journal Rich Entries | 1440×900 | [08-preview-journal-cards.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/08-preview-journal-cards.png) |
| **Preview** | Official Preview — Countdown Timer Ring | 1440×900 | [09-preview-timer-ring.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/09-preview-timer-ring.png) |
| **Preview** | Official Preview — Quit Tracker | 1440×900 | [10-preview-quit-tracker.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/10-preview-quit-tracker.png) |
| **Onboarding** | Cổng đồng bộ / Guest Mode Gate | 1440×900 | [11-auth-guest-gate-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/11-auth-guest-gate-1440.png) |
| **Track Live** | FAB Speed-Dial Menu (`Công việc` / `Thói quen`) | 1440×900 | [12-track-fab-speed-dial.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/12-track-fab-speed-dial.png) |
| **Habit Add** | Danh mục gợi ý thói quen (`#/track/add`) | 1440×900 | [13-habit-catalog-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/13-habit-catalog-1440.png) |
| **Habit Add** | Form tạo thói quen Bước 1 (Header nhuộm màu) | 1440×900 | [14-habit-editor-step1.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/14-habit-editor-step1.png) |
| **Habit Add** | Modal Lời nhắc & Lưu thói quen Bước 2 | 1440×900 | [15-habit-reminders-modal.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/15-habit-reminders-modal.png) |
| **Track Live** | Dashboard Light Mode (`0/3` + Left Rail) | 1440×900 | [16-track-desktop-light-0pct.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/16-track-desktop-light-0pct.png) |
| **Track Live** | Dashboard Light Mode (`1/3` Wash + Segmented `+` + Undo/Note) | 1440×900 | [17-track-desktop-light-partial.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/17-track-desktop-light-partial.png) |
| **Habit Detail** | Chi tiết thói quen — Tab Theo dõi (`#/track/details/...`) | 1440×900 | [18-habit-detail-track-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/18-habit-detail-track-1440.png) |
| **Reports** | Báo cáo thói quen — Lưới 6 cột Tháng (`#/track/reports`) | 1440×900 | [19-reports-month-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/19-reports-month-1440.png) |
| **Journal** | Nhật ký (`#/log`) | 1440×900 | [20-journal-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/20-journal-desktop-1440.png) |
| **Calendar** | Lịch tuần 7 cột (`#/schedule`) | 1440×900 | [21-calendar-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/21-calendar-desktop-1440.png) |
| **Settings** | Cài đặt tài khoản (`#/account`) | 1440×900 | [22-settings-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/22-settings-desktop-1440.png) |
| **Timer** | Bộ đếm thời gian — Bấm giờ (`#/track/timer`) | 1440×900 | [23-timer-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/23-timer-desktop-1440.png) |
| **Drawer** | Ngăn kéo Danh sách / Bộ lọc & Chế độ hiển thị | 1440×900 | [24-views-drawer-desktop.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/24-views-drawer-desktop.png) |
| **Track Dark** | Dashboard Dark Mode (`1/3`) | 1440×900 | [25-track-desktop-dark.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/25-track-desktop-dark.png) |
| **Track Dark** | Dashboard Dark Mode — Lưới 2 cột 12 thói quen thực tế | 1440×900 | [26-track-desktop-dark-grid.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/26-track-desktop-dark-grid.png) |
| **Tablet** | Dashboard Tablet Light | 768×1024 | [27-track-tablet-768-light.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/27-track-tablet-768-light.png) |
| **Mobile** | Dashboard Mobile Dark | 390×844 | [28-track-mobile-390-dark.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/28-track-mobile-390-dark.png) |
| **Mobile** | Dashboard Mobile Light | 390×844 | [29-track-mobile-390-light.png](file:///c:/project/copy_hellohabit/research/screenshots/reference/29-track-mobile-390-light.png) |

### 1.2 Kiểm Toán 20 Yếu Tố Trực Quan & Tương Tác Của Tham Chiếu

1. **Bố cục tổng thể (Overall Layout):**
   - `hellohabit.com`: Bố cục 1 màn hình (`100vh`) căn giữa (`max-width: 845px`), không cuộn dài, tập trung tuyệt đối vào chuyển đổi sang Web/Mobile App.
   - `app.hellohabit.com`: Khung 2 vùng kiến trúc trên Desktop (`>=768px`) — thanh đen dọc cố định bên trái (`80px`) + vùng chính có thanh tiêu đề & dải ngày trải ngang toàn chiều rộng (`full-bleed` bên phải rail), còn phần thân nội dung căn giữa nghiêm ngặt (`~960px`) có 2 đường viền dọc mảnh `1px` phân tách với 2 dải gutter ngoài.
2. **Cấu trúc điều hướng (Navigation Structure):**
   - Đúng **4 tab cấp 1** duy nhất: **Track** (Hôm nay), **Journal** (Nhật ký), **Schedule** (Lịch), **Settings** (Cài đặt). Mọi tính năng phụ (Báo cáo, Bộ hẹn giờ, Lọc danh sách, Tạo mới) được đặt gọn vào các nút icon tròn/vuông trên Header hoặc nút FAB `+`.
3. **Thanh bên (Sidebar / Left Rail):**
   - Rộng cố định `80px`, **luôn giữ màu đen tuyền `#000000` ở cả Light Mode lẫn Dark Mode**. Đỉnh là logo tròn màu indigo (`#5B6AC0`), giữa là 4 ô biểu tượng full-width (`80×64px`, ô đang chọn dùng nền `#1C1C1C` icon trắng, ô không chọn icon `#7A7A7A`), đáy là công tắc gạt Dark/Light gọn gàng.
4. **Thanh tiêu đề (Header):**
   - Cao `~64px` (hoặc `~124px` khi liền kề dải ngày trên Track), nền phẳng `#FFFFFF` (Light) / `#000000` (Dark), đường kẻ đáy `1px` (`#E5E5E5` / `#222222`), **không dùng blur/glassmorphism**.
   - Trái: cụm pill gộp `☰ | 📊` bo `10px` (`#F2F2F2` / `#1E1E1E`). Giữa: tiêu đề đậm `18px` căn giữa tuyệt đối. Phải: nút vuông bo `10px` (`40×40px`) cho `⏱` Timer (hoặc `•••`).
   - Trên màn hình Tạo thói quen & Chi tiết thói quen: **toàn bộ header được nhuộm đặc theo màu thói quen** để định vị ngữ cảnh tức thì.
5. **Bố cục nội dung chính (Main Content Layout):**
   - Trên `#/track`, danh sách thói quen bắt đầu ngay sát dưới dải ngày (`y ≈ 160px`) — không bị đẩy xuống bởi lời chào hay biểu đồ lớn. Trong chế độ 12 thói quen thực tế ([ảnh 26](file:///c:/project/copy_hellohabit/research/screenshots/reference/26-track-desktop-dark-grid.png)), người dùng nhìn thấy **toàn bộ 12 thói quen cùng lúc** trên 1 khung hình `900px` không cần cuộn.
   - Desktop & Tablet dùng lưới 2 cột đều nhau (`gap: 8px`), có **thẻ ghost placeholder mờ** khi số mục lẻ để bảo toàn nhịp đối xứng.
6. **Thẻ & Khung chứa (Cards & Containers):**
   - **Thẻ thói quen:** Phẳng (`box-shadow: none`), cao `~56px`, bo `10px`, nền `#FFFFFF` (Light) / `#1E1E1E` (Dark), viền mảnh `1px solid #DCDCDC` / `#2E2E2E`, padding `8px 10px`.
   - Cấu trúc bên trong: Pill tên thói quen màu đặc (chữ thuần, không icon) → Pill chuỗi `0 🔥` → (khoảng thoáng) → Tỷ số tiến độ đậm (`1 / 3 lần`) → Nút hành động vuông `36×36px` có **viền tiến độ phân đoạn theo màu thói quen**. Lớp wash bán trong suốt (`~12%` Light / `#000` shift Dark) trải từ trái sang phải theo `%` hoàn thành.
7. **Phân cấp kiểu chữ (Typography Hierarchy):**
   - Wordmark `HelloHabit`: `32px`, `600`, `line-height: 48px` (`Hello` `#6A6A6A` + `Habit` `#040404`).
   - Tiêu đề Header: `18px`, `700`. Tiêu đề nhóm & nhãn form: `14–15px`, `700`. Tên thói quen & số tiến độ: `13.5–14px`, `600–700` với `tabular-nums`. Thứ/ngày/metadata: `11–12px`, `500–600`.
8. **Phông chữ (Font Families):**
   - `hellohabit.com` tải chính thức `Inter` variable (`100–900`, WOFF2). `app.hellohabit.com` dùng sans-serif hình học sạch và cho phép người dùng đổi kiểu/cỡ chữ trong Cài đặt.
9. **Màu nền (Background Colors — Hệ 3 tầng độ chói):**
   - **Light Mode:** Gutter ngoài `#F2F2F2` → Cột trung tâm Track `#E6E6E6` → Thẻ & Header `#FFFFFF` (tạo phân tách thẻ cực rõ mà không cần bóng đổ).
   - **Dark Mode (True OLED):** Rail + Header + Gutter ngoài `#000000` → Cột trung tâm `#141414` → Thẻ `#1E1E1E` → Ô chọn `#333333`.
10. **Màu viền (Border Colors):** Hairline `1px` sắc nét (`#DCDCDC`/`#E5E5E5` Light; `#262626`/`#2E2E2E` Dark). Ô ngày đang chọn dùng viền `1.5px solid #7A7A7A`. Nút `+` dùng viền tiến độ `2px` theo màu thói quen.
11. **Độ bo góc (Border Radius):** Thống nhất hình học mềm: `7–8px` (pill thói quen, ô ngày, nút bấm, nút vuông `+`), `10px` (thẻ thói quen, thẻ nhật ký, nút nhóm header), `12–14px` (modal, thẻ stat landing), `9999px` (FAB, nút tròn Undo/Note, chevron thu gọn).
12. **Đổ bóng (Shadows):** Trường phái **Flat-First**. Thẻ, nút, header, lưới lịch đều `box-shadow: none`. Chỉ dùng bóng đổ tinh tế cho các phần tử nổi (FAB, Speed-Dial, Tooltip, Modal trên nền mờ `rgba(0,0,0,0.45)`).
13. **Khoảng cách & Căn chỉnh (Spacing & Alignment):** Mật độ thông tin cao, gọn gàng (`gap: 8px` giữa thẻ, padding thẻ `8px 10px`). Các hàng Form và Cài đặt chia 2 cột Trái (Nhãn + `?`) ↔ Phải (Control) với đường kẻ `1px` và chiều cao hàng `56–64px`.
14. **Biểu tượng & Minh họa (Icons & Illustrations):** Bộ icon nét bo tròn đều (`1.75–2px`, `18–22px`). **Đặc trưng quan trọng:** Thẻ thói quen cố ý **KHÔNG đặt icon bên trong pill tên thói quen** để chữ nổi bật tuyệt đối trên nền màu đặc.
15. **Nút bấm & Ô nhập liệu (Buttons & Inputs):** Brand CTA `#5B6AC0`, Primary App CTA `#1E1E1E`, Secondary `#DCDCDC`, chiều cao `44–48px` (`64px` trên landing), bo `8–10px`. Input trắng viền `1px solid #D4D4D4` bo `8–10px` kèm nút xóa `×`.
16. **Biểu đồ & Thống kê (Charts & Stats):** Báo cáo Tháng (`#/track/reports`) dùng **lưới 6 cột các thẻ mini-calendar 7 ngày** ([ảnh 19](file:///c:/project/copy_hellohabit/research/screenshots/reference/19-reports-month-1440.png)) kèm nút `Lưu ảnh`; Năm dùng heatmap 52 tuần kiểu GitHub. Chi tiết thói quen dùng lưới lịch 5 tuần có ngoặc đánh dấu tuần hiện tại + ô vuông tiến độ phân đoạn trung tâm.
17. **Hành vi đáp ứng (Responsive Behavior):**
    - `1440×900`: Left rail `80px` + cột `960px` + 2 cột thẻ + ~24 ngày trên DateStrip.
    - `768×1024`: Giữ left rail `80px` + 2 cột thẻ full-width vùng còn lại (`688px`) + ~11 ngày trên DateStrip.
    - `390×844`: Bottom Tab Bar `64px` (trắng ở Light / đen ở Dark) + 1 cột thẻ + **đúng 7 ngày (`T2–CN`) vừa khít bề ngang**.
18. **Trạng thái Hover & Active:** Hover cực kỳ tiết chế (`opacity: 0.85` trên nút, viền focus mảnh `#5B6AC0`), không phóng to giật cục hay đổ bóng lòe loẹt. Thói quen hoàn thành gạch ngang tên và lấp đầy ô vuông dấu tích bằng màu thói quen.
19. **Hiệu ứng chuyển trang (Page Transitions):** Chuyển route mượt kiểu Material/Cupertino, kéo ngăn kéo bên trơn tru, mở Speed-Dial FAB trên lớp phủ mờ.
20. **Tương tác nhỏ (Micro-interactions):** Bấm `+` trên thẻ thói quen lập tức đẩy dải màu nền, vẽ tiến độ quanh viền vuông nút `+`, đồng thời trượt vào **2 nút tròn nổi góc dưới-trái** (`↩ Hoàn tác` viền màu thói quen + `📝 Ghi chú nhanh` viền indigo).

---

## PHẦN 2: KIỂM TRA ỨNG DỤNG HIỆN TẠI (`http://localhost:3000/`)

### 2.1 Danh Mục Ảnh Chụp Màn Hình Ứng Dụng Hiện Tại (23 Ảnh)

Toàn bộ ảnh chụp được lưu tại thư mục [`research/screenshots/current/`](file:///c:/project/copy_hellohabit/research/screenshots/current):

| # | Màn hình / Trạng thái | Khung nhìn | Chủ đề | Tệp ảnh |
|---|---|---|---|---|
| 1 | `/login` | 1440×900 | Light | [01-login-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/01-login-desktop-1440.png) |
| 2 | `/register` | 1440×900 | Light | [02-register-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/02-register-desktop-1440.png) |
| 3 | `/dashboard` (phần trên màn hình) | 1440×900 | Light | [03-dashboard-desktop-light-top.png](file:///c:/project/copy_hellohabit/research/screenshots/current/03-dashboard-desktop-light-top.png) |
| 4 | `/dashboard` (cuộn xuống thói quen/nhiệm vụ) | 1440×900 | Light | [04-dashboard-desktop-light-scroll.png](file:///c:/project/copy_hellohabit/research/screenshots/current/04-dashboard-desktop-light-scroll.png) |
| 5 | Ngăn kéo điều hướng (`Sheet` mở) | 1440×900 | Light | [05-nav-drawer-desktop.png](file:///c:/project/copy_hellohabit/research/screenshots/current/05-nav-drawer-desktop.png) |
| 6 | Modal Tạo thói quen (`HabitFormDialog`) | 1440×900 | Light | [06-modal-create-habit.png](file:///c:/project/copy_hellohabit/research/screenshots/current/06-modal-create-habit.png) |
| 7 | Modal Tạo tác vụ (`QuickTaskDialog`) | 1440×900 | Light | [07-modal-create-task.png](file:///c:/project/copy_hellohabit/research/screenshots/current/07-modal-create-task.png) |
| 8 | `/habits` | 1440×900 | Light | [08-habits-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/08-habits-desktop-1440.png) |
| 9 | `/habits/[id]` — Tab Theo dõi | 1440×900 | Light | [09-habit-detail-track-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/09-habit-detail-track-1440.png) |
| 10 | `/habits/[id]?view=stats` — Tab Thống kê | 1440×900 | Light | [10-habit-detail-stats-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/10-habit-detail-stats-1440.png) |
| 11 | `/tasks` | 1440×900 | Light | [11-tasks-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/11-tasks-desktop-1440.png) |
| 12 | `/calendar` (Chế độ xem Tuần) | 1440×900 | Light | [12-calendar-week-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/12-calendar-week-desktop-1440.png) |
| 13 | `/analytics/reports` (Chế độ xem Tháng) | 1440×900 | Light | [13-reports-month-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/13-reports-month-desktop-1440.png) |
| 14 | `/settings` | 1440×900 | Light | [14-settings-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/14-settings-desktop-1440.png) |
| 15 | `/journal` | 1440×900 | Light | [15-journal-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/15-journal-desktop-1440.png) |
| 16 | `/timer` | 1440×900 | Light | [16-timer-desktop-1440.png](file:///c:/project/copy_hellohabit/research/screenshots/current/16-timer-desktop-1440.png) |
| 17 | `/dashboard` (phần trên) | 1440×900 | Dark | [17-dashboard-desktop-dark-top.png](file:///c:/project/copy_hellohabit/research/screenshots/current/17-dashboard-desktop-dark-top.png) |
| 18 | `/dashboard` (cuộn xuống thói quen/nhiệm vụ) | 1440×900 | Dark | [18-dashboard-desktop-dark-scroll.png](file:///c:/project/copy_hellohabit/research/screenshots/current/18-dashboard-desktop-dark-scroll.png) |
| 19 | `/dashboard` | 768×1024 | Light | [19-dashboard-tablet-768.png](file:///c:/project/copy_hellohabit/research/screenshots/current/19-dashboard-tablet-768.png) |
| 20 | `/dashboard` | 390×844 | Light | [20-dashboard-mobile-390.png](file:///c:/project/copy_hellohabit/research/screenshots/current/20-dashboard-mobile-390.png) |
| 21 | `/habits` | 390×844 | Light | [21-habits-mobile-390.png](file:///c:/project/copy_hellohabit/research/screenshots/current/21-habits-mobile-390.png) |
| 22 | `/tasks` | 390×844 | Light | [22-tasks-mobile-390.png](file:///c:/project/copy_hellohabit/research/screenshots/current/22-tasks-mobile-390.png) |
| 23 | `/calendar` (Mobile Day View) | 390×844 | Light | [23-calendar-mobile-390.png](file:///c:/project/copy_hellohabit/research/screenshots/current/23-calendar-mobile-390.png) |

### 2.2 Thông Số CSS Đo Thực Tế Trên DOM Hiện Tại (`1440×900` Light Mode)

| Thành phần | Giá trị đo thực tế (`getComputedStyle`) | Ghi nhận kỹ thuật |
|---|---|---|
| **Web Fonts (`document.fonts`)** | **0 font ứng dụng được tải** (chỉ có `__nextjs-Geist` của Next DevTools) | `body` rơi về `Segoe UI` trên Windows, tạo cảm giác giao diện hệ điều hành thô thay vì `Inter`. |
| **Left Rail (`<aside>`)** | `80px` (`72px` ở 768px), `#000000`, `padding: 16px 0` | Công tắc Theme ở đáy (`y=852px`) bị nút Next.js DevTools chồng lên trong môi trường dev. |
| **Outer Shell Wrapper** | `#F4F4F4` (Light) / `#000000` (Dark) | Đạt ý tưởng gutter, nhưng `<main>` lại dùng `#FFFFFF` trùng màu với thẻ. |
| **TopAppBar (`<header>`)** | `height: 57px`, `width: 1345px` (full-bleed), `#FFFFFF` (Light) / `#242424` (Dark) | Chứa nút `Đăng xuất` ở mọi trang; trên Mobile có pill `"Chế độ tối"` chiếm ~40% chiều ngang làm lệch tiêu đề `"Hôm nay"`. |
| **Main Container (`<main>`)** | `max-width: 960px`, `bg: #FFFFFF` (Light) / `#141414` (Dark), `padding: 20px 20px 32px` | Không có viền dọc mảnh giới hạn cột; ở Light Mode thẻ trắng chìm trên nền trắng. |
| **DateStrip** | Hộp bo `12px` đặt sâu dưới thẻ Greeting (`width: 920px`, `height: 76px`), 15 ô `54×54px` | Mobile & Tablet lộ thanh cuộn ngang Windows thô; Mobile mặc định cuộn ở tận bên trái (`T4 16..T3 22`), **ẩn mất Hôm nay (`T4 23`)**. |
| **Vị trí thẻ Thói quen đầu tiên** | **`y = 813px`** trên Desktop `1440×900`; **`y = 1057px`** trên Mobile `390×844` | Quá nhiều khối phía trên (Hero `165px` + DateStrip `76px` + 2 KPI cards + Biểu đồ tuần `240px`) đẩy nội dung chính xuống dưới mép màn hình. |
| **Habit Card (`ProgressCard`)** | `455×62px`, `padding: 10px 12px`, `border-radius: 12px`, nút `+` `40×40px` nền `#1E1E1E` | Quá nhiều nút (thêm nút `#`), pill có icon; trên Tablet `768px` bị **đè chữ `🔥 00 / 30 phút`**; trên Mobile `/habits` ẩn sạch chữ tiến độ; ở Dark Mode nút `#1E1E1E`/`#2C2C2C` chìm vào thẻ `#242424`. |
| **Task Card** | `455×66px` (Dashboard) / `920×66px` (`/tasks`), checkbox `36×36px` | Checkbox vuông quá lớn/thô; trên `/calendar` các tác vụ có giờ (`14:00`, `18:00`) bị đưa vào hàng `Cả ngày`. |
| **Dialog / Sheet / Dropdown** | `HabitFormDialog`: `576×823px`, **`animationDuration: 0s`, `transitionDuration: 0s`** | Bật/tắt đột ngột không chuyển động, chiều cao `823px` gần chạm trần/đáy màn hình `900px`. |

### 2.3 Các Lỗi CSS & Trực Quan Hệ Thống Phát Hiện Trực Tiếp Trong DOM

1. **Lỗi Cascade Nghiêm Trọng của Tailwind CSS v4 (`globals.css` dòng 83–85):**
   - Khai báo `* { border-color: var(--border-subtle); }` nằm **ngoài `@layer base`**. Trong Tailwind CSS v4, CSS không nằm trong layer có độ ưu tiên **cao hơn mọi `@layer utilities`**.
   - **Hậu quả xác minh trực tiếp trên DOM:** Mọi class `border-[var(--border-strong)]` (ô ngày đang chọn), `border-[var(--accent-emerald)]` (checkbox hoàn thành), `border-red-300` (tác vụ quá hạn), `border-[var(--accent-coral)]` (ô input lỗi) đều bị **ghi đè cưỡng bức về `rgb(229, 229, 229)`**.
2. **Biến CSS `--text-tertiary` Không Được Định Nghĩa:**
   - Được sử dụng trên **39 phần tử live** (`26` phần tử trên `/calendar` — toàn bộ 24 nhãn giờ `00:00–23:00`, `12` phần tử trên `/dashboard`, `1` trên `/tasks`) nhưng không tồn tại trong `:root` hay `.dark` → rơi về màu đen `rgb(4, 4, 4)` làm rối phân cấp thị giác.
3. **Bất đồng nhất hệ hình khối (Shape System Mismatch):**
   - `/login`, `/register`, và `/settings` dùng `rounded-full` cho ô nhập liệu và nút bấm chính, tương phản hoàn toàn với hệ `rounded-[8px]` của toàn bộ ứng dụng và HelloHabit.
4. **Lỗi đồng bộ trạng thái Dashboard khi tạo thói quen (phát hiện trong lúc kiểm tra trực quan):**
   - Tạo thói quen từ modal trên `/dashboard` (`POST /api/v1/habits` 201) không gọi invalidate query `["dashboard"]`, khiến Dashboard vẫn hiện trạng thái rỗng cho đến khi tải lại trang. *(Ghi nhận để xử lý tách biệt, không nằm trong phạm vi sửa mã ở giai đoạn kiểm toán này.)*
