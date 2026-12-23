# Phân Tích Giao Diện Người Dùng (UI Analysis) — HelloHabit

> **Phạm vi kiểm tra:** Khảo sát trực tiếp trên Chrome ở 2 kích thước khung hình chuẩn **Desktop (`1440×900`)** và **Mobile (`390×844`)**, cả **Light Mode** lẫn **Dark Mode**, bao gồm trang tiếp thị `hellohabit.com` và toàn bộ màn hình ứng dụng web `app.hellohabit.com` qua chế độ khách chính thức.

---

## 1. Sơ Đồ Kiến Trúc Thông Tin & Điều Hướng (Information Architecture)

```mermaid
flowchart TD
    Landing["hellohabit.com (Landing Page)"]
    Tutorial["/tutorial (53 bài học + Tìm kiếm)"]
    Clip["/tutorial/clip/:slug (Video + Các bước)"]
    Support["/support"]
    Legal["/terms & /privacy"]
    WebWelcome["app.hellohabit.com/ (Welcome)"]
    SignIn["Cổng Đăng nhập (Apple / Google OAuth)"]
    Onboarding["Onboarding 8 bước (Showcase)"]
    GuestGate["Cổng Đồng bộ / Guest Mode"]

    Landing --> Tutorial --> Clip
    Landing --> Support
    Landing --> Legal
    Landing -->|"Continue on Web"| WebWelcome
    WebWelcome -->|"Đăng nhập"| SignIn
    WebWelcome -->|"Bắt đầu"| Onboarding --> GuestGate
    GuestGate -->|"Tiếp tục không cần tài khoản"| Track

    subgraph AppShell["Web App Shell (Left Black Rail trên Desktop / Bottom Tab Bar trên Mobile)"]
        Track["Tab 1: #/track (Hôm nay - Dashboard)"]
        Journal["Tab 2: #/log (Nhật ký)"]
        Calendar["Tab 3: #/schedule (Lịch)"]
        Settings["Tab 4: #/account (Cài đặt)"]
    end

    Track --> ViewsDrawer["Ngăn kéo Danh sách & Chế độ hiển thị"]
    Track --> Reports["#/track/reports (Báo cáo thói quen)"]
    Track --> Timer["#/track/timer (Bộ hẹn giờ)"]
    Track --> TaskModal["Modal Thêm Tác vụ nhanh"]
    Track --> AddHabit["#/track/add (Tạo thói quen)"]
    Track --> HabitDetail["#/track/details/:id (Theo dõi | Thống kê | Lịch sử)"]
    Journal --> NoteNew["#/log/new (Trình soạn ghi chú Rich Text)"]
    Calendar --> TaskModal
    Settings --> Tutorial
```

---

## 2. Phân Tích Giao Diện Trang Tiếp Thị (`hellohabit.com`)

### 2.1 Trang Chủ (`https://hellohabit.com/`)
- **Tham chiếu ảnh chụp:** [Desktop 1440×900](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/27/media_0.png) | [Mobile 390×844](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/517/media_0.png)
- **Cấu trúc bố cục:** Thiết kế **1 màn hình gọn gàng (single-viewport launchpad)**, không kéo dài nhiều section marketing truyền thống, tập trung chuyển đổi ngay sang Web / Mobile App:
  1. **Hero Brand Header:** Wordmark `HelloHabit` + biểu tượng dấu tích tròn; dòng phụ đề *"Simple habit tracking, made easy"*.
  2. **3-Row Animated Habit Marquee:** 3 hàng chip thói quen đa sắc màu trượt ngang liên tục (ví dụ: *Cook*, *Quit Gambling*, *Meditate*, *Deep Breathing*, *Quit Soda*, *Self Reflection*, *Drink Water*). Trên Desktop có lớp mờ chuyển trắng ở hai mép trái/phải; trên Mobile tràn sát hai cạnh `390px`.
  3. **Primary CTA Block:** Nút xanh indigo **`Continue on Web`** đặt nổi bật trên cùng -> đường phân cách ngang chữ `or` -> cặp nút đen **`Download on Android`** và **`Download on iOS`**.
  4. **Social Proof Stat Cards:** 2 thẻ xám nhạt `#F0F0F0` ngang nhau: `4.8 Stars / Worldwide Rating` (5 sao vàng) và `Over 5 Million / Habits Tracked` (5 vòng tròn tích màu sắc).
  5. **Footer Bar:** Dải nền `#F0F0F0` toàn chiều rộng chứa 4 nút (`Terms`, `Privacy`, `Support`, `Tutorial`) và dòng bản quyền `Copyright © 2024 RightLife, Inc.`.

