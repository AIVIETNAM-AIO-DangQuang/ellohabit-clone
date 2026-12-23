# Tổng Quan Nghiên Cứu & Phân Tích Ngược HelloHabit

> **Trạng thái:** Hoàn thành giai đoạn Nghiên cứu & Phân tích ngược (Reverse Engineering) — **Chưa viết mã nguồn ứng dụng**.  
> **Nguồn tham khảo chính:** [https://hellohabit.com/](https://hellohabit.com/) và [https://app.hellohabit.com/](https://app.hellohabit.com/)  
> **Ngày khảo sát:** 23/12/2026  
> **Mục đích:** Làm tài liệu đầu vào chi tiết, có cấu trúc chuẩn để xây dựng đặc tả sản phẩm bằng **GitHub Spec Kit** (`.specify`).

---

## 1. Tóm Tắt Điều Hành (Executive Summary)

**HelloHabit** (phát triển bởi RightLife, Inc.) là một ứng dụng quản lý thói quen và phát triển bản thân **tất cả trong một (all-in-one)**, hợp nhất 6 trụ cột trong cùng một hệ sinh thái dữ liệu:

1. **Theo dõi thói quen (Habit Tracking)** — hỗ trợ 5 loại hình theo dõi (Số lượng/Count, Từ bỏ/Quit, Nhật ký/Journal, Tâm trạng/Mood, Cân nặng/Body Weight) với mục tiêu Tích cực (Positive) hoặc Giảm bớt (Reduce).
2. **Quản lý tác vụ (Task Management / To-Do)** — tác vụ một lần và lặp lại, danh sách tùy chỉnh, mức độ ưu tiên, nhắc nhở và nhập liệu thông minh theo ngày giờ.
3. **Lịch biểu & Chặn thời gian (Calendar & Time-Blocking)** — lưới lịch theo giờ 7 ngày kết hợp dải sự kiện cả ngày (All-Day) đồng bộ trực tiếp từ Tác vụ và Lời nhắc Thói quen.
4. **Nhật ký hợp nhất (Unified Journal)** — dòng thời gian tổng hợp cả ghi chú độc lập lẫn nhật ký gắn với từng lượt thực hiện thói quen/tác vụ, đi kèm trình soạn thảo Rich Text.
5. **Bộ đếm thời gian tập trung (Focus Timer)** — Đồng hồ bấm giờ (Stopwatch + Vòng/Lap) và Đếm ngược (Countdown) liên kết trực tiếp để cộng tiến độ vào thói quen.
6. **Phân tích, Chuỗi & Báo cáo (Streaks, Statistics & Habit Reports)** — biểu đồ cột 5 cấp thời gian, kỷ lục chuỗi liên tiếp, bản đồ nhiệt (heatmap) theo Tuần/Tháng/Năm và xuất ảnh báo cáo.

### Điểm nổi bật về trải nghiệm sản phẩm
- **Trải nghiệm không rào cản trên Web (Local-First Guest Mode):** Khi bấm **Continue on Web** trên trang chủ, ứng dụng dẫn tới `https://app.hellohabit.com/` và cung cấp chế độ chính thức **"Tiếp tục không cần tài khoản" (Continue without an account)**, cho phép dùng thử đầy đủ các mô-đun cốt lõi ngay lập tức (dữ liệu lưu cục bộ trên trình duyệt).
- **Thiết kế tối giản, độ tương phản cao, màu sắc ngữ cảnh (Contextual Color):** Hệ thống giao diện chủ đạo là trung tính (Đen tuyền `#000000`, Trắng `#FFFFFF`, Xám bề mặt `#F0F0F0` / `#242424`) để **màu sắc do người dùng chọn cho từng thói quen** trở thành điểm nhấn thị giác duy nhất, đồng thời tự động điều chỉnh độ sáng màu badge khi chuyển đổi giữa Light Mode và Dark Mode.
- **Đa ngôn ngữ tự động (i18n):** Web app tự động nhận diện ngôn ngữ trình duyệt (trong quá trình khảo sát đã hiển thị hoàn chỉnh tiếng Việt: *Hôm nay*, *Danh sách việc cần làm*, *Thói quen hằng ngày*, *Thói quen khác*, *Nhật ký*, *Lịch*, *Cài đặt*).

---

## 2. Phạm Vi Khảo Sát & Phân Loại Nguồn Chứng Cứ

Để đảm bảo tính minh bạch và không tự ý suy đoán các khu vực không truy cập được, toàn bộ phát hiện trong thư mục `research/` được gắn nhãn theo 3 mức nguồn chứng cứ:

| Nhãn | Ý nghĩa | Phạm vi thực tế đã khảo sát |
|---|---|---|
| **(A) Trực tiếp tương tác (Live Interactive)** | Đã mở, bấm, nhập liệu, kiểm tra DOM/CSS và chụp ảnh màn hình thực tế | `hellohabit.com` (`/`, `/tutorial`, `/tutorial/clip/habitsCreate`, `/support`, `/terms`, `/privacy`) và toàn bộ 11 mô-đun trên `app.hellohabit.com` thông qua chế độ khách chính thức (*Continue without an account*) ở cả Desktop (`1440×900`), Mobile (`390×844`), Light Mode & Dark Mode. |
| **(B) Tài liệu / Mockup chính thức** | Quan sát từ 8 màn hình Onboarding của ứng dụng, 53 bài học `/tutorial` và mô tả công khai trên App Store / Google Play | Trạng thái có nhiều dữ liệu mẫu (Journal rich text, Year heatmap, Calendar time-blocking kín tuần, Countdown vòng tròn đang chạy, danh sách Quit habits) và mô tả tính năng native (Apple Health, Widgets). |
| **(C) Bị khóa sau xác thực / Paywall / Giả định** | Không truy cập trực tiếp (không đăng nhập OAuth, không thanh toán, không chạy trên iOS/Android native) | Đồng bộ đám mây đa thiết bị, luồng khôi phục tài khoản, thanh toán/giới hạn gói Premium cụ thể trong runtime, Apple Health / Health Connect sync, đồng bộ lịch 2 chiều bên ngoài, cơ chế đẩy thông báo nền (Push Notification). Tất cả được ghi nhận rõ trong [assumptions.md](file:///c:/project/copy_hellohabit/research/assumptions.md). |

---

## 3. Danh Mục URL, Tuyến Đường (Routes) & Trạng Thái Truy Cập

### 3.1 Trang tiếp thị & tài liệu (`hellohabit.com` — Next.js)

| URL | Công nghệ quan sát | Trạng thái truy cập | Mục đích & Nội dung chính |
|---|---|---|---|
| `https://hellohabit.com/` | Next.js (Turbopack) + Font `Inter` | Công khai `(A)` | Trang đích 1 màn hình tối giản: Logo, Marquee 3 hàng chip thói quen, nút `Continue on Web`, nút Android/iOS, 2 thẻ social proof (`4.8 Stars`, `Over 5 Million Habits Tracked`), thanh footer 4 nút. |
| `https://hellohabit.com/tutorial` | Next.js + Font `Tutorial Rubik` | Công khai `(A)` | Thư viện hướng dẫn có ô tìm kiếm gồm **53 bài học** chia 7 nhóm: Tasks (12), Habits (15), Journal (6), Calendar (4), Timer (4), Widgets (5), General (7). |
| `https://hellohabit.com/tutorial/clip/<slug>` | Next.js + Video `.mov` (Firebase Storage) | Công khai `(A)+(B)` | Trang xem clip hướng dẫn dọc (`720×1310`) kèm các bước đánh số và nút chuyển bài Trước/Sau (đã kiểm tra mẫu `habitsCreate`). |
| `https://hellohabit.com/support` | Next.js | Công khai `(A)` | Hướng dẫn người dùng hiện tại mở mục Hỗ trợ trong app; hiển thị email hỗ trợ `support@hellohabit.com`. |
| `https://hellohabit.com/terms` | Next.js | Công khai `(A)` | Điều khoản sử dụng của RightLife, Inc. (cập nhật 04/09/2024; độ tuổi 13+, cơ chế gia hạn thuê bao tự động). |
| `https://hellohabit.com/privacy` | Next.js | Công khai `(A)` | Chính sách quyền riêng tư của RightLife, Inc. (cập nhật 17/07/2024; Email, dữ liệu sử dụng, dữ liệu Sức khỏe & Thể chất). |

*(Lưu ý: Không có các trang marketing riêng lẻ như `/features`, `/pricing`, `/blog` trên `hellohabit.com`.)*

### 3.2 Ứng dụng Web (`app.hellohabit.com` — Flutter Web SPA, Hash Routing)

| Route | Trạng thái truy cập | Mô-đun tương ứng |
|---|---|---|
| `https://app.hellohabit.com/` | Công khai `(A)` | Màn hình Chào mừng (`Bắt đầu` / `Đăng nhập`), 8 bước Onboarding và Cổng Đăng nhập (Apple / Google) hoặc Chế độ Khách. |
| `#/track` | Công khai qua Guest Mode `(A)` | **Dashboard (Hôm nay)** — Tác vụ, Thói quen hằng ngày, Thói quen khác, Dải ngày, Ngăn kéo Chế độ xem & Danh sách, FAB `+`. |
| `#/track/add` | Công khai qua Guest Mode `(A)` | **Tạo thói quen** — Danh mục gợi ý 5 loại theo dõi, Biểu mẫu cấu hình mục tiêu/lịch, Modal Lời nhắc & Cài đặt bổ sung. |
| `#/track/details/<id>` | Công khai qua Guest Mode `(A)` | **Chi tiết thói quen — Tab Theo dõi** (lịch tháng, bộ đếm vuông bo góc phân đoạn / đồng hồ Quit đang chạy, nút thao tác nhanh, nhật ký lượt ghi). |
| `#/track/details/<id>?view=stats` | Công khai qua Guest Mode `(A)` | **Chi tiết thói quen — Tab Thống kê** (5 mức thời gian, biểu đồ cột, Tổng/Trung bình, Kỷ lục thói quen & Chuỗi liên tiếp, Phân tích hoạt động). |
| `#/track/details/<id>?view=activity` | Công khai qua Guest Mode `(A)` | **Chi tiết thói quen — Tab Lịch sử hoạt động** (danh sách bản ghi theo thời gian để xem/sửa/xóa). |
| `#/track/reports` | Công khai qua Guest Mode `(A)` | **Báo cáo thói quen** (bản đồ nhiệt Tuần / Tháng / Năm cho toàn bộ thói quen, lọc danh sách, `Lưu ảnh`). |
| `#/track/timer` | Công khai qua Guest Mode `(A)` | **Bộ hẹn giờ** (Bấm giờ / Stopwatch + Vòng & Đếm ngược / Countdown + Chọn Thói quen Tập trung). |
| `#/log` | Công khai qua Guest Mode `(A)` | **Nhật ký** (Dòng thời gian hợp nhất, lọc Đánh dấu trang, Tìm kiếm, lọc Nhãn, lọc Loại mục, FAB `+`). |
| `#/log/new` | Công khai qua Guest Mode `(A)` | **Trình soạn ghi chú mới** (Rich Text, thanh công cụ nổi phía dưới: định dạng chữ, danh sách, liên kết, hình ảnh, ghi âm, hoàn tác/làm lại). |
| `#/schedule` | Công khai qua Guest Mode `(A)` | **Lịch** (Lưới tuần 7 ngày theo giờ `00:00–23:00`, hàng Cả ngày/All-Day, vạch giờ hiện tại, điều hướng Tháng/Hôm nay). |
| `#/account` | Công khai qua Guest Mode `(A)` | **Cài đặt** (Tạo tài khoản đồng bộ, tìm kiếm toàn tài khoản, Hỗ trợ, Hướng dẫn, Cài đặt ứng dụng, Banner HelloHabit Premium). |
| Đồng bộ Cloud / Hỗ trợ Tài khoản / Thanh toán RevenueCat | **Bị khóa sau OAuth / Paywall** `(C)` | Yêu cầu đăng nhập Google hoặc Apple; không hỗ trợ form Email/Password trên web. |

---

## 4. Kiến Trúc Tổng Thể & Mô Hình Kinh Doanh Quan Sát Được

### 4.1 Kiến trúc kỹ thuật của sản phẩm tham khảo
- **Trang đích (`hellohabit.com`)** tách biệt hoàn toàn với **ứng dụng web (`app.hellohabit.com`)**: trang đích dùng Next.js tối ưu tốc độ tải và SEO cơ bản, đóng vai trò bệ phóng (launchpad) sang Web / Android / iOS.
- **Ứng dụng Web (`app.hellohabit.com`)** được biên dịch từ mã nguồn đa nền tảng **Flutter Web** (`flutter_bootstrap.js`), đảm bảo giao diện đồng nhất gần như tuyệt đối với iOS/Android, sử dụng hash routing (`#/track`, `#/log`, `#/schedule`, `#/account`).
- **Lưu trữ chế độ khách:** Khi chọn *Tiếp tục không cần tài khoản*, ứng dụng vận hành hoàn toàn cục bộ trên trình duyệt mà không gọi luồng đăng nhập; người dùng có thể tạo tài khoản sau từ màn hình `Cài đặt` để đồng bộ lên đám mây.
- **Định hướng cho dự án của chúng ta:** Vì chúng ta xây dựng một **ứng dụng web hiện đại** (web-native, không bắt buộc dùng Flutter Web), chúng ta nên tái tạo đầy đủ trải nghiệm, thiết kế trực quan và mô hình dữ liệu này bằng kiến trúc Web chuẩn (HTML/CSS/DOM chuẩn, SEO/accessibility tốt hơn canvas Flutter, phản hồi mượt trên desktop & mobile, hỗ trợ Local-First / Offline-First và đồng bộ tài khoản).

### 4.2 Mô hình Freemium (từ thông tin công khai + banner trong app)
- **Miễn phí (Free — theo nguồn công khai, cần xác nhận lại ở mức giả định trong [assumptions.md](file:///c:/project/copy_hellohabit/research/assumptions.md)):** Giới hạn khoảng 5 thói quen hoạt động, 1 lời nhắc/thói quen, 3 ghi chú nhật ký/ngày.
- **HelloHabit Premium (banner quan sát trực tiếp tại `#/account`):** Mở khóa không giới hạn thói quen, lời nhắc, ghi chú nhật ký, đồng bộ đa thiết bị, thống kê sâu và các tính năng nâng cao.

---

## 5. Bảng Xếp Hạng Ưu Tiên Tính Năng (P0 / P1 / P2)

Bảng ưu tiên dưới đây được thiết kế để chuyển thẳng thành lộ trình phát triển theo từng lát cắt độc lập (vertical slices) trong **GitHub Spec Kit**.

### P0 — Tính năng thiết yếu cho phiên bản MVP (Sản phẩm khả thi tối thiểu)

> Mục tiêu MVP: Người dùng mở web, dùng được ngay (Guest Mode lưu cục bộ hoặc tài khoản cơ bản), tạo thói quen & tác vụ, điểm danh hằng ngày, xem tiến độ và chuỗi cơ bản trên cả Desktop và Mobile (Light/Dark Mode).

| ID | Mô-đun | Tính năng P0 | Lý do xếp P0 |
|---|---|---|---|
| **P0-01** | Shell & Onboarding | Luồng vào nhanh Web App (Welcome -> Guest Mode lưu cục bộ) + App Shell responsive (Left Black Rail trên Desktop, Bottom Tab Bar trên Mobile) + Light/Dark Mode | Tạo bản sắc sản phẩm và cho phép người dùng trải nghiệm ngay không rào cản |
| **P0-02** | Dashboard (`Today`) | Trang Hôm nay hợp nhất: Dải ngày cuộn ngang, các nhóm thu gọn (`Danh sách việc cần làm`, `Thói quen hằng ngày`, `Thói quen khác`), FAB `+` chọn Tạo Tác vụ / Thói quen | Màn hình trung tâm chiếm ~80% thời gian sử dụng hằng ngày |
| **P0-03** | Habit Creation | Tạo thói quen dạng **Số lượng (Count)**: Tên, Màu sắc (bảng màu thích ứng tương phản), Loại mục tiêu (`Tích cực` / `Giảm bớt`), Mục tiêu số lượng + Đơn vị + Chu kỳ (`Ngày`/`Tuần`/`Tháng`), Lịch (`Mọi ngày` / `Ngày cụ thể` / `Số ngày mỗi tuần`), Danh mục gợi ý cơ bản | Lõi tạo thực thể chính của ứng dụng |
| **P0-04** | Habit Tracking | Thẻ thói quen với thanh nền tiến độ tỷ lệ, nút `+` tăng theo bước nhảy, trạng thái hoàn thành (`✓` + gạch ngang tên), vào trang Chi tiết (`Theo dõi`) để `-`/`+`, `# Nhập` số thủ công, `Bỏ qua (Skip)`, sửa/xóa thói quen | Vòng lặp tương tác cốt lõi hằng ngày |
| **P0-05** | Goals | Tính toán tiến độ mục tiêu theo kỳ (`Ngày`/`Tuần`/`Tháng`), mục tiêu Tích cực (`>= target`) và Giảm bớt (`<= limit`), bộ đếm vuông phân đoạn trong trang chi tiết | Cốt lõi để phân biệt thói quen đạt/chưa đạt |
| **P0-06** | Streaks & Basic Stats | Hiển thị badge chuỗi hiện tại (`N 🔥`) trên thẻ, lịch tháng tô màu tiến độ trong trang Chi tiết, tính Chuỗi hiện tại & Chuỗi dài nhất, tổng & trung bình theo kỳ cơ bản | Động lực duy trì thói quen quan trọng nhất |
| **P0-07** | Task Management (Core) | Modal thêm nhanh Tác vụ (Tiêu đề, Mô tả, Ngày đến hạn, Mức ưu tiên), đánh dấu hoàn thành, sửa/xóa, hiển thị ngay trên Dashboard theo ngày | Đảm bảo giá trị "Tasks + Habits hợp nhất" đặc trưng của HelloHabit |
| **P0-08** | Settings (Core) | Chuyển đổi Giao diện (`Hệ thống`/`Sáng`/`Tối`), Ngày bắt đầu tuần (`Thứ Hai`/`Chủ Nhật`), Xóa/đặt lại dữ liệu cục bộ | Tùy biến nền tảng ảnh hưởng trực tiếp tới Lịch và Thống kê |

### P1 — Tính năng quan trọng (Hoàn thiện trải nghiệm HelloHabit đầy đủ)

> Mục tiêu P1: Biến MVP thành ứng dụng quản lý thói quen & năng suất toàn diện tương đương các mô-đun cốt lõi trên `app.hellohabit.com`.

| ID | Mô-đun | Tính năng P1 | Giá trị bổ sung |
|---|---|---|---|
| **P1-01** | Quit Tracker | Loại theo dõi **Từ bỏ (Quit)**: đồng hồ đếm thời gian trôi qua theo giây (`Xd Xh Xm Xs`), ngày giờ bắt đầu từ bỏ, 14 cột mốc (`1 ngày` -> `4 năm`), nút `Đặt lại` (ghi nhận tái phạm), `Tạm dừng`, khung viền động | Điểm khác biệt rất mạnh của HelloHabit so với các habit tracker cơ bản |
| **P1-02** | Dashboard Views & Lists | Ngăn kéo `Danh sách / Bộ lọc` (Chế độ xem hôm nay, Tất cả công việc, Tất cả thói quen, Danh sách tùy chỉnh), 4 chế độ hiển thị thói quen (`Thu gọn`, `Hằng tuần`, `Hằng tháng`, `Hằng năm`), Tìm kiếm nhanh | Giúp quản lý hiệu quả khi người dùng có >10 thói quen & tác vụ |
| **P1-03** | Streaks, Stats & Reports | Tab `Thống kê` đầy đủ (5 bộ lọc `Tất cả/Năm/Tháng/Tuần/Ngày`, biểu đồ cột, Kỷ lục Ngày/Tuần/Tháng/Năm, modal `Xem tất cả Chuỗi`, Ngày/Tuần/Tháng tích cực nhất), Tab `Lịch sử hoạt động`, trang **Báo cáo thói quen** (`Tuần/Tháng/Năm` heatmap + `Lưu ảnh`) | Đáp ứng nhu cầu nhìn lại dài hạn và chia sẻ thành tích |
| **P1-04** | Task Management (Full) | Tác vụ lặp lại (Repeating Tasks), trạng thái `Không làm (Won't Do)`, phân loại theo Danh sách (List) & Màu sắc, Smart Input nhận diện ngày/giờ tự nhiên trong tiêu đề | Nâng trải nghiệm To-Do lên ngang tầm ứng dụng tác vụ chuyên dụng |
| **P1-05** | Calendar | Màn hình **Lịch** 7 ngày theo giờ (`00:00–23:00`), dải `Cả ngày (All-Day)`, vạch chỉ báo thời gian thực, khối thời gian màu sắc cho tác vụ & lời nhắc thói quen, thêm tác vụ trực tiếp từ lịch | Khép kín quy trình lập kế hoạch ngày (time-blocking) |
| **P1-06** | Journal | Màn hình **Nhật ký** dòng thời gian hợp nhất (ghi chú + hoạt động thói quen), trình soạn thảo Rich Text (định dạng chữ, màu, danh sách, checklist, liên kết, hoàn tác/làm lại), Nhãn (Labels), Đánh dấu trang (Bookmarks), Tìm kiếm & Lọc | Cho phép phản tư bối cảnh phía sau các con số thói quen |
| **P1-07** | Timer | Màn hình **Bộ hẹn giờ**: `Bấm giờ (Stopwatch)` có nút `Vòng (Lap)` và `Đếm ngược (Countdown)` có vòng tiến độ & nhật ký `Start/Pause/Resume`, liên kết `Tập trung (Focus)` để tự động cộng thời lượng vào thói quen | Biến app thành công cụ thực thi (focus), không chỉ ghi nhận thụ động |
| **P1-08** | Auth & Cloud Sync | Đăng nhập tài khoản (OAuth Google/Apple hoặc Email/Magic Link), đồng bộ dữ liệu Guest -> Tài khoản khi nâng cấp, sao lưu đám mây đa thiết bị, Xuất/Nhập dữ liệu (JSON/CSV) | Chống mất dữ liệu và hỗ trợ dùng trên nhiều thiết bị |
| **P1-09** | Reminders (Web) | Thêm nhiều lời nhắc cho thói quen/tác vụ, thông báo trình duyệt (Web Notifications API) khi người dùng cấp quyền | Giữ cam kết đúng giờ trên web |

### P2 — Tính năng nâng cao & Mở rộng hệ sinh thái

| ID | Mô-đun | Tính năng P2 | Ghi chú triển khai |
|---|---|---|---|
| **P2-01** | Advanced Habit Types | 3 loại theo dõi bổ sung: **Nhật ký (Journal)** tự động đếm từ/bài viết, **Tâm trạng (Mood)** thang điểm cảm xúc, **Cân nặng (Body Weight)** theo dõi xu hướng | Mở rộng chiều sâu theo dõi sức khỏe & tinh thần |
| **P2-02** | Journal Multimedia | Đính kèm hình ảnh & Ghi âm giọng nói (Web MediaRecorder API) trong trình soạn Nhật ký | Yêu cầu lưu trữ đối tượng (Object Storage / IndexedDB blob) |
| **P2-03** | External Integrations | Đồng bộ lịch 2 chiều (Google Calendar / iCal / Outlook); tích hợp Webhooks hoặc API sức khỏe (khi có phiên bản mobile/companion) | Phụ thuộc OAuth bên thứ ba và nền tảng native (Apple Health/Health Connect là native-only) |
| **P2-04** | Personalization & UX Polish | Tùy chỉnh `Kiểu phông chữ`, `Cỡ chữ`, `Cài đặt bộ hẹn giờ` mặc định riêng cho từng thói quen, đa ngôn ngữ (VN/EN), hướng dẫn Onboarding tương tác 8 bước + Coachmarks | Tăng độ tinh tế và cá nhân hóa sâu |
| **P2-05** | PWA & Monetization | Progressive Web App (cài đặt màn hình chính, hàng đợi đồng bộ ngoại tuyến đầy đủ), kiến trúc gói Premium/Paywall (nếu thương mại hóa), thư viện Tutorial tương tác | Nâng trải nghiệm web tiệm cận ứng dụng native |

---

## 6. Cấu Trúc Bộ Tài Liệu Nghiên Cứu (`research/`)

| Tệp tài liệu | Nội dung trọng tâm | Vai trò khi đưa vào GitHub Spec Kit |
|---|---|---|
| [overview.md](file:///c:/project/copy_hellohabit/research/overview.md) | Tổng quan sản phẩm, danh mục URL/Route, phân loại chứng cứ, ma trận ưu tiên P0/P1/P2 | Đầu vào cho `speckit-constitution` và chia phạm vi các feature branch |
| [feature-analysis.md](file:///c:/project/copy_hellohabit/research/feature-analysis.md) | Phân tích chi tiết 11 mô-đun (Mục đích, User Stories chuẩn `Given/When/Then`, UI, Tương tác, Input, Output, Business Rules, Edge Cases) + Mô hình thực thể dữ liệu | Đầu vào trực tiếp cho `speckit-specify` (`spec.md`) và `data-model.md` |
| [ui-analysis.md](file:///c:/project/copy_hellohabit/research/ui-analysis.md) | Kiến trúc thông tin, kiểm tra bố cục Desktop (`1440×900`) vs Mobile (`390×844`), Light vs Dark Mode, giải phẫu từng màn hình kèm ảnh chụp tham chiếu | Đầu vào cho đặc tả UI/UX, responsive layout và component breakdown |
| [design-system.md](file:///c:/project/copy_hellohabit/research/design-system.md) | Hệ thống thiết kế trực quan chi tiết (Màu sắc, Typography, Spacing, Border Radius, Shadows, Icons, Buttons, Cards, Navigation, Modals & Forms) với giá trị trích xuất thực tế | Đầu vào cho thiết lập design tokens / Tailwind / CSS variables trong `speckit-plan` |
| [user-flows.md](file:///c:/project/copy_hellohabit/research/user-flows.md) | 6+ hành trình người dùng cốt lõi kèm sơ đồ luồng Mermaid, điểm vào/ra, nhánh rẽ và xử lý lỗi | Đầu vào cho User Scenarios, Acceptance Tests và E2E test plan |
| [assumptions.md](file:///c:/project/copy_hellohabit/research/assumptions.md) | Danh mục minh bạch các khu vực bị khóa auth/paywall/native, giả định, đề xuất triển khai web và danh sách câu hỏi cần chốt (`[NEEDS CLARIFICATION]`) | Đầu vào trực tiếp cho `speckit-clarify` trước khi lập kế hoạch kỹ thuật |

---

## 7. Danh Mục Ảnh Chụp Màn Hình Tham Chiếu (Browser Captures)

Toàn bộ ảnh chụp màn hình thực tế thu được từ quá trình kiểm tra bằng Chrome (43 ảnh chụp, gồm Desktop `1440×900` và Mobile `390×844`, Light & Dark Mode):

- **Marketing Site (`hellohabit.com`):**
  - Desktop Homepage: [landing-desktop.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/27/media_0.png)
  - Mobile Homepage: [landing-mobile.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/517/media_0.png)
  - Tutorial Library (53 lessons): [tutorial-library.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/48/media_0.png)
  - Tutorial Video Player: [tutorial-clip.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/69/media_0.png)
  - Support Page: [support.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/56/media_0.png)
- **Web App Entry, Onboarding & Auth (`app.hellohabit.com`):**
  - Welcome Desktop: [welcome-desktop.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/82/media_0.png)
  - Sign-In Gate Mobile (Apple/Google OAuth): [signin-mobile.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/549/media_0.png)
  - Onboarding Account / Guest Gate: [onboarding-guest-gate.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/161/media_0.png)
  - Onboarding Showcase Mockups (Today / Reports / Calendar / Journal / Timer / Quit): [today](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/98/media_0.png) | [reports](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/106/media_0.png) | [calendar](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/113/media_0.png) | [journal](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/121/media_0.png) | [timer](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/129/media_0.png) | [quit](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/137/media_0.png)
- **Live Interactive Modules (Guest Mode):**
  - Dashboard Desktop Light / Dark / Mobile: [light](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/480/media_0.png) | [dark](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/487/media_0.png) | [mobile](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/519/media_0.png)
  - Views & Lists Drawer: [views-drawer.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/402/media_0.png)
  - Habit Creation (Catalog / Count / Reminders / Quit): [catalog](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/226/media_0.png) | [count](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/234/media_0.png) | [reminders](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/250/media_0.png) | [quit](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/466/media_0.png)
  - Habit Detail (Track / Stats / Activity / Quit Dark): [track](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/349/media_0.png) | [stats](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/419/media_0.png) | [activity](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/426/media_0.png) | [quit-detail](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/496/media_0.png)
  - Habit Reports: [reports-month.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/369/media_0.png)
  - Task Quick-Add Modal: [task-modal.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/443/media_0.png)
  - Calendar Desktop / Mobile: [desktop](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/328/media_0.png) | [mobile](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/536/media_0.png)
  - Journal Timeline / Composer: [timeline](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/308/media_0.png) | [composer](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/314/media_0.png)
  - Timer Stopwatch / Countdown: [stopwatch](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/383/media_0.png) | [countdown](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/390/media_0.png)
  - Settings: [settings.png](file:///C:/Users/DELL/.gemini/antigravity/brain/3a452014-0515-42e5-ac1e-562a7fad5695/.system_generated/steps/267/media_0.png)
