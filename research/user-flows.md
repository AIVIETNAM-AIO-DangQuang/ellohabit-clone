# Phân Tích Hành Trình Người Dùng (User Flows) — HelloHabit

> Tài liệu mô tả chi tiết **6 hành trình người dùng cốt lõi** theo yêu cầu (cùng 1 hành trình liên mô-đun Timer + Nhật ký), bao gồm điểm vào, các bước tương tác, nhánh quyết định, trạng thái hệ thống, điểm thoát và xử lý ngoại lệ — sẵn sàng chuyển hóa thành **Acceptance Scenarios** & **E2E Test Cases** trong GitHub Spec Kit.

---

## Hành Trình 1: Hướng Dẫn Người Dùng Mới (Onboarding)

- **Mục tiêu:** Đưa người dùng mới từ trang đích `hellohabit.com` vào sử dụng ngay Web App với ma sát tối thiểu và mở khóa App Shell sau hành động tạo giá trị đầu tiên.
- **Điểm vào:** Trang chủ `https://hellohabit.com/` hoặc mở trực tiếp `https://app.hellohabit.com/`.
- **Điểm thoát thành công:** Người dùng đang ở `#/track` với ít nhất 1 Tác vụ hoặc Thói quen và toàn bộ 4 tab điều hướng đã được mở khóa.

```mermaid
flowchart TD
    A["Truy cập hellohabit.com"] --> B["Bấm 'Continue on Web'"]
    B --> C["Màn hình Welcome (app.hellohabit.com/)"]
    C -->|"Đã có tài khoản"| D["Màn hình Đăng nhập (Apple / Google OAuth)"]
    D -->|"Xác thực thành công"| J["Vào #/track (Đồng bộ dữ liệu Cloud)"]
    C -->|"Bắt đầu (Get Started)"| E["Onboarding Showcase 8 bước (Today, Reports, Calendar, Journal, Timer, Quit, Health, Widgets)"]
    E -->|"Tiếp theo x8 (có thể Quay lại)"| F["Cổng Đồng bộ & Chế độ Khách"]
    F -->|"Google / Apple"| D
    F -->|"Tiếp tục không cần tài khoản"| G["Vào #/track — Modal Chào mừng"]
    G --> H["Trạng thái trống (Ẩn thanh điều hướng) + Coachmark trỏ vào FAB '+'"]
    H --> I["Tạo Tác vụ hoặc Thói quen đầu tiên"]
    I --> K["Mở khóa App Shell (4 tab + Dark Mode) + Hiện Coachmark 'Chọn chế độ xem'"]
```

### Chi tiết từng bước & Trạng thái hệ thống
1. **Trang đích -> Web App:** Người dùng xem nhanh các chip thói quen trượt ngang trên `hellohabit.com` -> bấm nút xanh `Continue on Web`.
2. **Welcome Screen:** Chọn `Bắt đầu >` (người dùng mới) hoặc `Đăng nhập` (người dùng cũ).
3. **8-Step Feature Showcase:** Thanh tiến trình trên đỉnh tăng dần qua 8 tính năng cốt lõi kèm mockup minh họa trực quan. *(Gợi ý cải tiến cho web của chúng ta: bổ sung nút `Bỏ qua (Skip)` ở góc trên phải để người dùng am hiểu vào app nhanh hơn.)*
4. **Cổng Tài khoản / Guest Mode:** Cho phép chọn đồng bộ đám mây (Google/Apple) **hoặc** `Tiếp tục không cần tài khoản >` để khởi tạo kho dữ liệu cục bộ tức thì.
5. **Progressive Unlock:** Khi lần đầu vào `#/track` chưa có dữ liệu, hệ thống đóng/ẩn 4 tab điều hướng và dùng Coachmark dẫn dắt tạo mục đầu tiên. Hoàn tất 1 mục -> App Shell mở khóa hoàn toàn.

---

## Hành Trình 2: Tạo Một Thói Quen (Creating a Habit)

- **Mục tiêu:** Thiết lập thành công một thói quen mới (Số lượng hoặc Từ bỏ) với màu sắc, mục tiêu, lịch thực hiện và lời nhắc tùy chọn.
- **Điểm vào:** Nút FAB `+` trên `#/track` -> chọn `Thói quen` (điều hướng tới `#/track/add`).
- **Điểm thoát thành công:** Thói quen mới được lưu và hiển thị ngay trên Dashboard `#/track` đúng nhóm (`Thói quen hằng ngày` hoặc `Thói quen khác`).

