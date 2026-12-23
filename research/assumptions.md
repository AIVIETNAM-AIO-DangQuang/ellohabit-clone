# Danh Mục Giả Định, Giới Hạn Truy Cập & Đề Xuất Triển Khai (Assumptions)

> **Nguyên tắc minh bạch:** Mọi tính năng trong quá trình khảo sát `https://hellohabit.com/` và `https://app.hellohabit.com/` yêu cầu đăng nhập tài khoản OAuth, yêu cầu thanh toán gói Premium, chỉ chạy trên nền tảng di động native, hoặc thuộc logic backend không nhìn thấy trực tiếp **đều KHÔNG được khẳng định là đã kiểm tra thực tế**. Tất cả được liệt kê rõ dưới đây kèm bằng chứng công khai, giả định và đề xuất phương án triển khai cho ứng dụng web của chúng ta.

---

## 1. Bảng Tóm Tắt Các Khu Vực Không Thể Kiểm Tra Trực Tiếp

| Phân loại | Khu vực cụ thể | Lý do không truy cập trực tiếp |
|---|---|---|
| **Auth-Gated (Bị khóa xác thực)** | Luồng sau khi đăng nhập Apple / Google OAuth; Đồng bộ Cloud đa thiết bị; Hợp nhất dữ liệu Guest -> Account; Mục `Yêu cầu hỗ trợ` trong app; Quản lý tài khoản (Đổi email, Xóa tài khoản, Đăng xuất) | Tuân thủ quy tắc không tạo tài khoản giả và không vượt cổng xác thực. Khảo sát sử dụng chế độ khách chính thức (`Continue without an account`). |
| **Paywall / Premium-Gated** | Màn hình giá thuê bao cụ thể theo từng vùng; Hành vi thực tế khi chạm giới hạn gói Free (ví dụ khi tạo thói quen thứ 6 hoặc lời nhắc thứ 2) | Thanh toán quản lý qua RevenueCat (`purchases_flutter`) và yêu cầu tài khoản đăng nhập. |
| **Native-Only (Chỉ có trên iOS/Android)** | Đồng bộ Apple Health / Health Connect (Steps, Stand Up, Exercise, Flights, Calories); Tiện ích màn hình chính (Home Screen Widgets); Thông báo đẩy nền OS (APNs / FCM) | Các API hệ điều hành di động không tồn tại trong môi trường trình duyệt web. |
| **Unobserved Backend / Edge Logic** | Thuật toán xung đột đồng bộ offline; Cơ chế đồng bộ Lịch 2 chiều (`Đồng bộ lịch`); Bộ quy tắc chi tiết của Smart Input tiếng Việt; Lưu trữ/nén tệp ảnh & ghi âm Nhật ký | Không thể quan sát mã nguồn server hoặc chưa kích hoạt được trong chế độ khách web. |

---

## 2. Sổ Đăng Ký Giả Định Chi Tiết (`ASM-001` – `ASM-016`)

### Nhóm A: Xác Thực, Tài Khoản & Đồng Bộ Đám Mây

#### `ASM-001` — Luồng Xác Thực & Hợp Nhất Dữ Liệu Guest -> Account
- **Trạng thái truy cập:** `Auth-Gated`
- **Bằng chứng công khai đã xác minh:** Màn hình Đăng nhập web chỉ hiển thị `Tiếp tục với Apple` và `Tiếp tục với Google` (không có Email/Password). Màn hình `Cài đặt` ở chế độ Khách có nút `Tạo tài khoản — Sao lưu dữ liệu & đồng bộ trên các thiết bị`.
- **Giả định:** Khi người dùng Guest đăng nhập bằng Google/Apple, hệ thống sẽ tải dữ liệu cục bộ lên máy chủ nếu đó là tài khoản mới, hoặc hợp nhất dữ liệu nếu tài khoản đã tồn tại.
- **Đề xuất triển khai cho ứng dụng Web của chúng ta:**
  - **P0:** Hỗ trợ Local-First Guest Mode (lưu trên `IndexedDB` / `localStorage`) để dùng ngay không cần đăng nhập — giống trải nghiệm tốt nhất của HelloHabit.
  - **P1:** Hỗ trợ **Email + Mật khẩu / Magic Link** song song với **Google OAuth** (thân thiện với người dùng Web hơn là chỉ có Apple/Google). Khi nâng cấp từ Guest -> Tài khoản đã có dữ liệu trên server, hiện hộp thoại chọn rõ ràng: *Gộp cả hai (Khuyên dùng)* / *Chỉ giữ dữ liệu máy này* / *Chỉ giữ dữ liệu tài khoản*.

