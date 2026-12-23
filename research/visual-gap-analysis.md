# Phân Tích Khoảng Cách Trực Quan (Visual Gap Analysis) & Lộ Trình Thiết Kế Lại

> **Cơ sở so sánh:** Đối chiếu trực tiếp 29 ảnh chụp tham chiếu (`hellohabit.com` / `app.hellohabit.com`) với 23 ảnh chụp ứng dụng hiện tại (`localhost:3000`) và thông số `getComputedStyle` đo trên cùng khung nhìn `1440×900`, `768×1024`, `390×844`.
>
> **Thang ưu tiên:**
> - **P0 — Nghiêm trọng (Critical Visual Gaps):** Sai lệch cốt lõi về kiến trúc hình ảnh, lỗi CSS cascade, ẩn/đè chữ, mất định vị màn hình đầu tiên, làm ứng dụng trông khác biệt rõ rệt hoặc kém chuyên nghiệp so với HelloHabit.
> - **P1 — Quan trọng (Major Improvements):** Cải thiện rõ rệt tính thẩm mỹ, độ nhất quán giữa các màn hình, bố cục biểu đồ/lịch/thẻ và trải nghiệm Dark Mode.
> - **P2 — Tinh chỉnh (Minor Refinements):** Các chi tiết hoàn thiện tinh xảo (micro-interactions, thanh cuộn tùy chỉnh, thẻ ghost placeholder, icon stroke polish).

---

## A. BỐ CỤC (LAYOUT)