```mermaid
flowchart TD
    A["Dashboard #/track — Bấm FAB '+'"] --> B["Menu nổi: Chọn 'Thói quen'"]
    B --> C["Bước 1: Danh mục Gợi ý (#/track/add)"]
    C -->|"Chọn chip gợi ý (VD: Uống nước)"| D["Bước 2: Biểu mẫu điền sẵn thông số"]
    C -->|"Tìm thói quen"| C1["Lọc gợi ý theo từ khóa"] --> D
    C -->|"Thói quen tùy chỉnh"| D2["Bước 2: Biểu mẫu trống mặc định"]
    D --> E{"Loại theo dõi?"}
    D2 --> E
    E -->|"Số lượng (Count)"| F1["Cấu hình: Tên, Màu, Tích cực/Giảm bớt, Mục tiêu + Đơn vị + Kỳ, Lịch lặp"]
    E -->|"Từ bỏ (Quit)"| F2["Cấu hình: Tên, Màu, Ngày giờ bắt đầu từ bỏ, Bật/tắt 14 Cột mốc"]
    E -->|"Nhật ký / Tâm trạng / Cân nặng (P2)"| F3["Cấu hình tham số chuyên biệt"]
    F1 --> G["Bấm 'Tiếp theo' (Validate tên & mục tiêu > 0)"]
    F2 --> G
    F3 --> G
    G -->|"Lỗi hợp lệ"| H["Hiển thị thông báo lỗi tại trường sai"] --> E
    G -->|"Hợp lệ"| I["Bước 3: Modal Lời nhắc & Cài đặt bổ sung"]
    I -->|"Tùy chọn"| I1["Thêm Lời nhắc / Mở Cài đặt bổ sung (Mô tả, Danh sách, Ưu tiên, Lượng tăng, Timer)"]
    I1 --> J["Bấm 'Lưu thói quen'"]
    I -->|"Lưu ngay"| J
    J --> K["Lưu vào DB -> Về #/track -> Hiển thị thẻ thói quen mới"]
```

### Quy tắc chuyển tiếp quan trọng
- Đổi **Màu sắc** ở Bước 2 lập tức đổi màu nền thanh Header của Bước 2 và Modal Bước 3 (phản hồi thị giác tức thì).
- Nút `?` cạnh mỗi nhãn giải thích rõ khái niệm (`Tích cực vs Giảm bớt`, `Số ngày mỗi tuần`, `Lượng tăng`) để người dùng không bị nhầm logic mục tiêu.
- Nếu bấm `Hủy` ở Modal Bước 3 -> quay lại Bước 2 mà **không làm mất dữ liệu đang nhập**.

---

## Hành Trình 3: Hoàn Thành Một Thói Quen (Completing a Habit)

- **Mục tiêu:** Ghi nhận tiến độ cho đến khi đạt (hoặc bỏ qua có chủ đích) mục tiêu của thói quen trong ngày/kỳ, thông qua nhiều cách tương tác phù hợp từng ngữ cảnh.
- **Điểm vào:** Thẻ thói quen trên `#/track` hoặc màn hình Chi tiết `#/track/details/:id`.
- **Điểm thoát thành công:** Tiến độ được lưu thành `HabitLog`, trạng thái thẻ chuyển sang hoàn thành (`✓` + gạch ngang tên), và chuỗi `🔥` được cập nhật chính xác.

```mermaid
flowchart TD
    A["Thẻ Thói quen trên Dashboard (#/track)"] --> B{"Cách tương tác?"}
    B -->|"1 chạm nút '+' trên thẻ"| C["Cộng thêm incrementStep (VD: +1 cốc)"]
    B -->|"Bấm vào thân thẻ"| D["Mở Chi tiết #/track/details/:id (Tab Theo dõi)"]
    D --> D1["Bấm '+' hoặc '-' cạnh hộp vuông phân đoạn"]
    D --> D2["Bấm '# Nhập' -> Điền số chính xác"]
    D --> D3["Bấm '⏱ Bộ hẹn giờ' -> Chạy Timer tập trung -> Tự động cộng thời lượng"]
    D --> D4["Bấm '⏭ Bỏ qua (Skip)' -> Đánh dấu nghỉ hợp lệ (Giữ chuỗi)"]
    D --> D5["Bấm '📝 Ghi chú' -> Viết nhật ký gắn với lượt ghi"]
    C --> E["Lưu HabitLog + Cập nhật thanh nền & hộp vuông phân đoạn"]
    D1 --> E
    D2 --> E
    D3 --> E
    E --> F{"Tổng kỳ >= Mục tiêu? (Positive)"}
    F -->|"Chưa đạt"| G["Cập nhật tỷ số (VD: 6 / 10 cốc) & % thanh nền"]
    F -->|"Đã đạt"| H["Đổi nút '+' -> '✓' đặc màu, gạch ngang tên, tăng chuỗi +1 🔥"]
    H --> I{"Người dùng bấm nhầm?"}
    I -->|"Có (Bấm '-' hoặc xóa log trong Lịch sử)"| J["Hoàn tác log -> Gỡ trạng thái ✓ -> Tính lại chuỗi"]
```