#### `ASM-002` — Cơ Chế Đồng Bộ Ngoại Tuyến & Xung Đột Đa Thiết Bị
- **Trạng thái truy cập:** `Auth-Gated` / `Unobserved Backend`
- **Bằng chứng công khai:** Onboarding Step 9 khẳng định đồng bộ giữa `iOS, Android, macOS, Web`.
- **Giả định:** Ứng dụng lưu bộ đệm cục bộ và đồng bộ nền theo chiến lược Last-Write-Wins hoặc theo từng bản ghi log (`HabitLog` append-only).
- **Đề xuất triển khai:** Thiết kế mô hình dữ liệu dùng **UUID phía client**, `updatedAt` UTC và `deletedAt` (soft-delete) để dễ dàng đồng bộ 2 chiều; riêng `HabitLog` lưu dạng sự kiện cộng dồn (event/append-based) để tránh mất lượt bấm `+` khi sửa đồng thời ở 2 thiết bị.

---

### Nhóm B: Gói Miễn Phí (Free) vs Trả Phí (Premium)

#### `ASM-003` — Giới Hạn Gói Free & Hành Vi Paywall
- **Trạng thái truy cập:** `Paywall-Gated`
- **Bằng chứng công khai:** Có banner `HelloHabit Premium — Xem ưu đãi đăng ký` ở đáy màn hình `Cài đặt`. Các bài viết công khai (App Store / Google Play / thảo luận cộng đồng) nêu mức Free giới hạn **5 thói quen hoạt động**, **1 lời nhắc/thói quen**, **3 ghi chú nhật ký/ngày**.
- **Giả định:** Khi người dùng Free vượt hạn mức trên, hệ thống chặn hành động và mở modal nâng cấp Premium.
- **Đề xuất triển khai:** Đối với ứng dụng tự xây dựng của chúng ta, **mặc định không giới hạn (unlock toàn bộ)** trong giai đoạn MVP/P0–P1 để tập trung hoàn thiện chất lượng sản phẩm; thiết kế sẵn cấu trúc `planTier` / feature flags nếu sau này người dùng muốn bật mô hình Freemium.

---

### Nhóm C: Tính Năng Native-Only Trên Mobile

#### `ASM-004` — Đồng Bộ Sức Khỏe (Apple Health / Health Connect)
- **Trạng thái truy cập:** `Native-Only`
- **Bằng chứng công khai:** Quan sát từ Onboarding Step 7 (*Apple Health Sync Mockup*: Steps, Stand Up, Exercise, Flights, Calories) và nút `↻` trên thẻ `Steps` ở Onboarding Today Mockup.
- **Giả định:** Trên mobile, ứng dụng đọc chỉ số sức khỏe tự động và cập nhật `HabitLog` tương ứng.
- **Đề xuất triển khai trên Web:** **Không đưa vào P0/P1** (vì trình duyệt không truy cập trực tiếp Apple Health / Health Connect). Ở P2 có thể cung cấp tùy chọn đồng bộ qua API đám mây (ví dụ Google Fit / Strava / Garmin Webhooks) hoặc cho phép nhập nhanh thủ công / CSV.