### GAP-A1: Trật tự nội dung & Độ phồng chiều dọc trên Dashboard (`Above-the-Fold Bloat`)
1. **Hình thức tham khảo:** Ngay dưới TopAppBar (`64px`) là `DateStrip` trải ngang liền mạch (`60px`), và ngay bên dưới (`y ≈ 160px`) là danh sách Tác vụ & Thói quen trong ngày dạng lưới 2 cột gọn gàng — hiển thị tới 10–12 thói quen trên 1 màn hình `900px` ([reference/17](file:///c:/project/copy_hellohabit/research/screenshots/reference/17-track-desktop-light-partial.png), [reference/26](file:///c:/project/copy_hellohabit/research/screenshots/reference/26-track-desktop-dark-grid.png)).
2. **Hình thức hiện tại:** Trên `/dashboard` xếp chồng 4 khối lớn phía trên danh sách thói quen: Thẻ Chào mừng + Tìm kiếm + 4 nút thao tác (`165px`) → Hộp DateStrip (`76px`) → 2 thẻ KPI (`140px`) → Biểu đồ tuần trống rộng (`240px`), đẩy `Thói quen trong ngày` xuống tận **`y = 813px`** trên Desktop và **`y = 1057px`** trên Mobile ([current/03](file:///c:/project/copy_hellohabit/research/screenshots/current/03-dashboard-desktop-light-top.png), [current/20](file:///c:/project/copy_hellohabit/research/screenshots/current/20-dashboard-mobile-390.png)).
3. **Vấn đề:** Người dùng mở ứng dụng theo dõi thói quen hằng ngày nhưng **không nhìn thấy thói quen nào trên màn hình đầu tiên** (đặc biệt trên điện thoại phải cuộn 2 màn hình mới tới nút check-in). Dashboard trông giống trang quản trị doanh nghiệp nặng nề hơn là công cụ năng suất tối giản tốc độ cao.
4. **Đề xuất sửa chữa:** Tái cấu trúc phân tầng `/dashboard` theo đúng tinh thần HelloHabit: đưa `DateStrip` liền sát ngay dưới `TopAppBar` (full-bleed bên phải rail), đặt một thanh tóm tắt gọn (1 dòng compact KPI pill: Tiến độ hôm nay `%` · Chuỗi hiện tại `🔥` · nút xem Biểu đồ tuần thu gọn/mở rộng) hoặc đặt Biểu đồ tuần & Hoạt động gần đây **xuống dưới** danh sách Tác vụ & Thói quen trong ngày, sao cho `Thói quen trong ngày` xuất hiện ngay tại `y ≤ 210px`.
5. **Mức độ ưu tiên:** **P0**

### GAP-A2: Độ tương phản nền 3 tầng (White-on-White Dashboard Canvas)
1. **Hình thức tham khảo:** Light Mode sử dụng 3 tầng sáng rõ rệt: Gutter ngoài `#F2F2F2` → Vùng cột Track `#E6E6E6` (có viền dọc `1px` hai bên) → Thẻ trắng `#FFFFFF` sắc nét. Dark Mode dùng OLED `#000000` (Rail + Header + Gutter) → `#141414` (Cột Track) → `#1E1E1E` (Thẻ).
2. **Hình thức hiện tại:** `AppShell` gán `<main>` nền `#FFFFFF` (`--surface-canvas`) cho mọi trang kể cả Dashboard, khiến thẻ `#FFFFFF` nằm bệt trên nền `#FFFFFF` thiếu chiều sâu kiến trúc; ở Dark Mode `<header>` có nền xám `#242424` thay vì `#000000` liền mạch với thanh bên.
3. **Vấn đề:** Giao diện Light Mode bị phẳng mờ, thiếu cảm giác "cửa sổ làm việc" tách bạch các thẻ như HelloHabit.
4. **Đề xuất sửa chữa:** Hỗ trợ prop `canvasVariant="tinted" | "plain"` trong `AppShell`: dùng `--surface-canvas-tinted` (`#E6E6E6` Light / `#141414` Dark) kèm `border-x border-[var(--border-subtle)]` cho cột nội dung `960px` trên các màn hình dạng danh sách thẻ (Dashboard, Habits, Tasks, Journal, Reports), và dùng `#000000` cho `TopAppBar` & `DateStrip` ở Dark Mode.
5. **Mức độ ưu tiên:** **P0**

### GAP-A3: Bố cục `DateStrip` đóng hộp & Lỗi cuộn lệch trên Mobile/Tablet
1. **Hình thức tham khảo:** `DateStrip` trải ngang liền khối ngay dưới Header (`border-b`), hiển thị ~24 ngày trên Desktop, ~11 ngày trên Tablet, và **vừa khít 7 ngày `T2–CN`** trên Mobile (`390px`) không lộ thanh cuộn Windows ([reference/29](file:///c:/project/copy_hellohabit/research/screenshots/reference/29-track-mobile-390-light.png)).
2. **Hình thức hiện tại:** `DateStrip` bị đóng hộp bo góc nằm giữa trang, luôn render 15 ô nên trên Mobile cuộn mặc định về bên trái (`T4 16..T3 22`) làm **Hôm nay (`T4 23`) biến mất khỏi màn hình**, kèm thanh cuộn ngang xám dày của Windows ([current/19](file:///c:/project/copy_hellohabit/research/screenshots/current/19-dashboard-tablet-768.png), [current/20](file:///c:/project/copy_hellohabit/research/screenshots/current/20-dashboard-mobile-390.png)).
3. **Vấn đề:** Người dùng di động tưởng ứng dụng hiển thị sai ngày và phải cuộn ngang thủ công mỗi lần mở app.
4. **Đề xuất sửa chữa:** Đặt `DateStrip` vào `subHeaderSlot` full-bleed dưới `TopAppBar`; trên `< 768px` hiển thị chính xác 7 ô ngày trong tuần (`grid-cols-7`), trên `>= 768px` ẩn thanh cuộn native (`scrollbar-none`) và tự động `scrollIntoView({ inline: "center" })` vào ngày đang chọn + hiện nút pill `Hôm nay` khi rời khỏi ngày hiện tại.
5. **Mức độ ưu tiên:** **P0**

### GAP-A4: Vị trí FAB `+` bị thừa trên Desktop và che chữ trên Tablet/Mobile
1. **Hình thức tham khảo:** Trên Desktop, FAB `+` neo gọn ở góc dưới-phải **bên trong ranh giới cột `960px`** (không trôi ra vùng gutter ngoài) và là điểm tạo mới duy nhất nên không lặp lại với nút top bar; góc dưới-trái cột `960px` dành cho nút nổi `↩ Hoàn tác` & `📝 Ghi chú`.
2. **Hình thức hiện tại:** FAB cố định `right-6 bottom-6` trôi tách rời ngoài vùng gutter xám trên Desktop (lặp lại chức năng với 2 nút `Tạo thói quen` / `Tạo nhiệm vụ` ở đầu trang), còn trên Mobile/Tablet lại đè trực tiếp lên chữ `"Kỷ lục cao nhất: 1"` và `"+ Thêm nhiệm vụ"` ([current/19](file:///c:/project/copy_hellohabit/research/screenshots/current/19-dashboard-tablet-768.png), [current/20](file:///c:/project/copy_hellohabit/research/screenshots/current/20-dashboard-mobile-390.png)).
3. **Vấn đề:** Lặp thao tác tạo mới gây nhiễu thị giác và che khuất dữ liệu người dùng.
4. **Đề xuất sửa chữa:** Bỏ hàng 4 nút QuickActionsBar dư thừa ở trên Dashboard (chuyển Lịch & Báo cáo lên đúng vị trí TopAppBar như HelloHabit), neo FAB `+` vào cạnh phải của cột nội dung `960px`, tăng `pb-28` trên mobile và đẩy Toast stack lên cao hơn vùng FAB.
5. **Mức độ ưu tiên:** **P1**

### GAP-A5: Lưới 2 cột thiếu ô Ghost Placeholder khi số lượng thẻ lẻ
1. **Hình thức tham khảo:** Khi một nhóm có số thói quen lẻ trên lưới 2 cột Desktop/Tablet, HelloHabit đặt một thẻ rỗng bán trong suốt cùng kích thước ở cột phải để cân bằng nhịp thị giác ([reference/17](file:///c:/project/copy_hellohabit/research/screenshots/reference/17-track-desktop-light-partial.png)).
2. **Hình thức hiện tại:** Thẻ thứ 3 (`Thiền định`) nằm lẻ loi một bên với khoảng trống trắng lớn bên phải ([current/04](file:///c:/project/copy_hellohabit/research/screenshots/current/04-dashboard-desktop-light-scroll.png)).
3. **Vấn đề:** Giảm độ chỉn chu kiến trúc của lưới 2 cột.
4. **Đề xuất sửa chữa:** Bổ sung `GhostCardSlot` (`aria-hidden="true"`, nền `rgba(255,255,255,0.45)` Light / `rgba(255,255,255,0.03)` Dark, cao `56px`, chỉ hiển thị ở `md:block`) khi `items.length % 2 === 1`.
5. **Mức độ ưu tiên:** **P2**

---

## B. KIỂU CHỮ (TYPOGRAPHY)

### GAP-B1: Không tải phông chữ `Inter` — Rơi về `Segoe UI`
1. **Hình thức tham khảo:** `hellohabit.com` tải `Inter` variable (`100–900`, WOFF2) sắc nét, nét chữ hình học cân đối, số `tabular-nums` rõ ràng.
2. **Hình thức hiện tại:** `document.fonts` xác nhận **0 phông ứng dụng được tải**; `globals.css` gọi `var(--font-sans, "Inter")` nhưng chưa từng khai báo `@font-face` cục bộ, khiến Windows hiển thị `Segoe UI` mặc định.
3. **Vấn đề:** Toàn bộ ứng dụng mất đi chất thẩm mỹ tối giản hiện đại của HelloHabit; độ dày nét (`font-weight: 500/600`) trên `Segoe UI` kém tinh tế và chênh lệch giữa Windows/macOS.
4. **Đề xuất sửa chữa:** Đóng gói tự lưu trữ (self-host) bộ WOFF2 `Inter` (Latin + Vietnamese subset, weights `400/500/600/700`) vào `frontend/public/fonts/` và khai báo `@font-face` (hoặc `next/font/local` — hoạt động 100% offline không cần mạng khi build!) để gán biến `--font-sans`.
5. **Mức độ ưu tiên:** **P0**

### GAP-B2: Biến CSS `--text-tertiary` chưa được định nghĩa (39 phần tử lỗi)
1. **Hình thức tham khảo:** Nhãn giờ lịch (`00:00–23:00`), placeholder tìm kiếm, ngày phụ và biểu tượng chuỗi `0` dùng xám nhạt dịu mắt (`#8C8C8C` Light / `#6E6E6E` Dark) tạo phân cấp rõ ràng 3 mức chữ.
2. **Hình thức hiện tại:** `var(--text-tertiary)` không tồn tại trong `globals.css`, khiến 26 nhãn trên `/calendar`, 12 nhãn trên `/dashboard` và ô search trên `/tasks` rơi về màu chữ chính gần đen `rgb(4, 4, 4)` ([current/12](file:///c:/project/copy_hellohabit/research/screenshots/current/12-calendar-week-desktop-1440.png)).
3. **Vấn đề:** Phá vỡ hệ phân cấp thông tin (nhãn giờ lịch nổi ngang bằng tiêu đề sự kiện; placeholder tìm kiếm nhìn giống chữ đã nhập).
4. **Đề xuất sửa chữa:** Định nghĩa chính thức `--text-tertiary: #8a8a8a` (Light) và `--text-tertiary: #737373` (Dark) trong `design-system-v2.md` / `globals.css`.
5. **Mức độ ưu tiên:** **P0**

### GAP-B3: Thiếu tỷ lệ cỡ chữ đồng nhất cho Tiêu đề trang và Nhãn thẻ
1. **Hình thức tham khảo:** Tiêu đề Header `18px Bold (700)`, tiêu đề nhóm `14–15px Bold (700)`, nhãn pill thói quen `13.5–14px SemiBold (600)`, số tiến độ `13.5–14px Bold (700) tabular-nums`.
2. **Hình thức hiện tại:** Nhiều trang lặp lại 2 thẻ `<h1>` (1 trong `TopAppBar`, 1 nữa ở đầu nội dung như trên `/dashboard`, `/settings`, `/quit`, `/timer`), cỡ chữ trên nút hành động chỉ `12px` nhỏ và kém trọng lượng.
3. **Vấn đề:** Gây dư thừa tiêu đề lặp lại và sai ngữ nghĩa cấu trúc heading (`h1` trùng lặp).
4. **Đề xuất sửa chữa:** Chuẩn hóa 1 `<h1>` duy nhất trong `TopAppBar` (`18px/700`), hạ tiêu đề nhóm trong trang xuống `<h2>` (`15px/700`) và áp dụng thang typography tập trung trong `design-system-v2.md`.
5. **Mức độ ưu tiên:** **P1**

---

## C. PHONG CÁCH TRỰC QUAN (VISUAL STYLE)

### GAP-C1: Lỗi Cascade Tailwind CSS v4 ghi đè toàn bộ màu viền (`* { border-color }`)
1. **Hình thức tham khảo:** Ô ngày đang chọn có viền đậm `#7A7A7A`, checkbox hoàn thành có viền xanh đồng màu nền, ô nhập lỗi có viền đỏ rõ ràng, nút `+` có viền màu thói quen.
2. **Hình thức hiện tại:** Trong `globals.css`, dòng `* { border-color: var(--border-subtle); }` đặt ngoài `@layer base`, ghi đè **100% các utility class `border-*`** của Tailwind v4 về `rgb(229, 229, 229)` (xác minh trực tiếp trên `DateStrip` ngày đang chọn và `TaskCheckbox` trong [current/03](file:///c:/project/copy_hellohabit/research/screenshots/current/03-dashboard-desktop-light-top.png) & [current/04](file:///c:/project/copy_hellohabit/research/screenshots/current/04-dashboard-desktop-light-scroll.png)).
3. **Vấn đề:** Mọi trạng thái chọn (selected), lỗi (error), quá hạn (overdue) và hoàn thành (completed) đều mất viền nhấn màu.
4. **Đề xuất sửa chữa:** Bọc quy tắc reset vào `@layer base { *, ::after, ::before { border-color: var(--border-subtle); } }`. Đây là 1 thay đổi 3 dòng nhưng sửa triệt để hàng chục lỗi hiển thị viền trên toàn bộ ứng dụng.
5. **Mức độ ưu tiên:** **P0**

### GAP-C2: Lỗi tương phản nút Primary Dark (`#1E1E1E` / `#2C2C2C`) trong Dark Mode
1. **Hình thức tham khảo:** Ở Dark Mode ([reference/26](file:///c:/project/copy_hellohabit/research/screenshots/reference/26-track-desktop-dark-grid.png)), nút `+` trên thẻ thói quen dùng khung vuông viền mảnh `1.5px solid #4A4A4A` nền tối đồng bộ (không phải khối đặc đen), và nút CTA chính dùng nền sáng hơn hoặc màu thương hiệu `#5B6AC0` để tách biệt rõ khỏi thẻ `#1E1E1E`.
2. **Hình thức hiện tại:** Ở Dark Mode ([current/18](file:///c:/project/copy_hellohabit/research/screenshots/current/18-dashboard-desktop-dark-scroll.png)), nút `+` và nút `Tạo nhiệm vụ` có nền `#2C2C2C` không viền đặt trên thẻ `#242424` → gần như hòa lẫn thành nút bị vô hiệu hóa.
3. **Vấn đề:** Giảm nghiêm trọng khả năng nhận diện thao tác (affordance) ở chế độ tối.
4. **Đề xuất sửa chữa:** Tách rõ token nút Dark Mode: nút `+` chuyển sang kiểu khung viền tiến độ phân đoạn (giống HelloHabit), còn nút `primary` (ink) ở Dark Mode đảo cực sang nền sáng `#F2F2F2` chữ `#111111` (hoặc có viền `#4A4A4A` rõ nét) đảm bảo tương phản WCAG AA `>= 7:1`.
5. **Mức độ ưu tiên:** **P0**

### GAP-C3: Xung đột hệ bo góc (`rounded-full` trên Auth & Settings vs `8px` toàn app)
1. **Hình thức tham khảo:** Toàn bộ ô nhập liệu, nút CTA, thẻ, dropdown trên mọi màn hình đều tuân thủ thống nhất góc bo kỹ thuật `8px` / `10px` (chỉ nút tròn icon và công tắc mới dùng `9999px`).
2. **Hình thức hiện tại:** Các ô input và nút chính trên `/login`, `/register`, `/settings` hiển thị bo tròn hoàn toàn `rounded-full` ([current/01](file:///c:/project/copy_hellohabit/research/screenshots/current/01-login-desktop-1440.png), [current/14](file:///c:/project/copy_hellohabit/research/screenshots/current/14-settings-desktop-1440.png)), đồng thời màu nút chính trên `/login` (đen) khác với `/register` (indigo `#5B6AC0`).
3. **Vấn đề:** Tạo cảm giác chắp vá như 2 thiết kế khác nhau ghép lại.
4. **Đề xuất sửa chữa:** Thống nhất toàn bộ Input & Button CTA về `--radius-sm` (`8px`) và dùng 1 quy tắc màu CTA nhất quán (`--brand-primary` `#5B6AC0` cho các hành động Auth/khởi tạo chính).
5. **Mức độ ưu tiên:** **P1**

### GAP-C4: Pill tên thói quen bị chật vì nhồi thêm Icon
1. **Hình thức tham khảo:** Pill tên thói quen chỉ chứa **text đậm trên nền màu đặc** (`padding: 7px 11px`, `border-radius: 7px`), giúp tên thói quen đọc rõ ràng ngay cả trên màn hình hẹp và không tạo rối mắt khi có 10+ thói quen ([reference/26](file:///c:/project/copy_hellohabit/research/screenshots/reference/26-track-desktop-dark-grid.png)).
2. **Hình thức hiện tại:** Mỗi pill thói quen đặt thêm 1 icon `16px` bên trái chữ, làm pill dài hơn ~24px và góp phần gây đè chữ ở Tablet `768px` ([current/19](file:///c:/project/copy_hellohabit/research/screenshots/current/19-dashboard-tablet-768.png)).
3. **Vấn đề:** Lãng phí chiều ngang quý giá trong lưới 2 cột và làm giảm độ tối giản đặc trưng của HelloHabit.
4. **Đề xuất sửa chữa:** Gỡ icon khỏi pill tên thói quen trên lưới Dashboard/Habits (giữ icon ở Habit Detail banner, Presets, và Reminders) để pill gọn, sạch và đọc nhanh hơn.
5. **Mức độ ưu tiên:** **P1**

---

## D. CÁC THÀNH PHẦN (COMPONENTS)

### GAP-D1: Thanh tiêu đề `TopAppBar` chật chội & lệch chuẩn điều hướng
1. **Hình thức tham khảo:** Trái là cụm pill gộp `[☰ | 📊]` (Mở bộ lọc + Mở Báo cáo); Giữa là tiêu đề `Hôm nay` căn giữa tuyệt đối; Phải là nút vuông `[⏱]` (Mở Bộ đếm giờ). Không có nút Đăng xuất trên thanh tiêu đề (Đăng xuất nằm trong Cài đặt).
2. **Hình thức hiện tại:** Trái chỉ có 1 nút `☰` rời rạc; Phải đặt nút `Đăng xuất` ở mọi trang, và trên Mobile chen thêm pill chữ dài `"Chế độ tối"` khiến tiêu đề `"Hôm nay"` bị lệch trái ([current/20](file:///c:/project/copy_hellohabit/research/screenshots/current/20-dashboard-mobile-390.png)).
3. **Vấn đề:** Phá vỡ bố cục đối xứng trên Mobile, lãng phí vị trí vàng trên TopAppBar cho hành động hiếm dùng (`Đăng xuất`) thay vì lối tắt `Báo cáo` & `Bộ đếm giờ`.
4. **Đề xuất sửa chữa:** Chuyển nút `Đăng xuất` vào `/settings` và chân ngăn kéo điều hướng; tái cấu trúc `TopAppBar` theo đúng 3 cụm cân đối: Trái `[☰ | 📊]` (nhóm bo `10px`), Giữa tiêu đề căn giữa tuyệt đối, Phải `[⏱]` (hoặc icon mặt trời/trăng dạng `36×36px` không chữ trên Mobile).
5. **Mức độ ưu tiên:** **P0**

### GAP-D2: Thẻ Thói quen (`DashboardHabitCard` & `HabitCard`) — Trùng lặp nút, Đè chữ Tablet & Ẩn tiến độ Mobile
1. **Hình thức tham khảo:** Chiều cao gọn `56px`, chỉ có **1 nút hành động vuông `36×36px`** bên phải với viền phân đoạn theo tiến độ; nhấn vào thẻ/pill mở chi tiết để nhập số tùy chỉnh hoặc bấm nhanh `+` tăng theo bước; **luôn hiển thị phân số tiến độ (`2 / 8 ly`) ở cả Desktop, Tablet lẫn Mobile** ([reference/27](file:///c:/project/copy_hellohabit/research/screenshots/reference/27-track-tablet-768-light.png), [reference/29](file:///c:/project/copy_hellohabit/research/screenshots/reference/29-track-mobile-390-light.png)).
2. **Hình thức hiện tại:**
   - Có tới 2 nút (`#` + `+`) chiếm `84px` bên phải.
   - Ở Tablet `768px`, `🔥 0` va chạm trực tiếp vào `0 / 30 phút` thành **`🔥 00 / 30 phút`** ([current/19](file:///c:/project/copy_hellohabit/research/screenshots/current/19-dashboard-tablet-768.png)).
   - Ở Mobile `390px`, class `hidden sm:inline` trên nhãn tiến độ khiến **toàn bộ tiến độ biến mất hoàn toàn** trên `/dashboard` và `/habits` ([current/21](file:///c:/project/copy_hellohabit/research/screenshots/current/21-habits-mobile-390.png)).
   - Thói quen nhị phân đã hoàn thành (`Thiền định`) bị vô hiệu hóa nút tick nên không thể hoàn tác 1 chạm.
3. **Vấn đề:** Lỗi hiển thị nghiêm trọng trên cả Tablet và Mobile; thiếu nhất quán giữa thẻ trên `/dashboard` và `/habits`.
4. **Đề xuất sửa chữa:** Hợp nhất thành **1 component `HabitTrackCard` duy nhất** (`height: 56px`): bỏ nút `#` thừa khỏi mặt thẻ (đưa vào quick-popover khi nhấn vào số tiến độ hoặc trong trang chi tiết), luôn hiển thị tiến độ (`tabular-nums whitespace-nowrap`) ở mọi kích thước màn hình nhờ bỏ icon trong pill và thêm `min-w-0` + `gap-2`, thay nút `+` đen đặc bằng **ô vuông `36×36px` có viền tiến độ SVG phân đoạn** theo màu thói quen, và cho phép nhấn lại nút ✓ (hoặc nút nổi Undo) để hoàn tác.
5. **Mức độ ưu tiên:** **P0**

### GAP-D3: Báo cáo Tháng (`/analytics/reports`) — Lưới `15 + 15 + 1` biến dạng
1. **Hình thức tham khảo:** Chế độ Tháng hiển thị lưới **6 cột các thẻ mini-calendar** (mỗi thẻ là 1 lịch 7 cột `T2–CN` với các ô vuông nhỏ bo `4px` tô màu thói quen, tiêu đề + `%` ở trên, nút `Lưu ảnh` ở dưới) ([reference/19](file:///c:/project/copy_hellohabit/research/screenshots/reference/19-reports-month-1440.png)).
2. **Hình thức hiện tại:** Mỗi thói quen là 1 thẻ ngang rộng `920px` chứa lưới `grid-cols-15` (31 ô xếp `15 + 15 + 1` hình chữ nhật dẹt với **1 ô lẻ trơ trọi trên hàng 3**) ([current/13](file:///c:/project/copy_hellohabit/research/screenshots/current/13-reports-month-desktop-1440.png)).
3. **Vấn đề:** Khó đọc theo tuần, lãng phí 70% diện tích màn hình và nhìn như lỗi bố cục.
4. **Đề xuất sửa chữa:** Thiết kế lại thẻ báo cáo Tháng thành **lưới mini-calendar responsive (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4` hoặc `6` cột)**, bên trong mỗi thẻ là ma trận `grid-cols-7` các ô vuông `aspect-square` căn đúng thứ trong tuần (`T2–CN`).
5. **Mức độ ưu tiên:** **P0**

### GAP-D4: Lịch (`/calendar`) — Mở lúc `00:00`, cắt chữ khối giờ & đặt sai hàng sự kiện
1. **Hình thức tham khảo:** Lưới tuần 7 cột gọn gàng bắt đầu trong khung giờ hoạt động, các khối sự kiện nhuộm màu đọc rõ giờ + tên + biểu tượng chuông nhỏ, toolbar 1 dòng thanh thoát ([reference/07](file:///c:/project/copy_hellohabit/research/screenshots/reference/07-preview-calendar-week.png), [reference/21](file:///c:/project/copy_hellohabit/research/screenshots/reference/21-calendar-desktop-1440.png)).
2. **Hình thức hiện tại:** Mở mặc định tại `00:00` (7 tiếng trống rỗng chiếm hết màn hình), nhãn `08:00` trên khối `Uống nước` bị **cắt dọc ở mép dưới**, tác vụ có giờ (`14:00`, `18:00`) bị đẩy vào hàng `Cả ngày`, toolbar trên Mobile rớt thành **3 hàng cao `180px`** ([current/12](file:///c:/project/copy_hellohabit/research/screenshots/current/12-calendar-week-desktop-1440.png), [current/23](file:///c:/project/copy_hellohabit/research/screenshots/current/23-calendar-mobile-390.png)).
3. **Vấn đề:** Trải nghiệm Lịch kém thực tế và lỗi cắt chữ nhìn rất rõ.
4. **Đề xuất sửa chữa:** Tự động cuộn lưới lịch tới `07:00` (hoặc giờ hiện tại `- 1h`) khi mount; tăng `min-height` khối sự kiện (hoặc gộp 1 dòng `08:00 · Uống nước` cho khối `<= 30 phút`); gom toolbar về 1–2 dòng gọn trên Mobile; kiểm tra lại render timed tasks trên lưới giờ ở bước triển khai.
5. **Mức độ ưu tiên:** **P1**

### GAP-D5: Hộp thoại Tạo Thói Quen (`HabitFormDialog`) quá dài & Biểu mẫu native thô
1. **Hình thức tham khảo:** Quy trình 2 bước mạch lạc: Danh mục gợi ý chip màu trượt ngang → Form hàng 2 cột sạch sẽ có header nhuộm màu thói quen → Modal Lời nhắc & Lưu nhỏ gọn. Dropdown dùng pill xám bo góc tùy chỉnh.
2. **Hình thức hiện tại:** Nhồi toàn bộ Preset, Tên, Mô tả, Danh mục, Ngày, 20 Icon, 24 Màu, Loại theo dõi, Hướng, Chu kỳ, Tần suất, Lời nhắc vào **1 modal cao `823px`** phải cuộn dài với thanh cuộn Windows; các thẻ `<select>` native có mũi tên sát mép phải ([current/06](file:///c:/project/copy_hellohabit/research/screenshots/current/06-modal-create-habit.png), [current/11](file:///c:/project/copy_hellohabit/research/screenshots/current/11-tasks-desktop-1440.png)).
3. **Vấn đề:** Gây choáng ngợp cho người dùng mới tạo thói quen đầu tiên.
4. **Đề xuất sửa chữa:** Chia `HabitFormDialog` thành 2 bước/tab gọn (`1. Cơ bản & Mục tiêu` → `2. Lịch trình & Lời nhắc`, giữ `max-height: min(640px, 85vh)`), chuẩn hóa component `Select` thống nhất padding phải (`pr-9`) và mũi tên Lucide `ChevronDown`.
5. **Mức độ ưu tiên:** **P1**

### GAP-D6: Chi tiết Thói quen (`/habits/[id]`) & Biểu đồ Thống kê thiếu hoàn thiện
1. **Hình thức tham khảo:** Header nhuộm màu full-width kết nối liền 3 sub-tab gạch chân (`Theo dõi | Thống kê | Lịch sử hoạt động`); lưới lịch tháng có khung đánh dấu tuần hiện tại; widget tiến độ trung tâm là ô vuông bo `16px` phân đoạn kẹp giữa hai nút tròn `-` và `+`; log hoạt động hiển thị tiếng Việt tự nhiên.
2. **Hình thức hiện tại:** Dùng `SegmentedControl` tách rời dưới banner bo góc; lưới lịch tháng bị kéo dẹt thành hình chữ nhật rộng; log hoạt động bị lọt chuỗi tiếng Anh thô `"quick"`; biểu đồ cột thiếu đường mục tiêu (goal line) và trục Y ([current/09](file:///c:/project/copy_hellohabit/research/screenshots/current/09-habit-detail-track-1440.png), [current/10](file:///c:/project/copy_hellohabit/research/screenshots/current/10-habit-detail-stats-1440.png)).
3. **Vấn đề:** Kém tinh tế về trực quan hóa dữ liệu và lỗi bản địa hóa nhãn.
4. **Đề xuất sửa chữa:** Chuyển sub-tab sang kiểu gạch chân (`UnderlineTabs`) gắn liền đáy header màu; thu gọn lưới lịch tháng về ô vuông cân đối (`max-w-[380px] mx-auto`); thêm đường kẻ đứt nét mốc mục tiêu + trục Y trên biểu đồ cột; Việt hóa `"quick" → "Ghi nhanh"`, `"manual" → "Nhập tay"`, `"timer" → "Hẹn giờ"`.
5. **Mức độ ưu tiên:** **P1**

### GAP-D7: Checkbox Tác vụ quá to (`36×36px`) & Nút icon Mobile thiếu `aria-label`
1. **Hình thức tham khảo:** Checkbox gọn sắc nét (`22–24px` hiển thị nằm trong vùng chạm `40×40px` trong suốt) kết hợp ô màu danh sách bên trái, cân đối với chiều cao chữ `14px`.
2. **Hình thức hiện tại:** Checkbox tác vụ vẽ khung vuông đặc `36×36px` to hơn cả hai dòng chữ bên cạnh ([current/11](file:///c:/project/copy_hellohabit/research/screenshots/current/11-tasks-desktop-1440.png)); nút `Danh mục` (`/habits`) và `Danh sách` (`/tasks`) trên Mobile ẩn chữ nhưng thiếu `aria-label`.
3. **Vấn đề:** Tỷ lệ thị giác mất cân đối và thiếu chuẩn truy cập (a11y).
4. **Đề xuất sửa chữa:** Tách kích thước hiển thị (`22×22px`, bo `6px`) khỏi vùng bấm chạm (`40×40px` padding hit-area) và bổ sung đầy đủ `aria-label` cho mọi nút thu gọn icon trên Mobile.
5. **Mức độ ưu tiên:** **P2**

---

## E. TƯƠNG TÁC & CHUYỂN ĐỘNG (INTERACTIONS)

### GAP-E1: Toàn bộ Modal, Sheet, Dropdown, Toast đóng/mở ở `0s` (không có animation)
1. **Hình thức tham khảo:** Ngăn kéo trượt êm từ mép trái, modal và FAB Speed-Dial nổi mượt cùng lớp nền mờ, thanh tiến độ trên thẻ dãn mượt khi bấm `+`.
2. **Hình thức hiện tại:** `Dialog`, `Sheet`, `DropdownMenu`, `QuickActionsFab` và `ToastProvider` render có điều kiện `if (!open) return null` với `animationDuration: 0s`, `transitionDuration: 0s` — bật/tắt giật cục tức thì.
3. **Vấn đề:** Cảm giác thô cứng, thiếu độ mượt của một ứng dụng thương mại hiện đại.
4. **Đề xuất sửa chữa:** Áp dụng bộ keyframes CSS thuần trong `research/animation-specification.md` (fade+scale `160ms` cho Modal, slide-in `220ms` cho Sheet, slide+fade `140ms` cho Dropdown/Toast) kèm hỗ trợ đầy đủ `prefers-reduced-motion`.
5. **Mức độ ưu tiên:** **P1**

### GAP-E2: Thiếu micro-interaction `Undo / Quick Note` nổi & Toast đè lên FAB
1. **Hình thức tham khảo:** Khi bấm `+` tăng tiến độ thói quen, 2 nút tròn nổi `↩ Hoàn tác` (viền màu thói quen) và `📝 Ghi chú nhanh` (viền indigo) xuất hiện mượt ở góc dưới-trái, tự ẩn sau vài giây — không chồng chất 4–5 toast lên góc phải đè lên nút `+` FAB ([reference/17](file:///c:/project/copy_hellohabit/research/screenshots/reference/17-track-desktop-light-partial.png)).
2. **Hình thức hiện tại:** Mỗi cú bấm `+` sinh 1 thẻ Toast xếp chồng ở góc dưới-phải ngay phía trên nút FAB, che vùng thao tác khi người dùng bấm liên tục 3–4 lần.
3. **Vấn đề:** Gây nhiễu khi ghi nhận nhanh nhiều lần liên tiếp.
4. **Đề xuất sửa chữa:** Bổ sung thanh/pill `QuickActionUndoBar` nổi góc dưới-trái (chỉ hiển thị 1 trạng thái mới nhất kèm nút `Hoàn tác`), giới hạn Toast stack tối đa 2 mục đặt gọn phía trên FAB (offset `bottom-24 md:bottom-24`).
5. **Mức độ ưu tiên:** **P2**

---

## PHẦN 3: LỘ TRÌNH THIẾT KẾ LẠI THEO THỨ TỰ ƯU TIÊN

| Giai đoạn | Mức ưu tiên | Phạm vi công việc chính | Tác động trực quan |
|---|---|---|---|
| **Đợt 1: Nền tảng Token & Sửa lỗi CSS chí mạng** | **P0** | (1) Bọc `* { border-color }` vào `@layer base`; (2) Định nghĩa `--text-tertiary` & sửa màu nút Dark Mode; (3) Self-host font `Inter` (VN+Latin); (4) Tách 3 tầng nền Light/Dark (`#F2F2F2` / `#E6E6E6` / `#FFFFFF` và `#000` / `#141414` / `#1E1E1E`) trong `AppShell`. | Sửa ngay ~50% khoảng cách thẩm mỹ trên toàn bộ 19 trang. |
| **Đợt 2: Khung điều hướng, Dashboard & Thẻ Thói quen** | **P0** | (1) Tái thiết kế `TopAppBar` (`[☰ \| 📊]` · Title · `[⏱]`, chuyển Đăng xuất vào Settings); (2) Đưa `DateStrip` full-bleed dưới header + sửa auto-center Mobile 7 ngày; (3) Tái cấu trúc `/dashboard` đưa Thói quen & Tác vụ lên ngay đầu màn hình; (4) Xây `HabitTrackCard` chuẩn `56px` (bỏ nút `#`, bỏ icon trong pill, viền tiến độ SVG quanh `+`, hiện tiến độ ở cả Mobile & hết đè chữ Tablet); (5) Thiết kế lại `/analytics/reports` thành lưới mini-calendar 7 cột. | Mang lại diện mạo chuẩn HelloHabit ngay màn hình đầu tiên trên Desktop, Tablet và Mobile. |
| **Đợt 3: Hoàn thiện Biểu mẫu, Lịch, Chi tiết & Chuyển động** | **P1** | (1) Thống nhất bo góc `8px` trên `/login`, `/register`, `/settings` & chuẩn hóa `<Select>`; (2) Chia `HabitFormDialog` 2 bước gọn; (3) Sửa Lịch (auto-scroll `07:00`, hết cắt chữ `08:00`, toolbar Mobile gọn); (4) Nâng cấp `/habits/[id]` (underline tabs, lịch tháng vuông, đường mục tiêu biểu đồ, Việt hóa nhãn); (5) Thêm animation CSS thuần cho `Dialog`, `Sheet`, `DropdownMenu`, `Toaster`. | Đồng bộ chất lượng thương mại xuyên suốt mọi mô-đun. |
| **Đợt 4: Tinh chỉnh vi tương tác (Polish)** | **P2** | (1) Thêm `GhostCardSlot` cho lưới lẻ; (2) Tinh chỉnh checkbox tác vụ `22px` + hit-area `40px`; (3) Nút nổi `↩ Undo / 📝 Note` góc dưới-trái; (4) Ẩn scrollbar thô trên DateStrip & fix đụng nút Next DevTools ở rail trái. | Đạt độ hoàn thiện tinh xảo tiệm cận sản phẩm gốc. |

---

## PHẦN 4: PHÂN LOẠI THÀNH PHẦN — THIẾT KẾ LẠI HOÀN TOÀN vs TÁI SỬ DỤNG

### 4.1 Các thành phần cần thiết kế lại hoàn toàn (Full Redesign)
1. **`AppShell` & `TopAppBar`** (`frontend/src/components/layout/AppShell.tsx`, `TopAppBar.tsx`, `app/(app)/layout.tsx`) — Tái cấu trúc 3 tầng nền, cụm nút header chuẩn HelloHabit, bỏ `Đăng xuất` khỏi header và sửa bố cục Mobile.
2. **`DateStrip`** (`frontend/src/components/layout/DateStrip.tsx`) — Chuyển sang dải full-bleed không khung, 7 cột cố định trên Mobile, tự căn giữa ngày hiện tại và ẩn thanh cuộn native.
3. **`DashboardPage` layout** (`frontend/src/app/(app)/dashboard/page.tsx`) — Bỏ khối Hero/QuickActions phồng ở đầu trang, ưu tiên Tác vụ & Thói quen ngay trên nếp gấp (above the fold), nén KPI & đặt Biểu đồ tuần xuống vùng phân tích gọn phía dưới.
4. **`DashboardHabitCard` + `HabitCard` → Hợp nhất thành `HabitTrackCard`** — Thiết kế lại hoàn toàn theo giải phẫu `56px` phẳng của HelloHabit với nút `+` viền tiến độ SVG phân đoạn, không đè chữ Tablet, không ẩn tiến độ Mobile.
5. **`AnalyticsReportsPage` Month Heatmap** (`frontend/src/app/(app)/analytics/reports/page.tsx`) — Thay lưới `15+15+1` bằng lưới thẻ mini-calendar `grid-cols-7`.
6. **`HabitFormDialog`** (`frontend/src/features/habits/components/HabitFormDialog.tsx`) — Chia 2 bước gọn gàng thay vì 1 modal cao `823px`.

### 4.2 Các thành phần có thể tái sử dụng (Reuse với chỉnh sửa Token / CSS / Motion)
1. **`LeftBlackRail` & `MobileBottomNav`** — Giữ nguyên kiến trúc và danh sách 4 tab; chỉ tinh chỉnh chiều cao ô active full-width `#1C1C1C`, màu nền Dark Mode `#000000` cho MobileBottomNav và vị trí `ThemeToggle`.
2. **`Button`, `Input`, `Textarea`, `Badge`, `Switch`, `SegmentedControl`, `Stepper`** — Giữ nguyên API props & accessibility; chỉ cập nhật token nền Dark Mode, gỡ `rounded-full` ở nơi dùng sai, thêm component `Select` thống nhất.
3. **`Card`, `ProgressCard`** — Giữ cấu trúc; cập nhật `--radius-md` về `10px`, border token chuẩn sau khi sửa `@layer base`.
4. **`Dialog`, `Sheet`, `DropdownMenu`, `ConfirmDialog`, `Toaster`, `LoadingSkeleton`, `EmptyState`, `ErrorState`** — Giữ nguyên logic focus/Escape/a11y; bổ sung animation CSS thuần + backdrop mượt.
5. **`habit-colors.ts` (24 Adaptive Swatches)** — Hệ 24 màu tự thích ứng Light/Dark rất sát HelloHabit; giữ nguyên cấu trúc dữ liệu, chỉ tinh chỉnh nhẹ độ sáng pastel ở Dark Mode và độ mờ `tint` (`12%–15%`).
6. **Toàn bộ tầng Hooks, React Query, Zod Schemas, API Client & Backend** — Giữ nguyên 100% kiến trúc (chỉ lưu ý bổ sung `invalidateQueries(["dashboard"])` ở `useCreateHabit` khi bước sang giai đoạn sửa mã).

---

## PHẦN 5: KHUYẾN NGHỊ KỸ THUẬT (TECHNICAL RECOMMENDATIONS)

1. **Không cài thêm thư viện ngoài không cần thiết:** Toàn bộ nâng cấp hình ảnh và hoạt ảnh (bao gồm nút `+` viền SVG phân đoạn, modal/sheet keyframes, mini-calendar heatmap) có thể triển khai sạch sẽ bằng **Tailwind CSS v4 + CSS Custom Properties + SVG nhẹ + `next/font/local`**, KHÔNG cần thêm `framer-motion` hay thư viện biểu đồ nặng.
2. **Tuân thủ nghiêm ngặt quy tắc Cascade của Tailwind CSS v4:** Mọi CSS reset (`*`, `body`, `input`) trong `globals.css` **bắt buộc** phải nằm trong `@layer base { ... }` để không bao giờ ghi đè utility classes.
3. **Self-host phông chữ `Inter` cục bộ:** Đặt 4 tệp `.woff2` nhẹ (`Inter-Regular`, `Inter-Medium`, `Inter-SemiBold`, `Inter-Bold` hỗ trợ đầy đủ tiếng Việt) trong `frontend/public/fonts/` để đảm bảo build offline 100% thành công và không phụ thuộc mạng ngoài.
4. **Một nguồn chân lý duy nhất cho thẻ Thói quen:** Dùng chung 1 component `HabitTrackCard` cho cả `/dashboard` và `/habits` (thay vì duy trì 2 phiên bản lệch nhau như hiện tại) để đảm bảo đồng bộ pixel trên mọi màn hình.
5. **Kiểm thử hồi quy trực quan sau khi triển khai:** Sau khi hoàn tất từng đợt thiết kế lại, chụp lại đối chứng ở đúng 3 khung nhìn `1440×900`, `768×1024`, `390×844` (Light & Dark) và kiểm tra 0 lỗi `var(--text-tertiary)` hay border override bằng bộ test tự động.