### Luồng tương tác phụ (Edge Flow)
- **Ghi bổ sung ngày quá khứ:** Trên Dashboard chọn ngày hôm qua ở Date Strip (hoặc bấm ô ngày trên lịch tháng trong trang Chi tiết) -> thực hiện cùng thao tác `+` / `# Nhập` -> hệ thống tự động tính lại toàn bộ chuỗi liên tiếp từ ngày quá khứ tới hôm nay.

---

## Hành Trình 4: Theo Dõi Tiến Trình (Tracking Progress)

- **Mục tiêu:** Quan sát tổng thể mức độ tuân thủ thói quen qua nhiều lát cắt (theo ngày, tuần, tháng, năm, theo danh sách tùy chỉnh, theo lịch giờ và theo mốc cai bỏ).
- **Điểm vào:** Dashboard `#/track`, Ngăn kéo `≡`, hoặc Lịch `#/schedule`.

```mermaid
flowchart LR
    A["Dashboard #/track"] --> B["Cuộn Date Strip xem tiến độ từng ngày"]
    A --> C["Mở Ngăn kéo '≡'"]
    C --> C1["Đổi Chế độ hiển thị: Thu gọn / Hằng tuần / Hằng tháng / Hằng năm"]
    C --> C2["Lọc theo Danh sách tùy chỉnh hoặc Tìm kiếm nhanh"]
    A --> D["Xem Thói quen Từ bỏ (Quit)"]
    D --> D1["Theo dõi đồng hồ sống từng giây & % tới Cột mốc kế tiếp"]
    D1 -->|"Tái phạm"| D2["Bấm '↻ Đặt lại' -> Xác nhận -> Lưu lịch sử chuỗi cũ & Đếm lại từ 0"]
    A --> E["Chuyển Tab Lịch (#/schedule)"]
    E --> E1["Kiểm tra hàng Cả ngày & Khối giờ tác vụ/lời nhắc trong tuần"]
```

### Các điểm kiểm tra giá trị của hành trình
- Trong 1–2 lần bấm, người dùng chuyển được từ góc nhìn vi mô (**hôm nay còn thiếu bao nhiêu cốc nước**) sang góc nhìn trung mô (**tuần/tháng này đều đặn thế nào**) và vĩ mô (**bản đồ nhiệt cả năm**).
- Mọi thay đổi dữ liệu ở một màn hình (ví dụ hoàn thành tác vụ trên Dashboard) phản ánh tức thì trên các màn hình khác (Lịch, Nhật ký, Thống kê) mà không cần tải lại trang.

---

## Hành Trình 5: Tạo Tác Vụ (Creating a Task)

- **Mục tiêu:** Ghi nhanh công việc cần làm với đầy đủ ngày hạn, giờ, nhắc nhở, lặp lại, danh sách và độ ưu tiên; hỗ trợ nhập liên tục nhiều việc trong vài giây.
- **Điểm vào:** FAB `+` trên `#/track` -> chọn `Công việc`, hoặc FAB `+` trên `#/schedule`.
- **Điểm thoát thành công:** Tác vụ mới xuất hiện trên `Danh sách việc cần làm` (Dashboard), `Tất cả công việc` (Ngăn kéo) và trên `Lịch` (nếu có ngày đến hạn).

```mermaid
flowchart TD
    A["Bấm FAB '+' -> Chọn 'Công việc' (hoặc '+' trên Lịch)"] --> B["Mở Modal Thêm Nhanh Tác Vụ"]
    B --> C["Nhập Tiêu đề ('Bạn muốn làm gì?')"]
    C -->|"Smart Input (P1)"| C1["Tự phân tích ngày/giờ tự nhiên (VD: 'ngày mai 3pm')"]
    C --> D["Tùy chọn bổ sung: Mô tả, Màu (💧), Ngày/Giờ/Nhắc/Lặp (📅), Danh sách (≡), Ưu tiên (🚩)"]
    D --> E["Bấm nút gửi '↑' hoặc phím Enter"]
    E --> F{"Tiêu đề hợp lệ?"}
    F -->|"Rỗng"| G["Giữ nút '↑' vô hiệu hóa"]
    F -->|"Hợp lệ"| H["Lưu Task -> Cập nhật Dashboard & Lịch"]
    H --> I{"Thêm tiếp tác vụ khác?"}
    I -->|"Có"| J["Làm trống ô nhập, giữ modal mở"] --> C
    I -->|"Không (Bấm ngoài modal / Esc)"| K["Đóng Modal -> Về màn hình trước"]
```