### 2.2 Trang Thư Viện Hướng Dẫn (`/tutorial` & `/tutorial/clip/:slug`)
- **Tham chiếu ảnh chụp:** [Thư viện 53 bài học](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/48/media_0.png) | [Trình phát clip](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/69/media_0.png)
- Giao diện giống ứng dụng di động đặt trong cột trung tâm hẹp: thanh tiêu đề trên có nút quay lại `<`, tiêu đề `HelloHabit Tutorial`, icon hỗ trợ bên phải; danh sách bài học có icon tròn theo danh mục màu (Tác vụ màu xanh dương, Thói quen màu hồng/đỏ, Lịch màu tím, Widget màu ngọc), tiêu đề đậm, dòng hướng dẫn tóm tắt 1 dòng và mũi tên `>`.
- Trang chi tiết bài học phát video dọc quay trực tiếp ứng dụng di động kèm danh sách bước đánh số rõ ràng.

---

## 3. Phân Tích Giao Diện Cổng Vào & Onboarding (`app.hellohabit.com`)

### 3.1 Màn hình Chào mừng & Đăng nhập
- **Tham chiếu ảnh chụp:** [Welcome Desktop](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/82/media_0.png) | [Sign-In Mobile](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/549/media_0.png)
- Bố cục tối giản tuyệt đối căn giữa hoàn toàn trên nền trắng sạch: Logo `HelloHabit` + khẩu hiệu *"Tập trung, phát triển và sống tốt hơn"* -> đường kẻ ngang mảnh -> nút indigo `Bắt đầu >` -> dòng liên kết `Bạn đã có tài khoản? Đăng nhập`.
- Khi bấm `Đăng nhập`, giao diện chuyển thành 2 nút OAuth (`Tiếp tục với Apple` màu đen, `Tiếp tục với Google` nền trắng viền xám) và nút `Quay lại`. Không có ô nhập email/mật khẩu.

### 3.2 Trình Diễn Onboarding 8 Bước & Cổng Chế Độ Khách
- **Tham chiếu ảnh chụp:** [Today Mockup](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/98/media_0.png) | [Account / Guest Gate](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/161/media_0.png)
- Thanh tiến trình ngang màu indigo ở đỉnh trang; nền lưới ô vuông nhạt; ở giữa là khung điện thoại hiển thị màn hình mẫu sắc nét cho từng giá trị cốt lõi (Today, Reports, Calendar, Journal, Timer, Quit, Apple Health, Widgets); chân trang cố định hiển thị câu khẳng định *"HelloHabit giúp bạn..."* + cặp nút `< Quay lại` và `Tiếp theo >`.
- Bước cuối hiển thị minh họa đồng bộ đa thiết bị (`iOS, Android, macOS, Web`) với 3 lựa chọn: Google, Apple, hoặc **`Tiếp tục không cần tài khoản >`**.

### 3.3 Cơ Chế Mở Khóa Khung Ứng Dụng Lần Đầu (Progressive Shell Unlock)
- **Tham chiếu ảnh chụp:** [Empty State + Coachmark](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/183/media_0.png)
- Khi lần đầu vào `#/track` với 0 dữ liệu, HelloHabit cố ý **ẩn thanh điều hướng trái / dưới** và hiển thị thông báo khuyến khích tạo Công việc hoặc Thói quen đầu tiên kèm coachmark trỏ vào FAB `+`.
- Ngay khi người dùng tạo mục đầu tiên, toàn bộ 4 tab điều hướng và công tắc Dark Mode được mở khóa lập tức — giúp giảm choáng ngợp cho người dùng mới.

---

## 4. Giải Phẫu Giao Diện Từng Màn Hình Chính (Core App Views)

### 4.1 Bảng điều khiển — `Hôm nay` (`#/track`)
- **Tham chiếu ảnh chụp:** [Desktop Light](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/480/media_0.png) | [Desktop Dark](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/487/media_0.png) | [Mobile Light](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/519/media_0.png)
- **Top Bar:** Trái có cụm nút gộp `≡` (mở Ngăn kéo) + `📊` (Báo cáo thói quen); giữa là `Hôm nay` (hoặc tên ngày đang xem); phải là nút `⏱` (Bộ hẹn giờ).
- **Date Strip:** Dải chọn ngày nằm ngay dưới Top Bar; trên Desktop hiển thị tới ~20 ngày liên tiếp, cho phép nhìn trước sang tháng/năm sau (`1/1 '27`); trên Mobile hiển thị gọn 7 ngày trong tuần.
- **Khu vực nội dung phân nhóm thu gọn:**
  1. `Danh sách việc cần làm` (số đếm + nút tròn thu gọn `⌄`)
  2. `Thói quen hằng ngày` (số đếm + nút tròn thu gọn `⌄`)
  3. `Thói quen khác` (chứa thói quen Từ bỏ, thói quen chu kỳ tuần/tháng)