#### `ASM-005` — Tiện Ích Màn Hình Chính (Home Screen Widgets)
- **Trạng thái truy cập:** `Native-Only`
- **Bằng chứng công khai:** Quan sát từ Onboarding Step 8 và 5 bài học nhóm `Widgets` trên `/tutorial`.
- **Giả định:** Cung cấp widget xem nhanh Task List, Habit List, Habit Report và Journal Note trên iOS/Android.
- **Đề xuất triển khai trên Web:** Thay thế tương đương bằng **PWA (Progressive Web App)** cho phép ghim lên màn hình chính / thanh taskbar (P2) kết hợp chế độ xem Dashboard gọn tối ưu để truy cập tức thì.

#### `ASM-006` — Thông Báo Đẩy Nền (Push Notifications & Milestone Alerts)
- **Trạng thái truy cập:** `Native-Only` / `Unobserved Runtime`
- **Bằng chứng công khai:** Có cấu hình `Thêm lời nhắc`, `Thông báo cột mốc` (Quit), và `Thông báo hoàn tất` (Countdown Timer) ngay trên Web App.
- **Giả định:** Trên mobile dùng Local Notification / Push Notification cấp hệ điều hành; trên web phụ thuộc quyền Notification của trình duyệt.
- **Đề xuất triển khai trên Web:**
  - **P1:** Dùng **Web Notifications API** + âm thanh nhẹ (Web Audio API) khi tab đang mở, kèm bảng trung tâm thông báo trong app (in-app toast/banner).
  - **P2:** Bổ sung **Service Worker + Web Push (VAPID)** để nhận lời nhắc ngay cả khi đã đóng tab (với tài khoản đã đăng nhập).

---

### Nhóm D: Quy Tắc Nghiệp Vụ & Chi Tiết Tương Tác Chưa Quan Sát Hết

#### `ASM-007` — Cách Xử Lý Tác Vụ Quá Hạn Trên Dashboard `Hôm nay`
- **Trạng thái truy cập:** `Unobserved Edge Behavior`
- **Giả định:** Tác vụ có `dueDate < today` và `status = pending` sẽ tiếp tục hiển thị ở mục `Danh sách việc cần làm` trong `Chế độ xem hôm nay` kèm nhãn ngày màu đỏ/cảnh báo, hoặc nhóm con `Quá hạn` có nút `Dời sang hôm nay`.
- **Đề xuất triển khai:** Hiển thị nhóm con `Quá hạn` (có nhãn ngày màu `#E8463A` và nút nhanh `Dời sang hôm nay`) ở đầu `Danh sách việc cần làm` để đảm bảo không sót việc.

#### `ASM-008` — Quy Tắc Ghi Nhận Thói Quen Cho Ngày Tương Lai
- **Trạng thái truy cập:** `Unobserved Edge Behavior`
- **Bằng chứng trực tiếp:** Date Strip trên Desktop cho phép bấm chọn các ngày tương lai (ví dụ `24..31`, `1/1 '27`).
- **Giả định:** Chọn ngày tương lai chủ yếu để xem và lập kế hoạch **Tác vụ**; ghi nhận tiến độ thói quen cho ngày chưa tới có thể bị khóa hoặc cho phép ghi trước không tính vào chuỗi hiện tại.
- **Đề xuất triển khai:** Cho phép tạo/xem **Tác vụ** ở mọi ngày tương lai, nhưng **vô hiệu hóa nút `+` chấm thói quen** ở ngày `> today` kèm tooltip *"Chỉ có thể ghi nhận thói quen từ hôm nay trở về trước"* để bảo vệ tính toàn vẹn của chuỗi và thống kê.