### Vòng đời sau khi tạo
- Trên Dashboard: Bấm checkbox vuông để đánh dấu **Hoàn thành**; vuốt/menu để chọn **Không làm (Won't Do)**, **Lên lịch lại**, **Sửa**, hoặc **Xóa**.
- Nếu là tác vụ lặp lại: hoàn thành lần này tự động tạo lần kế tiếp và giữ lịch sử đã xong.

---

## Hành Trình 6: Xem Lại Các Số Liệu Thống Kê (Reviewing Statistics)

- **Mục tiêu:** Đánh giá hiệu quả rèn luyện theo từng thói quen riêng lẻ và trên toàn bộ hệ thống thói quen, kiểm tra kỷ lục chuỗi, kiểm toán lịch sử và xuất ảnh chia sẻ.
- **Điểm vào:**
  - Đường A (Chi tiết 1 thói quen): Bấm thẻ thói quen -> chuyển sang tab `Thống kê` (`?view=stats`) hoặc `Lịch sử hoạt động` (`?view=activity`).
  - Đường B (Toàn cục mọi thói quen): Bấm nút `📊` trên Top Bar của Dashboard (`#/track/reports`).

```mermaid
flowchart TD
    Start["Dashboard #/track"] -->|"Đường A: Bấm 1 thói quen"| Detail["Chi tiết Thói quen"]
    Start -->|"Đường B: Bấm icon '📊'"| Reports["Báo cáo Thói quen (#/track/reports)"]

    Detail --> Stats["Tab 'Thống kê' (?view=stats)"]
    Stats --> S1["Chọn bộ lọc: Tất cả / Năm / Tháng / Tuần / Ngày"]
    S1 --> S2["Xem Biểu đồ cột + Thẻ Tổng & Trung bình"]
    S2 --> S3["Cuộn xem Kỷ lục (Chuỗi dài nhất, Ngày/Tuần/Tháng/Năm) & Thời điểm tích cực nhất"]
    S3 -->|"Bấm 'Xem tất cả Chuỗi liên tiếp'"| S4["Modal Danh sách lịch sử mọi Chuỗi"]

    Detail --> Act["Tab 'Lịch sử hoạt động' (?view=activity)"]
    Act --> A1["Xem danh sách log theo thời gian -> Sửa/Xóa log sai -> Tự tính lại thống kê"]

    Reports --> R1["Chọn chế độ: Tuần / Tháng / Năm + Lọc Danh sách"]
    R1 --> R2["Quan sát Heatmap & % hoàn thành tất cả thói quen"]
    R2 -->|"Bấm 'Lưu ảnh'"| R3["Render & tải xuống ảnh PNG báo cáo"]
```

---

## Hành Trình 7 *(Liên Mô-đun)*: Phiên Tập Trung Với Timer & Ghi Nhật Ký

- **Mục tiêu:** Thể hiện sức mạnh tích hợp all-in-one giữa **Habit Tracking + Focus Timer + Journal**.

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant Detail as Chi tiết Thói quen
    participant Timer as Bộ hẹn giờ (#/track/timer)
    participant Store as Dữ liệu Thói quen & Nhật ký

    User->>Detail: Bấm nút "⏱ Bộ hẹn giờ" từ thói quen "Đọc sách"
    Detail->>Timer: Điều hướng kèm focusHabitId = "Đọc sách" (Header nhuộm màu thói quen)
    User->>Timer: Chọn Đếm ngược 30 phút & bấm "Bắt đầu"
    Timer->>Timer: Chạy vòng tròn tiến độ & ghi log Start/Pause/Resume
    Timer-->>User: Thông báo hoàn tất khi đạt 00:00
    Timer->>Store: Tạo TimerSession + cộng +30 phút vào HabitLog hôm nay
    Store-->>Detail: Cập nhật tiến độ (30/30 phút -> ✓) & tăng chuỗi 🔥
    User->>Detail: Bấm "📝 Ghi chú" viết tóm tắt chương sách vừa đọc
    Detail->>Store: Lưu JournalEntry liên kết Habit "Đọc sách" (30 phút)
    Store-->>User: Hiển thị thẻ Rich Text có badge [Đọc sách] [30 phút] trong Nhật ký (#/log)
```