- **Lưới thẻ thích ứng:** Desktop dùng lưới 2 cột (cột dư hiển thị ô ghost mờ tạo cân đối); Mobile dùng danh sách 1 cột rộng tối đa.
- **Ngăn kéo `Danh sách / Bộ lọc` ([ảnh](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/402/media_0.png)):** Trượt từ trái sang, chứa 3 chế độ xem hệ thống (`Chế độ xem hôm nay`, `Tất cả công việc`, `Tất cả thói quen` kèm badge đếm), 4 chế độ hiển thị thói quen (`Thu gọn`, `Hằng tuần`, `Hằng tháng`, `Hằng năm`), ô tìm kiếm và nút quản lý danh sách ở đáy ngăn kéo.

### 4.2 Tạo Thói Quen (`#/track/add`)
- **Tham chiếu ảnh chụp:** [Danh mục gợi ý](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/226/media_0.png) | [Form Số lượng](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/234/media_0.png) | [Form Từ bỏ](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/466/media_0.png) | [Modal Lưu](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/250/media_0.png)
- **Bước 1 — Danh mục gợi ý:** Chia 5 khối lớn theo Loại theo dõi (`Số lượng`, `Từ bỏ`, `Nhật ký`, `Tâm trạng`, `Cân nặng`). Dưới mỗi khối là các hàng chip màu trượt ngang (có mũi tên `>` bên phải). Đáy màn hình cố định 2 nút `Tìm thói quen 🔍` và `Thói quen tùy chỉnh >`.
- **Bước 2 — Biểu mẫu cấu hình:** Header nhuộm màu thói quen đang chọn (`Thói quen mới / Uống nước`). Các hàng nhập liệu sạch sẽ với nút `?` giải thích cạnh mọi nhãn. Đáy cố định `Quay lại` và `Tiếp theo`.
- **Bước 3 — Modal Lời nhắc & Cài đặt bổ sung:** Nổi lên ngay trên bước 2, cho phép thêm lời nhắc và mở rộng các cài đặt nâng cao trước khi bấm `Lưu thói quen`.

### 4.3 Chi Tiết Thói Quen (`#/track/details/:id`)
- **Tham chiếu ảnh chụp:** [Tab Theo dõi](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/349/media_0.png) | [Tab Thống kê](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/419/media_0.png) | [Quit Detail Dark](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/496/media_0.png)
- Header nhuộm màu thói quen chứa nút `<`, tên thói quen, nút `•••` (Sửa/Xóa) và 3 sub-tab gạch chân: `Theo dõi` | `Thống kê` | `Lịch sử hoạt động`.
- **Tab Theo dõi (Thói quen Số lượng):**
  - Lịch tháng 7 cột (`T2–CN`): ô ngày có thanh phân đoạn nhỏ sát đáy và nền màu khi đã ghi nhận.
  - Thanh điều khiển ngày: Badge chuỗi `0 🔥`, pill ngày `Tháng 12 23`, bộ nút `< ◎ >`.
  - **Widget trung tâm đặc trưng:** Ô vuông bo góc có đường viền chia đoạn theo mục tiêu + mảng quạt mờ biểu diễn phần trăm, hai bên là nút tròn `-` và `+`.
  - 4 nút hành động đen xếp ngang: `# Nhập`, `⏱ Bộ hẹn giờ`, `⏭ Bỏ qua`, `📝 Ghi chú`.
  - Phía dưới là danh sách thẻ log theo giờ (`1 cốc — 23/12/26 04:20`).
- **Tab Theo dõi (Thói quen Từ bỏ):**
  - Thay cụm `- / +` bằng hộp đồng hồ tối có chấm màu chạy quanh viền thể hiện tiến độ tới cột mốc tiếp theo (`Cột mốc: 1 ngày — 0%`), cột nút bên phải gồm `Đặt lại`, `Tạm dừng`, `Ghi chú`, và thẻ `Kể từ...` hiển thị thời điểm bắt đầu bỏ.