#### `ASM-009` — Thay Đổi Mục Tiêu / Đơn Vị Của Thói Quen Đã Có Lịch Sử
- **Trạng thái truy cập:** `Unobserved Edge Behavior`
- **Giả định:** Nếu đổi `targetAmount` (ví dụ từ `8 cốc` lên `10 cốc`), hệ thống áp dụng ngưỡng mới lên toàn bộ lịch sử hoặc lưu phiên bản mục tiêu theo ngày hiệu lực (`effectiveFrom`).
- **Đề xuất triển khai:**
  - **P0:** Áp dụng mục tiêu mới trực tiếp cho ngày hiện tại và tính thống nhất (đơn giản, dễ hiểu).
  - **P1/P2:** Lưu trường `targetSnapshot` trên mỗi ngày/kỳ hoặc bảng `HabitGoalHistory` để khi người dùng tăng mục tiêu từ `5 km` lên `10 km`, các chuỗi đạt `5 km` trong quá khứ không bị biến thành "thất bại".

#### `ASM-010` — Phạm Vi Sửa / Xóa Tác Vụ Lặp Lại (Repeating Tasks)
- **Trạng thái truy cập:** `Unobserved Edge Behavior`
- **Bằng chứng công khai:** Bài học `Repeating Tasks` trên `/tutorial` xác nhận tác vụ lặp lại có ngày bắt đầu và lưu lịch sử.
- **Giả định:** Khi sửa/xóa một bản thể của chuỗi lặp, ứng dụng áp dụng cho lần hiện tại hoặc toàn bộ chuỗi tương lai.
- **Đề xuất triển khai:** Hỏi rõ 2 lựa chọn khi sửa/xóa tác vụ lặp: `Chỉ tác vụ này` hoặc `Tác vụ này và các lần lặp tiếp theo`.

#### `ASM-011` — Smart Input (Phân Tích Ngày/Giờ Tự Nhiên Trong Ô Thêm Tác Vụ)
- **Trạng thái truy cập:** `Unobserved Edge Behavior`
- **Bằng chứng công khai:** Bài học trên `/tutorial` đề cập `Smart Input` trong Task Creation.
- **Giả định:** Nhận diện từ khóa thời gian tiếng Anh (`today`, `tomorrow`, `next monday`, `3pm`) trong tiêu đề tác vụ.
- **Đề xuất triển khai:** Ở P1, xây dựng bộ parser nhẹ hỗ trợ **cả tiếng Việt và tiếng Anh** (`hôm nay`, `ngày mai`, `thứ 2..CN`, `15:00`, `3pm`, `today`, `tomorrow`), highlight đoạn text được nhận diện và cho phép bấm `×` để hủy nhận diện nếu người dùng muốn giữ nguyên chữ thuần.

#### `ASM-012` — Xử Lý Ghi Chú Nhật Ký Khi Xóa Thói Quen Liên Kết
- **Trạng thái truy cập:** `Unobserved Edge Behavior`
- **Giả định:** Ghi chú trong Nhật ký có thể bị xóa theo thói quen hoặc được giữ lại dưới dạng ghi chú độc lập.
- **Đề xuất triển khai:** **Luôn giữ lại nội dung Nhật ký** (chuyển badge liên kết thành tên thói quen lưu trữ `linkedHabitNameSnapshot`), không xóa mất bài viết cá nhân của người dùng; đồng thời cung cấp tính năng `Lưu trữ (Archive)` thói quen thay vì chỉ `Xóa vĩnh viễn`.

#### `ASM-013` — Đồng Bộ Lịch Ngoài (`Đồng bộ lịch` trong Cài đặt)
- **Trạng thái truy cập:** `Auth-Gated` / `Unobserved Runtime`
- **Bằng chứng trực tiếp:** Có hàng `Đồng bộ lịch ? -> Tùy chỉnh >` trong `#/account`.
- **Giả định:** Cho phép hiển thị sự kiện từ Google Calendar / Apple Calendar lên màn hình Lịch của HelloHabit và/hoặc xuất lời nhắc HelloHabit sang lịch ngoài qua iCal feed / OAuth.
- **Đề xuất triển khai:** Xếp vào **P2** — ưu tiên cung cấp **iCal Feed URL (đọc 1 chiều)** trước vì gọn nhẹ, sau đó mở rộng OAuth **Google Calendar 2 chiều** nếu cần.