- **Tab Thống kê:** 5 nút lọc kỳ (`Tất cả`, `Năm`, `Tháng`, `Tuần`, `Ngày`), thanh chọn khoảng thời gian `< Hôm nay >`, biểu đồ cột đơn giản sạch sẽ, cặp thẻ `Tổng` & `Trung bình`, khối `Kỷ lục thói quen` (`Chuỗi dài nhất`, nút `Xem tất cả Chuỗi liên tiếp`, Kỷ lục Hằng ngày / Hằng tuần / Hằng tháng / Hằng năm) và khối phân tích thời điểm tích cực nhất.

### 4.4 Báo Cáo Thói Quen (`#/track/reports`)
- **Tham chiếu ảnh chụp:** [Month Grid Live](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/369/media_0.png) | [Year Heatmap Mockup](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/106/media_0.png)
- Top bar có `<`, `Báo cáo thói quen`, nút lọc danh sách bên phải; bên dưới là bộ lọc 3 chế độ (`Tuần`, `Tháng`, `Năm`) và thanh điều hướng thời gian (`Tháng 12 2026 | < Hôm nay >`).
- Đáy trang cố định nút **`Lưu ảnh`** để xuất ảnh báo cáo.

### 4.5 Lịch (`#/schedule`)
- **Tham chiếu ảnh chụp:** [Desktop Calendar](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/328/media_0.png) | [Mobile Calendar](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/536/media_0.png) | [Populated Mockup](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/113/media_0.png)
- Header gồm nút `≡`, `Lịch`, `•••`, bên dưới là bộ chọn `Thg 12 2026 | < Hôm nay >`.
- Bảng tuần 7 cột (`T2–CN`), có **hàng Cả ngày (All-Day)** ở trên cùng cho tác vụ không đặt giờ (trên Mobile pill cắt gọn `Revi...`), bên dưới là lưới 24 giờ (`00:00–23:00`) với đường kẻ ngang đen kèm chấm tròn đánh dấu thời gian thực, các khối sự kiện nhuộm màu thói quen/tác vụ kèm biểu tượng chuông nhỏ ở góc dưới phải.

### 4.6 Nhật Ký (`#/log` & `#/log/new`)
- **Tham chiếu ảnh chụp:** [Timeline Empty](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/308/media_0.png) | [Populated Cards Mockup](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/121/media_0.png) | [Composer](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/314/media_0.png)
- **Dòng thời gian:** Top bar có nút Đánh dấu trang (trái), `Nhật ký`, `•••` (phải); hàng lọc gồm nút Tìm kiếm 🔍, dropdown `Tất cả nhãn ▾`, dropdown `Tất cả mục ▾`.
- **Trình soạn ghi chú:** Header hiển thị `Ghi chú mới` + ngày giờ tự động (`23 Thg 12, 04:19`), góc phải là nút Gắn nhãn 🏷 và `•••`; vùng soạn thảo trắng thoáng sạch; thanh công cụ định dạng nổi căn giữa phía dưới.

### 4.7 Bộ Hẹn Giờ (`#/track/timer`)
- **Tham chiếu ảnh chụp:** [Stopwatch](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/383/media_0.png) | [Countdown](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/390/media_0.png) | [Running Mockup](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/129/media_0.png)
- 2 sub-tab `Bấm giờ` và `Đếm ngược`; vùng chọn `Tập trung ?` (`Chọn Thói quen ▾`).
- **Bấm giờ:** Hộp chữ nhật tối hiển thị `00:00.00`, 2 nút `Vòng` và `Bắt đầu`.
- **Đếm ngược:** Bộ chọn `giờ : phút : giây` (`00 : 15 : 00`), khi chạy biến thành vòng tròn tiến độ lớn nhuộm màu thói quen + công tắc `Thông báo hoàn tất` + nhật ký thời gian `Start / Pause / Resume` bên dưới.

### 4.8 Cài Đặt (`#/account`)
- **Tham chiếu ảnh chụp:** [Settings Page](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/267/media_0.png)
- Từ trên xuống: Avatar người dùng + thẻ `Tạo tài khoản — Sao lưu dữ liệu & đồng bộ trên các thiết bị` (ở chế độ khách), thanh tìm kiếm toàn tài khoản, cặp nút `Yêu cầu hỗ trợ` (đen) & `Hướng dẫn` (xám), nhóm thu gọn `Cài đặt ứng dụng` dạng danh sách hàng (Giao diện, Đồng bộ lịch, Kiểu phông chữ, Cỡ chữ, Bắt đầu tuần, Chế độ hẹn giờ mặc định...), và thanh CTA indigo `★ HelloHabit Premium — Xem ưu đãi đăng ký` neo cố định ở đáy màn hình.

---