#### `ASM-014` — Lưu Trữ Ảnh & Ghi Âm Trong Trình Soạn Nhật Ký
- **Trạng thái truy cập:** `Unobserved Runtime`
- **Bằng chứng trực tiếp:** Thanh công cụ nổi trong `#/log/new` có biểu tượng `🖼` (Ảnh) và `🎙` (Ghi âm).
- **Giả định:** Hình ảnh và tệp âm thanh được nén và lưu cục bộ (Guest) hoặc upload lên Object Storage (Firebase/S3) khi đăng nhập.
- **Đề xuất triển khai:** Xếp vào **P2**. Trên chế độ khách lưu dạng Blob trong `IndexedDB` (giới hạn dung lượng cảnh báo rõ, ví dụ <= 5MB/ảnh, <= 5 phút/ghi âm); khi có backend thì upload lên Object Storage với signed URLs.

#### `ASM-015` — Trình Tự Sắp Xếp Mặc Định & Kéo-Thả Trên Dashboard
- **Trạng thái truy cập:** `Unobserved Edge Behavior`
- **Giả định:** Người dùng có thể sắp xếp thủ công hoặc theo ưu tiên/tên/thời gian nhắc thông qua cài đặt danh sách.
- **Đề xuất triển khai:** Hỗ trợ sắp xếp mặc định theo thứ tự tạo / ưu tiên (`orderIndex`) và bổ sung kéo-thả sắp xếp thủ công (drag-and-drop) mượt mà trên cả Desktop và Mobile.

#### `ASM-016` — Xuất Ảnh Báo Cáo (`Lưu ảnh` tại `#/track/reports`)
- **Trạng thái truy cập:** `Unobserved Runtime` (đã thấy nút `Lưu ảnh`, chưa kiểm tra tệp ảnh xuất ra trên mobile/desktop).
- **Giả định:** Chụp vùng lưới báo cáo kèm tiêu đề kỳ (`Tháng 12 2026` / `2026`) và logo nhỏ thành ảnh PNG.
- **Đề xuất triển khai:** Dùng thư viện DOM-to-Canvas / SVG-to-PNG thuần phía client để xuất ảnh PNG độ phân giải `2x` (Retina) theo đúng Light/Dark Mode hiện tại mà không cần xử lý phía server.

---

## 3. Các Câu Hỏi Cần Bạn Xác Nhận Trước Khi Chuyển Sang GitHub Spec Kit (`[NEEDS CLARIFICATION]`)

Trước khi chúng ta dùng bộ tài liệu `research/` này để chạy `/speckit-constitution` và `/speckit-specify`, hãy cân nhắc chốt 5 quyết định phạm vi sau:

1. **Phạm vi phiên bản đầu tiên:** Bạn muốn xây dựng trước **P0 (MVP lõi)** rồi mở rộng dần sang P1/P2, hay đặc tả luôn trọn bộ **P0 + P1**?
2. **Chế độ dữ liệu & Xác thực:** Bạn muốn phiên bản đầu chạy **Local-First (Guest Mode hoàn toàn trên trình duyệt, không cần server)** trước, hay có **Backend + Database + Đăng nhập tài khoản** ngay từ đầu?
3. **Ngôn ngữ giao diện (i18n):** Ưu tiên **Tiếng Việt mặc định** (hỗ trợ chuyển đổi Song ngữ VN/EN) hay chỉ Tiếng Anh / Tiếng Việt?
4. **Công nghệ dự kiến (Tech Stack):** Bạn có định hướng cụ thể nào cho ngăn xếp công nghệ (ví dụ: Next.js / React + TypeScript + Tailwind CSS + IndexedDB/Supabase/PostgreSQL...) hay để tôi đề xuất ở bước `speckit-plan`?
5. **Thương hiệu & Tên gọi:** Ứng dụng sẽ giữ tên tạm thời hay bạn đã có tên sản phẩm riêng lấy cảm hứng từ HelloHabit (và có cần trang Landing Page tiếp thị giống `hellohabit.com` không hay vào thẳng ứng dụng web)?