## 5. Bảng So Sánh Bố Cục Responsive: Desktop vs Mobile

| Tiêu chí | Desktop (`1440×900`) | Mobile (`390×844`) | Điểm lưu ý khi thiết kế Web Responsive |
|---|---|---|---|
| **Khung điều hướng chính** | Thanh dọc đen bên trái (`~80px`), có Logo + 4 tab + Công tắc Dark/Light | Thanh ngang dưới đáy (`56px`), chỉ còn 4 tab; ẩn Logo & công tắc Dark/Light nhanh | Breakpoint đề xuất: `< 768px` dùng Bottom Bar; `>= 768px` dùng Left Rail |
| **Vùng nội dung chính** | Cột trung tâm `max-width: 960px` có 2 dải gutter xám/đen hai bên | Toàn chiều rộng `100%`, không có gutter ngoài | Đảm bảo độ rộng đọc thoải mái trên màn hình lớn mà không bị loãng |
| **Lưới Dashboard (`#/track`)** | 2 cột bằng nhau + ô ghost placeholder khi lẻ | 1 cột xếp dọc gọn gàng | Dùng CSS Grid `grid-template-columns: repeat(2, minmax(0, 1fr))` trên `>= 900px` |
| **Dải ngày (`Date Strip`)** | Hiển thị ~20 ngày liên tiếp ngang toàn bề rộng | Hiển thị 7 ngày (`T2–CN`) | Hỗ trợ cuộn ngang mượt + nút cuộn nhanh về `Hôm nay` |
| **Lưới Báo cáo tháng** | 6 cột thẻ lịch tháng | 2–3 cột tự co giãn | Responsive grid `repeat(auto-fill, minmax(150px, 1fr))` |
| **Lịch tuần (`#/schedule`)** | 7 cột rộng rãi, đọc đủ tên khối sự kiện | 7 cột hẹp, pill All-Day bị cắt ngắn (`Revi...`) | Trên mobile nên cân nhắc hỗ trợ thêm chế độ xem 1 ngày hoặc 3 ngày (tùy chọn P1/P2) ngoài 7 ngày |
| **Landing Page CTAs & Footer** | 2 nút Store nằm ngang; Footer 4 nút ngang có icon | 2 nút Store xếp dọc; Footer thành lưới `2×2` ẩn icon | Đảm bảo nút cảm ứng tối thiểu `44×44px` trên mobile |
| **Hộp thoại Modal** | Hộp nổi căn giữa màn hình (`max-width: 440px–520px`) | Hộp căn giữa rộng `~92%` hoặc trượt bottom-sheet tránh bị bàn phím ảo che | Lưu ý xử lý `visualViewport` trên mobile khi mở bàn phím cho Task Quick-Add & Journal Composer |

---

## 6. Đánh Giá Điểm Mạnh & Điểm Có Thể Cải Thiện Cho Phiên Bản Web Của Chúng Ta

### Điểm mạnh cần giữ nguyên
- Tốc độ thao tác cực nhanh (1 chạm tăng tiến độ, thêm nhiều tác vụ liên tục không cần đóng modal).
- Tách bạch rõ `Tác vụ`, `Thói quen hằng ngày` và `Thói quen khác` ngay trên một màn hình `Hôm nay`.
- Thẩm mỹ trung tính phẳng + màu ngữ cảnh thích ứng Light/Dark tạo cảm giác cao cấp, không rối mắt.

### Điểm hạn chế của Flutter Web hiện tại mà ứng dụng Web-Native của chúng ta có thể làm tốt hơn
- **DOM & Accessibility:** `app.hellohabit.com` render bằng Flutter Canvas nên không thể chọn/bôi đen chữ tự nhiên, khó dùng phím tắt trình duyệt, SEO/screen-reader kém. Phiên bản Web chuẩn DOM sẽ khắc phục triệt để và bổ sung phím tắt (`N` tạo nhanh, `T` mở Timer, `/` tìm kiếm).
- **Kéo-thả trực quan trên Desktop:** Trên Lịch tuần (`#/schedule`) và sắp xếp thứ tự thói quen/tác vụ, giao diện web-native có thể hỗ trợ kéo-thả (drag-and-drop) mượt mà bằng chuột.
- **Độ cắt chữ (truncation) trên Mobile Calendar:** Ở lưới 7 cột trên màn hình `390px`, tiêu đề tác vụ bị cắt rất ngắn (`Revi...`); có thể bổ sung chế độ chuyển đổi `Tuần (7 ngày) / 3 Ngày / Ngày` để dễ đọc hơn trên điện thoại.
