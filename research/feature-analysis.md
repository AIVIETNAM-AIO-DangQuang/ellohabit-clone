# Phân Tích Chi Tiết 11 Mô-đun Sản Phẩm (Feature Analysis) — HelloHabit

> **Mục đích tài liệu:** Đặc tả hành vi chức năng chi tiết của toàn bộ 11 mô-đun theo cấu trúc chuẩn **GitHub Spec Kit** (User Stories kèm Acceptance Scenarios `Given/When/Then`, Functional/Business Rules, Input/Output, Edge Cases và Key Entities).  
> **Quy ước gắn nhãn nguồn:**  
> - `[LIVE]` = Đã kiểm chứng trực tiếp qua tương tác thực tế trên `app.hellohabit.com` (Guest Mode).  
> - `[OFFICIAL-MOCKUP]` = Quan sát từ 8 màn hình Onboarding / 53 bài học `/tutorial`.  
> - `[ASSUMPTION]` = Hành vi chưa thể xác minh trực tiếp (xem chi tiết tại [assumptions.md](file:///c:/project/copy_hellohabit/research/assumptions.md)).

---

## Mô-đun 1: Bảng Điều Khiển — Dashboard (`#/track`)

- **Độ ưu tiên:** `P0` (Core Today view) | `P1` (Views Drawer, 4 Display Modes, Custom Lists)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 1.1 Mục đích
Là trung tâm điều phối hằng ngày (**Today / Hôm nay**), hợp nhất toàn bộ Tác vụ đến hạn, Thói quen hằng ngày và Thói quen khác (Từ bỏ, chu kỳ Tuần/Tháng) trong một góc nhìn duy nhất theo ngày đã chọn, giúp người dùng hoàn tất vòng lặp ghi nhận chỉ với 1 chạm.

### 1.2 Các câu chuyện người dùng (User Stories)
- **US-DASH-01 (P0):** Là người dùng, tôi muốn xem toàn bộ tác vụ và thói quen cần làm trong ngày hôm nay trên cùng một màn hình để không phải chuyển qua lại nhiều ứng dụng.
  - **Given** người dùng có ít nhất 1 tác vụ đến hạn hôm nay và 1 thói quen hằng ngày, **When** mở `#/track`, **Then** màn hình hiển thị hai nhóm có thể thu gọn `Danh sách việc cần làm` và `Thói quen hằng ngày` kèm số lượng mục chính xác.
- **US-DASH-02 (P0):** Là người dùng, tôi muốn chọn bất kỳ ngày nào trong quá khứ hoặc tương lai trên dải ngày để xem lại hoặc chấm bổ sung thói quen bị quên ghi nhận hôm qua.
  - **Given** đang ở ngày `Hôm nay`, **When** bấm ngày hôm qua trên Date Strip, **Then** tiêu đề đổi sang ngày đã chọn và toàn bộ tiến độ thẻ thói quen/tác vụ cập nhật đúng dữ liệu của ngày đó.
- **US-DASH-03 (P1):** Là người dùng có nhiều thói quen, tôi muốn chuyển chế độ hiển thị (`Thu gọn`, `Hằng tuần`, `Hằng tháng`, `Hằng năm`) hoặc lọc theo danh sách tùy chỉnh từ Ngăn kéo `≡` để bao quát tiến độ nhanh hơn.
  - **Given** người dùng mở Ngăn kéo `≡`, **When** chọn `Hằng tuần` hoặc một Danh sách tùy chỉnh, **Then** thẻ thói quen trên Dashboard đổi bố cục hiển thị tương ứng và chỉ hiện các mục thuộc bộ lọc.

### 1.3 Các thành phần giao diện chính
- **Top App Bar:** Cụm nút trái (`≡` Ngăn kéo Views/Lists + `📊` Báo cáo thói quen), tiêu đề ngày (`Hôm nay`), nút phải (`⏱` Bộ hẹn giờ).
- **Horizontal Date Strip:** Thanh chọn ngày cuộn ngang (~20 ngày trên Desktop, 7 ngày trên Mobile), đánh dấu nổi ngày đang chọn và hiển thị năm khi sang năm mới (`1/1 '27`).
- **Collapsible Sections:** `Danh sách việc cần làm`, `Thói quen hằng ngày`, `Thói quen khác` — mỗi nhóm có icon, tiêu đề, bộ đếm số lượng và nút tròn thu gọn/mở rộng (`⌄`).
- **Views / Lists Drawer (`≡`):** Nhóm `Danh sách / Bộ lọc` (`Chế độ xem hôm nay`, `Tất cả công việc`, `Tất cả thói quen`, danh sách tùy chỉnh), nhóm `Hiển thị thói quen` (`Thu gọn`, `Hằng tuần`, `Hằng tháng`, `Hằng năm`), ô `Tìm công việc & thói quen...`, nút `Quản lý danh sách / bộ lọc`.
- **FAB (`+`) & Chooser Menu:** Nút tròn đen góc dưới phải mở menu chọn `Công việc` hoặc `Thói quen`.
- **Empty State & Progressive Shell Unlock:** Khi có 0 mục, ẩn thanh điều hướng chính và hiển thị banner + coachmark dẫn hướng tạo mục đầu tiên.

### 1.4 Các tương tác của người dùng
- Cuộn ngang / bấm ngày trên Date Strip; bấm tiêu đề ngày để nhảy nhanh về `Hôm nay`.
- Bấm nút `⌄` để thu gọn hoặc mở rộng từng nhóm.
- Bấm `+` FAB -> chọn `Công việc` (mở modal thêm nhanh) hoặc `Thói quen` (điều hướng `#/track/add`).
- Bấm `≡` mở Ngăn kéo -> chuyển chế độ xem / tìm kiếm tức thì / quản lý danh sách.
- Chuyển nhanh Light/Dark Mode bằng công tắc ở góc dưới thanh trái (Desktop).

### 1.5 Các trường nhập liệu
- Ô tìm kiếm nhanh trong Ngăn kéo (`string`, lọc thời gian thực theo tên tác vụ & thói quen, không phân biệt hoa/thường).
- Ngày đang chọn (`YYYY-MM-DD`, mặc định là ngày hiện tại theo múi giờ máy khách).
- Bộ lọc chế độ xem (`today | all_tasks | all_habits | custom_list:<id>`) và chế độ hiển thị thói quen (`compact | weekly | monthly | yearly`).

### 1.6 Kết quả đầu ra mong đợi
- Hiển thị chính xác danh sách Tác vụ và Thói quen lọc theo ngày đang chọn và bộ lọc hiện hành.
- Cập nhật ngay lập tức số lượng mục trên tiêu đề nhóm và trên Ngăn kéo khi thêm/hoàn thành/xóa mục.
- Trạng thái thu gọn nhóm và chế độ hiển thị được lưu bền vững giữa các phiên làm việc.

### 1.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-DASH-01:** Một thói quen xuất hiện ở nhóm `Thói quen hằng ngày` nếu chu kỳ là `Ngày` và ngày đang chọn thuộc lịch hoạt động của nó; thói quen `Từ bỏ (Quit)` và thói quen chu kỳ `Tuần/Tháng/Năm` xuất hiện ở `Thói quen khác`.
- **BR-DASH-02:** Khi người dùng chưa có bất kỳ Tác vụ hay Thói quen nào (tổng = 0), hệ thống hiển thị trạng thái hướng dẫn lần đầu; ngay khi tổng >= 1, mở khóa vĩnh viễn toàn bộ App Shell.
- **BR-DASH-03:** Tác vụ quá hạn chưa hoàn thành vẫn cần hiển thị rõ trong `Chế độ xem hôm nay` (có nhãn ngày quá hạn) để tránh bị bỏ sót `[ASSUMPTION]`.
- **BR-DASH-04:** Trên Desktop (lưới 2 cột), nếu số thẻ trong một nhóm là số lẻ, giao diện giữ chỗ cân bằng ở cột phải.

### 1.8 Các trường hợp ngoại lệ (Edge Cases)
- **Đổi ngày qua nửa đêm (00:00):** Khi ứng dụng đang mở qua mốc 00:00, Date Strip và nhãn `Hôm nay` phải tự động cập nhật sang ngày mới mà không cần reload trang.
- **Chọn ngày trong tương lai:** Không cho phép hoặc cảnh báo nhẹ khi ghi nhận tiến độ thói quen cho ngày tương lai (hoặc cho phép lập kế hoạch tác vụ tương lai nhưng khóa nút `+` thói quen) `[ASSUMPTION]`.
- **Không có kết quả tìm kiếm / bộ lọc rỗng:** Hiển thị trạng thái rỗng rõ ràng kèm nút đặt lại bộ lọc.

---

## Mô-đun 2: Theo Dõi Thói Quen — Habit Tracking (`#/track`, `#/track/details/:id`)

- **Độ ưu tiên:** `P0` (Core logging, card progress, detail track) | `P1` (4 display modes, bulk/swipe actions)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 2.1 Mục đích
Cho phép người dùng ghi nhận tiến độ thực hiện thói quen nhanh chóng (1 chạm tăng/giảm, nhập số chính xác, bỏ qua có chủ đích hoặc ghi kèm ghi chú) và nhìn thấy phản hồi trực quan tức thì về mức độ hoàn thành.

### 2.2 Các câu chuyện người dùng (User Stories)
- **US-TRK-01 (P0):** Là người dùng, tôi muốn bấm nút `+` ngay trên thẻ thói quen ở Dashboard để tăng tiến độ theo bước nhảy mặc định.
  - **Given** thói quen `Uống nước` có tiến độ `1 / 10 cốc` và lượng tăng `1 cốc`, **When** bấm nút `+` trên thẻ, **Then** tiến độ cập nhật thành `2 / 10 cốc`, lớp nền màu mở rộng từ 10% lên 20%, và tạo 1 bản ghi `HabitLog` kèm timestamp.
- **US-TRK-02 (P0):** Là người dùng, tôi muốn thấy dấu hiệu thị giác rõ ràng ngay khi đạt đủ mục tiêu ngày.
  - **Given** thói quen `Uống nước` đang ở `9 / 10 cốc`, **When** bấm `+`, **Then** tiến độ đạt `10 / 10 cốc`, nút `+` chuyển thành nút nền màu thói quen có dấu `✓`, tên thói quen trong pill có đường gạch ngang, và chuỗi `🔥` tăng thêm `1`.
- **US-TRK-03 (P0):** Là người dùng, tôi muốn nhập thẳng một con số lớn (ví dụ `2500 bước`) hoặc bỏ qua ngày nghỉ ốm (`Bỏ qua / Skip`) để không bị đứt chuỗi oan.
  - **Given** đang ở trang Chi tiết thói quen tab `Theo dõi`, **When** bấm `# Nhập` và điền `5`, **Then** tiến độ tăng/cập nhật chính xác theo giá trị nhập; **When** bấm `⏭ Bỏ qua`, **Then** ngày đó được đánh dấu `Skipped` và không làm gãy chuỗi hiện tại.

### 2.3 Các thành phần giao diện chính
- **Habit Card (Compact):** Pill tên màu thói quen, pill chuỗi (`N 🔥`), lớp nền tiến độ tỷ lệ mờ, text tỷ số (`current / target unit`), nút hành động phải (`+` viền đứt / `✓` nền đặc / `↻` đồng bộ hoặc đặt lại).
- **Habit Detail — Tab `Theo dõi`:**
  - Lưới lịch tháng 7 cột (mỗi ô ngày có chỉ báo tiến độ dạng gạch phân đoạn ở đáy + tô màu khi có hoạt động).
  - Thanh điều hướng ngày (`Badge chuỗi` | `Tháng 12 23` | `< ◎ >`).
  - **Segmented Square Radial Stepper:** Hộp vuông bo góc hiển thị giá trị hiện tại & mục tiêu, viền chia đoạn, quạt màu thể hiện %, hai nút tròn `-` và `+` hai bên.
  - Thanh 4 nút đen: `# Nhập`, `⏱ Bộ hẹn giờ`, `⏭ Bỏ qua`, `📝 Ghi chú`.
  - Danh sách bản ghi hoạt động trong ngày (ví dụ `1 cốc — 23/12/26 04:20`).

### 2.4 Các tương tác của người dùng
- Bấm `+` trên thẻ (tăng 1 bước nhảy); bấm vào thân thẻ để mở Chi tiết `#/track/details/:id`.
- Vuốt ngang trên thẻ / mở menu ngữ cảnh để chọn nhanh: `Xóa`, `Sửa`, `Nhập`, `Bộ hẹn giờ`, `Bỏ qua`, `Ghi chú`.
- Trong Chi tiết: bấm `-` / `+` để giảm/tăng 1 bước; bấm `# Nhập` nhập số trực tiếp; bấm `⏱ Bộ hẹn giờ` mở Timer đã gắn sẵn thói quen này; bấm `⏭ Bỏ qua` đánh dấu skip; bấm `📝 Ghi chú` thêm ghi chú gắn với lượt ghi; bấm vào một ô ngày trên lịch tháng để đổi ngày đang chấm.

### 2.5 Các trường nhập liệu
- Giá trị tăng/giảm (`number > 0`, mặc định bằng `incrementAmount` của thói quen).
- Giá trị nhập thủ công (`# Nhập`): số nguyên hoặc thập phân `>= 0` (cho phép nhập giá trị cộng thêm hoặc đặt tổng ngày).
- Trạng thái ngày (`completed | partial | skipped | missed`).
- Ghi chú kèm lượt ghi (`string`, tùy chọn, rich text hoặc plain text).

### 2.6 Kết quả đầu ra mong đợi
- Bản ghi `HabitLog` được lưu kèm ngày, thời điểm tạo, giá trị, nguồn (`manual | quick_add | timer | quit_reset | journal_auto`).
- Tổng tiến độ ngày/tuần/tháng, thanh nền thẻ, ô lịch tháng, chuỗi `🔥` và bảng thống kê đồng bộ ngay lập tức.

### 2.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-TRK-01:** Cho phép vượt mục tiêu (ví dụ `35 / 30 min`, `12 / 10 cốc`); tỷ lệ hiển thị thanh nền bị chặn ở mức tối đa `100%` nhưng số thực vẫn được ghi nhận để tính Kỷ lục & Tổng thống kê.
- **BR-TRK-02:** Bấm `-` không được làm tổng ngày nhỏ hơn `0`; giảm về `0` sẽ hoàn tác bản ghi mới nhất hoặc đặt tiến độ ngày về `0` và tính lại chuỗi ngay lập tức.
- **BR-TRK-03:** Đánh dấu `Bỏ qua (Skip)` cho một ngày hợp lệ sẽ bảo toàn chuỗi (không tăng chuỗi nhưng không làm đứt chuỗi).
- **BR-TRK-04:** Với thói quen loại `Giảm bớt (Reduce)` (ví dụ *Uống ít hơn 2 ly cà phê*), vượt quá ngưỡng mục tiêu sẽ đổi trạng thái từ đạt sang vượt ngưỡng/thất bại thay vì đánh dấu hoàn thành tích cực.

### 2.8 Các trường hợp ngoại lệ (Edge Cases)
- Bấm `+` liên tục cực nhanh (rapid clicks): Cần xử lý optimistic UI không mất sự kiện và không nhân đôi sai lệch khi đồng bộ.
- Nhập số âm, chữ cái hoặc số cực lớn (`999999999`) trong `# Nhập`: Chặn nhập không hợp lệ, hiển thị lỗi ngắn gọn, giới hạn giá trị hợp lý.
- Xóa một bản ghi log trong quá khứ khiến ngày đó không còn đạt mục tiêu: Hệ thống phải tính lại chuỗi liên tiếp và kỷ lục toàn bộ từ ngày đó đến hiện tại.

---

## Mô-đun 3: Tạo Thói Quen — Habit Creation (`#/track/add`)

- **Độ ưu tiên:** `P0` (Count habit + Catalog cơ bản + Reminders UI) | `P1` (Quit habit, Additional Settings đầy đủ) | `P2` (Journal, Mood, Body Weight)
- **Nguồn chứng cứ:** `[LIVE]`

### 3.1 Mục đích
Hướng dẫn người dùng tạo nhanh thói quen mới thông qua danh mục gợi ý phong phú hoặc tùy chỉnh toàn diện (màu sắc, loại theo dõi, mục tiêu, lịch lặp, lời nhắc, thông số nâng cao) trong quy trình 3 bước rõ ràng.

### 3.2 Các câu chuyện người dùng (User Stories)
- **US-CRT-01 (P0):** Là người dùng mới, tôi muốn chọn một thói quen gợi ý sẵn như `Uống nước` hoặc `Đọc sách` để ứng dụng điền sẵn tên, màu sắc, đơn vị và mục tiêu hợp lý.
  - **Given** người dùng mở `#/track/add`, **When** bấm chip `Uống nước`, **Then** chuyển sang Bước 2 với Tên = `Uống nước`, Màu = Lavender, Loại theo dõi = `Số lượng`, Loại mục tiêu = `Tích cực`, Mục tiêu = `10 cốc mỗi Ngày`.
- **US-CRT-02 (P0):** Là người dùng, tôi muốn tự tạo thói quen tùy chỉnh với lịch trình linh hoạt (mọi ngày, các ngày cụ thể trong tuần, hoặc số ngày mỗi tuần).
  - **Given** người dùng bấm `Thói quen tùy chỉnh`, **When** nhập tên, chọn màu, đặt mục tiêu `30 phút mỗi Ngày` vào `Thứ 2, Thứ 4, Thứ 6` và bấm `Tiếp theo` -> `Lưu thói quen`, **Then** thói quen được lưu và xuất hiện trên Dashboard vào đúng các ngày T2/T4/T6.
- **US-CRT-03 (P1):** Là người dùng, tôi muốn đặt lời nhắc, lượng tăng tùy chỉnh (ví dụ `250 ml` mỗi lần bấm `+`) và bộ hẹn giờ mặc định ngay lúc tạo thói quen.
  - **Given** người dùng đang ở Bước 3 (Modal Lưu), **When** thêm 1 lời nhắc `08:00`, mở `Cài đặt bổ sung`, đổi `Lượng tăng` thành `250 ml` và bấm `Lưu thói quen`, **Then** mọi cấu hình được lưu và áp dụng ngay khi theo dõi.

### 3.3 Các thành phần giao diện chính
- **Bước 1 — Thư viện Gợi ý (`Thử một gợi ý...`):**
  - 5 nhóm theo Loại theo dõi:
    1. **Số lượng (`Count`):** 5 hàng danh mục (`Thể hình`, `Sức khỏe`, `Tinh thần`, `Việc nhà`, `Giảm bớt`) với chip màu trượt ngang.
    2. **Từ bỏ (`Quit`):** 12+ gợi ý (*Bỏ hút thuốc, Bỏ rượu bia, Bỏ mạng xã hội, Bỏ cắn móng tay, Bỏ cạy da, Bỏ cà phê, Bỏ đường, Bỏ đồ ăn vặt...*).
    3. **Nhật ký (`Journal`):** 7 gợi ý (*Nhật ký, Tự suy ngẫm, Khẳng định tích cực, Nhật ký cá nhân, Nhật ký biết ơn, Nhật ký ăn uống, Nhật ký giấc mơ*) kèm biểu tượng đồng bộ tự động `↻`.
    4. **Tâm trạng (`Mood`):** Theo dõi cảm xúc theo thời gian.
    5. **Cân nặng (`Body Weight`):** Theo dõi tiến độ & xu hướng cân nặng.
  - Thanh đáy cố định: `Tìm thói quen 🔍` và `Thói quen tùy chỉnh >`.
- **Bước 2 — Biểu mẫu cấu hình:** Header nhuộm màu thói quen; các hàng nhập liệu kèm nút `?` giải thích; thanh đáy `< Quay lại` và `Tiếp theo >`.
- **Bước 3 — Modal `Lời nhắc & Cài đặt bổ sung`:** Header màu thói quen; phần `Lời nhắc` (`Thêm lời nhắc +`); phần thu gọn `Cài đặt bổ sung` (Mô tả, Danh sách, Ưu tiên, Lượng tăng, Cài đặt bộ hẹn giờ); 2 nút `Hủy` và `Lưu thói quen`.

### 3.4 Các tương tác của người dùng
- Cuộn dọc/ngang xem gợi ý, gõ từ khóa tìm gợi ý, bấm chọn 1 gợi ý hoặc `Thói quen tùy chỉnh`.
- Đổi màu sắc qua bảng chọn màu -> toàn bộ thanh header đổi màu theo thời gian thực.
- Bấm nút `?` bên cạnh bất kỳ nhãn nào để xem giải thích ngắn về trường đó.
- Chuyển đổi `Loại theo dõi` sẽ tự động biến đổi các trường mục tiêu phía dưới cho phù hợp (ví dụ đổi sang `Từ bỏ` sẽ hiện `Ngày bắt đầu từ bỏ` và `Thông báo cột mốc`).

### 3.5 Các trường nhập liệu

| Trường | Kiểu | Bắt buộc | Mặc định / Ghi chú |
|---|---|---|---|
| `name` (Tên) | Text (có nút xóa `×`) | Có | 1–80 ký tự; tự điền nếu chọn gợi ý |
| `color` (Màu) | Color Swatch ID | Có | Mặc định theo gợi ý hoặc ngẫu nhiên từ bảng màu thích ứng |
| `trackingType` (Loại theo dõi) | Enum (`count`, `quit`, `journal`, `mood`, `weight`) | Có | `count` |
| `goalDirection` (Loại mục tiêu) | Enum (`positive`, `reduce`) | Khi `count` | `positive` ("Ít nhất") hoặc `reduce` ("Tối đa") |
| `targetAmount` (Số lượng mục tiêu) | Number (`> 0`) | Khi `count`/`journal` | `1` (hoặc giá trị gợi ý như `10`) |
| `unit` (Đơn vị) | Select + Custom (`lần`, `phút`, `giờ`, `cốc`, `bước`, `trang`, `km`...) | Khi `count` | `lần` |
| `goalPeriod` (Chu kỳ mục tiêu) | Enum (`day`, `week`, `month`, `year`, `custom`) | Khi `count` | `day` |
| `scheduleType` (Lịch thực hiện) | Radio (`every_day`, `specific_weekdays`, `days_per_week`) | Khi `period=day` | `every_day` |
| `scheduleWeekdays` | Array `[0..6]` | Khi `specific_weekdays` | Ít nhất 1 ngày |
| `scheduleDaysPerWeek` | Integer (`1..7`) | Khi `days_per_week` | `3` |
| `reminders` (Lời nhắc) | Array `{ time, days, enabled }` | Không | `[]` |
| `description` (Mô tả) | Text | Không | Trống |
| `listId` (Danh sách) | Reference `CustomList` | Không | `Mặc định` |
| `priority` (Ưu tiên) | Enum (`none`, `low`, `medium`, `high`) | Không | `none` |
| `incrementStep` (Lượng tăng) | Number (`> 0`) | Không | `1` (cùng đơn vị với `unit`) |
| `timerPreset` (Cài đặt bộ hẹn giờ) | `{ mode, defaultDurationSec }` | Không | Theo cài đặt chung |

### 3.6 Kết quả đầu ra mong đợi
- Tạo mới thực thể `Habit` kèm danh sách `HabitReminder` (nếu có), đóng form, chuyển về `#/track` và hiển thị ngay thói quen mới trong nhóm phù hợp.

### 3.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-CRT-01:** Không cho bấm `Tiếp theo` / `Lưu thói quen` nếu `name` rỗng sau khi trim khoảng trắng, hoặc `targetAmount <= 0`.
- **BR-CRT-02:** Nếu chọn `Các ngày cụ thể trong tuần`, bắt buộc phải tích ít nhất 1 thứ trong tuần.
- **BR-CRT-03:** Giới hạn số lượng thói quen hoạt động / lời nhắc trên gói Free (nếu áp dụng mô hình Freemium) — xem `[ASSUMPTION]` `ASM-003`.
- **BR-CRT-04:** Mọi trường cấu hình ở Bước 2 & 3 đều có thể chỉnh sửa lại sau đó từ menu `•••` -> `Sửa` trong Chi tiết thói quen.

### 3.8 Các trường hợp ngoại lệ (Edge Cases)
- Tên thói quen trùng nhau: Cho phép tạo (hoặc cảnh báo nhẹ), vì định danh dựa trên `id` duy nhất.
- Người dùng bấm `Quay lại` khi đang nhập dở: Giữ lại hoặc hỏi xác nhận nếu đã chỉnh sửa đáng kể để tránh mất dữ liệu nhập.
- Đổi `unit` hoặc `targetAmount` trên thói quen đã có lịch sử log cũ: Chỉ áp dụng cho tính toán mục tiêu hiện tại/tương lai hoặc có tùy chọn rõ ràng cách áp dụng lên lịch sử `[ASSUMPTION]`.

---

## Mô-đun 4: Mục Tiêu — Goals (`#/track/add`, `#/track/details/:id`)

- **Độ ưu tiên:** `P0` (Positive/Reduce, Daily/Weekly/Monthly) | `P1` (Yearly, Custom period, Quit milestones) | `P2` (Journal/Mood/Weight goals)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 4.1 Mục đích
Định nghĩa tiêu chí thế nào là "đạt" cho mỗi thói quen theo nhiều mô hình hành vi khác nhau (xây thói quen mới, cắt giảm thói quen xấu, duy trì chuỗi từ bỏ, theo dõi chỉ số định tính/định lượng) trên nhiều khung thời gian.

### 4.2 Các câu chuyện người dùng (User Stories)
- **US-GOAL-01 (P0):** Là người dùng, tôi muốn đặt mục tiêu theo tuần (ví dụ `Đọc 200 trang mỗi Tuần`) thay vì ép buộc ngày nào cũng phải đạt số cố định.
  - **Given** thói quen `Đọc sách` có mục tiêu `200 trang / Tuần`, **When** người dùng ghi `60 trang` thứ Hai và `140 trang` thứ Tư, **Then** tổng tuần đạt `200 / 200 trang` (`100%`) và kỳ tuần đó được tính là hoàn thành.
- **US-GOAL-02 (P0):** Là người dùng, tôi muốn tạo mục tiêu **Giảm bớt (Reduce)** (ví dụ `Uống tối đa 1 cốc cà phê mỗi Ngày`) để kiểm soát giới hạn tối đa.
  - **Given** thói quen có `goalDirection = reduce` và `targetAmount = 1`, **When** tiến độ ngày là `0` hoặc `1`, **Then** ngày đó được xem là trong giới hạn đạt; **When** ghi nhận lên `2`, **Then** trạng thái chuyển sang vượt ngưỡng (không đạt mục tiêu).

### 4.3 Các thành phần giao diện chính
- Bộ điều khiển cấu hình mục tiêu trong `#/track/add`: Dropdown `Loại mục tiêu` (`Tích cực` / `Giảm bớt`), nhãn ngữ cảnh (`Ít nhất` / `Tối đa`), bộ tăng giảm số lượng, dropdown đơn vị, dropdown kỳ (`Ngày / Tuần / Tháng / Năm / Tùy chỉnh`), nhóm radio lịch lặp.
- Hiển thị mục tiêu trên Dashboard card (`1 / 10 cốc`), trong Detail Radial Stepper (`1 cốc / Mục tiêu: 10 cốc`), và trên tiêu đề Báo cáo (`Drink Water - 8 cups per day`).

### 4.4 Các tương tác của người dùng
- Chọn hướng mục tiêu, nhập số lượng bằng stepper hoặc gõ phím, chọn đơn vị & chu kỳ, tùy chọn lịch ngày hoạt động.
- Cập nhật lại mục tiêu bất kỳ lúc nào qua `Sửa thói quen`.

### 4.5 Các trường nhập liệu
- `goalDirection`: `positive` (`>= target`) | `reduce` (`<= target`).
- `targetAmount`: Số dương (hỗ trợ số thập phân như `1.5 giờ`, `2.5 km`).
- `unit`: Đơn vị đo lường.
- `period`: `day | week | month | year | custom (N days)`.
- `schedule`: `every_day | specific_weekdays | days_per_week`.

### 4.6 Kết quả đầu ra mong đợi
- Tính chính xác `progressRatio` (`0..1+`), `isCompleted` (`boolean`), và trạng thái từng kỳ (`completed | in_progress | exceeded | skipped | missed`).

### 4.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-GOAL-01:** Chu kỳ `Tuần` bắt đầu theo thiết lập `Bắt đầu tuần` (`Thứ Hai` hoặc `Chủ Nhật`) trong Cài đặt.
- **BR-GOAL-02:** Với mục tiêu `Positive`, kỳ đạt khi `sum(logs_in_period) >= targetAmount`.
- **BR-GOAL-03:** Với mục tiêu `Reduce`, kỳ đạt khi kết thúc kỳ có `sum(logs_in_period) <= targetAmount`; nếu vượt quá ngay trong kỳ, cảnh báo vượt ngưỡng lập tức.
- **BR-GOAL-04:** Với lịch `Số ngày mỗi tuần` (ví dụ 3 ngày/tuần), người dùng hoàn thành bất kỳ 3 ngày nào trong tuần sẽ được tính đạt mục tiêu tuần mà không bị phạt ở 4 ngày nghỉ còn lại.

### 4.8 Các trường hợp ngoại lệ (Edge Cases)
- Tháng có số ngày khác nhau (28, 29, 30, 31 ngày) và năm nhuận khi tính chu kỳ `Tháng` / `Năm`.
- Người dùng đổi `Bắt đầu tuần` từ Thứ Hai sang Chủ Nhật: Cần tính lại ranh giới tuần nhất quán cho cả Dashboard, Thống kê và Lịch.

---

## Mô-đun 5: Chuỗi Hành Động (Streaks) & Thống Kê (Statistics) (`?view=stats`, `?view=activity`, `#/track/reports`)

- **Độ ưu tiên:** `P0` (Current/Longest Streak, Monthly Calendar, Basic totals) | `P1` (Full 5-range Stats, Records, Activity History, Global Reports + Save Image)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 5.1 Mục đích
Trực quan hóa tính nhất quán dài hạn bằng chuỗi liên tiếp (streaks), biểu đồ xu hướng, kỷ lục cá nhân và bản đồ nhiệt toàn cục (Habit Reports) nhằm duy trì động lực và giúp người dùng phát hiện quy luật hành vi.

### 5.2 Các câu chuyện người dùng (User Stories)
- **US-STAT-01 (P0):** Là người dùng, tôi muốn thấy ngay chuỗi hiện tại (`5 🔥`) trên thẻ thói quen và chuỗi dài nhất trong trang Thống kê để giữ nhịp không bỏ lỡ ngày nào.
  - **Given** người dùng đã đạt mục tiêu 4 ngày liên tiếp gần nhất và vừa hoàn thành hôm nay, **When** xem thẻ thói quen, **Then** badge chuỗi hiển thị `5 🔥`.
- **US-STAT-02 (P1):** Là người dùng, tôi muốn lọc thống kê một thói quen theo `Tất cả / Năm / Tháng / Tuần / Ngày` để xem biểu đồ cột, Tổng, Trung bình và các kỷ lục cá nhân.
  - **Given** người dùng mở tab `Thống kê` của một thói quen, **When** chuyển qua lại giữa `Tuần`, `Tháng`, `Năm`, **Then** biểu đồ cột, thẻ `Tổng` và thẻ `Trung bình` tự động tính lại theo khung thời gian đó.
- **US-STAT-03 (P1):** Là người dùng, tôi muốn xem Báo cáo tổng hợp (`#/track/reports`) dạng bản đồ nhiệt Tuần/Tháng/Năm cho toàn bộ thói quen và lưu thành ảnh (`Lưu ảnh`) để chia sẻ hoặc lưu trữ.
  - **Given** người dùng mở `#/track/reports`, **When** chọn tab `Năm` và bấm `Lưu ảnh`, **Then** hiển thị lưới contribution heatmap kèm `% hoàn thành` từng thói quen và tải xuống tệp ảnh PNG độ nét cao.

### 5.3 Các thành phần giao diện chính
- **Tab `Thống kê` (`?view=stats`):**
  - 5 nút segmented filter: `Tất cả`, `Năm`, `Tháng`, `Tuần`, `Ngày`.
  - Bộ chọn khoảng thời gian (`Tháng 12 2026 | < Hôm nay >`).
  - Biểu đồ cột màu thói quen (Bar Chart) với trục thời gian.
  - 2 thẻ chỉ số ngang: `Tổng [Kỳ]` (ví dụ `1 cốc`) và `Trung bình [Kỳ]` (ví dụ `7 cốc mỗi tuần`).
  - Khối **`Kỷ lục thói quen ?`:** Thẻ `Chuỗi dài nhất`, nút màu thói quen `🔥 Xem tất cả Chuỗi liên tiếp`, các thẻ `Kỷ lục Hằng ngày`, `Kỷ lục Hằng tuần`, `Kỷ lục Hằng tháng`, `Kỷ lục Hằng năm` kèm ngày đạt kỷ lục.
  - Khối **Phân tích hoạt động:** Ngày tích cực nhất trong tuần, Tuần tích cực nhất trong tháng, Tháng tích cực nhất trong năm.
- **Tab `Lịch sử hoạt động` (`?view=activity`):** Danh sách toàn bộ các lượt ghi theo thứ tự mới nhất trước, cho phép sửa/xóa từng bản ghi.
- **Trang `Báo cáo thói quen` (`#/track/reports`):** 3 tab `Tuần / Tháng / Năm`, điều hướng thời gian `< Hôm nay >`, nút lọc danh sách trên góc phải, lưới bản đồ nhiệt từng thói quen kèm `% hoàn thành`, nút cố định đáy `Lưu ảnh`.

### 5.4 Các tương tác của người dùng
- Chuyển giữa 5 phạm vi thời gian, tiến/lùi kỳ (`<` / `>`), nhảy về `Hôm nay`.
- Chạm/hover vào cột biểu đồ để xem giá trị chính xác của điểm dữ liệu.
- Bấm `Xem tất cả Chuỗi liên tiếp` mở modal liệt kê các chuỗi lịch sử (ngày bắt đầu – ngày kết thúc – độ dài).
- Trong `Báo cáo thói quen`: lọc theo danh sách, đổi chế độ Tuần/Tháng/Năm, bấm `Lưu ảnh`.

### 5.5 Các trường nhập liệu
- Bộ lọc khoảng thời gian (`all | year | month | week | day`) và mốc thời gian mục tiêu (`anchorDate`).
- Bộ lọc danh sách trong Reports (`listId | all`).

### 5.6 Kết quả đầu ra mong đợi
- Chuỗi hiện tại, chuỗi dài nhất, danh sách mọi chuỗi, tổng, trung bình, 4 cấp kỷ lục và tỷ lệ `% hoàn thành` nhất quán tuyệt đối giữa Dashboard, Tab Thống kê và trang Báo cáo.
- Xuất ảnh PNG sạch đẹp (không dính thanh điều hướng thừa) khi bấm `Lưu ảnh`.

### 5.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-STAT-01 (Quy tắc tính Chuỗi):**
  - Ngày nghỉ không nằm trong lịch (ví dụ Thứ 7/CN với thói quen chỉ làm T2–T6) và ngày `Skipped` **không làm đứt chuỗi** nhưng cũng không cộng thêm vào độ dài chuỗi.
  - Nếu hôm nay chưa kết thúc và chưa hoàn thành, chuỗi hiện tại vẫn hiển thị chuỗi tính tới hết hôm qua (để không báo `0` sớm vào buổi sáng); chỉ đặt về `0` khi một ngày theo lịch đã trôi qua mà không đạt và không skip.
- **BR-STAT-02:** Tỷ lệ `% hoàn thành` trên Báo cáo = `(số ngày/kỳ đạt mục tiêu trong khoảng thời gian đã trôi qua) / (tổng số ngày/kỳ theo lịch đã trôi qua kể từ ngày tạo thói quen)` — không phạt các ngày trước khi thói quen được tạo hoặc các ngày tương lai.
- **BR-STAT-03:** Cường độ màu ô trên bản đồ nhiệt phản ánh tỷ lệ tiến độ (`0%` = xám nhạt, `1–99%` = màu thói quen mờ theo bậc, `>=100%` = màu thói quen đậm).

### 5.8 Các trường hợp ngoại lệ (Edge Cases)
- Thói quen mới tạo chưa có dữ liệu: Hiển thị `0 ngày (chưa có chuỗi)` và biểu đồ rỗng sạch sẽ, không lỗi chia cho 0 (`NaN%`).
- Người dùng quay lại ghi bổ sung cho một ngày bị bỏ lỡ cách đây 3 ngày: Hệ thống phải tự động nối lại 2 chuỗi liền kề thành 1 chuỗi dài hơn và cập nhật lại `Chuỗi dài nhất`.

---

## Mô-đun 6: Quản Lý Tác Vụ — Task Management (`#/track`, Modal Quick-Add)

- **Độ ưu tiên:** `P0` (Quick-add cơ bản, hoàn thành, sửa/xóa, xem theo ngày) | `P1` (Repeating tasks, Smart Date Input, Lists, Priorities, Won't Do)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 6.1 Mục đích
Cung cấp trình quản lý việc cần làm (To-Do List) tốc độ cao ngay cạnh thói quen, hỗ trợ từ việc vặt một lần đến các đầu việc lặp lại định kỳ, có ngày giờ, lời nhắc, danh sách phân loại và mức độ ưu tiên.

### 6.2 Các câu chuyện người dùng (User Stories)
- **US-TASK-01 (P0):** Là người dùng, tôi muốn thêm nhanh nhiều tác vụ liên tiếp từ nút `+` mà không phải trải qua nhiều bước.
  - **Given** mở Modal thêm tác vụ nhanh, **When** nhập tiêu đề `Review design tokens` và bấm nút gửi `↑` (hoặc `Enter`), **Then** tác vụ được thêm vào `Danh sách việc cần làm` của ngày đã chọn và ô nhập được làm trống sẵn sàng nhập tác vụ tiếp theo.
- **US-TASK-02 (P0):** Là người dùng, tôi muốn tích hoàn thành tác vụ ngay trên Dashboard.
  - **Given** tác vụ chưa hoàn thành hiển thị trên Dashboard, **When** bấm ô checkbox vuông bên phải, **Then** tác vụ chuyển sang trạng thái đã xong (gạch ngang/làm mờ hoặc chuyển xuống nhóm hoàn thành) và có thể bỏ tích để hoàn tác.
- **US-TASK-03 (P1):** Là người dùng, tôi muốn gõ ngôn ngữ tự nhiên (ví dụ `"Đóng tiền điện ngày mai 9am"`) hoặc đặt lịch lặp lại hằng tuần để không phải nhập lại tác vụ định kỳ.
  - **Given** tính năng Smart Input bật, **When** gõ `"Đóng tiền điện ngày mai 9am"`, **Then** hệ thống tự nhận diện và gán ngày đến hạn = ngày mai lúc `09:00`; nếu bật `Lặp lại`, khi hoàn thành lần này sẽ tự sinh phiên bản kế tiếp và giữ lịch sử lần đã xong.

### 6.3 Các thành phần giao diện chính
- **Task Card trên Dashboard:** Ô vuông icon màu danh sách (`28×28`), Tiêu đề, Nhãn ngày/giờ đến hạn (`Hôm nay`, `3:00 PM`), hàng icon metadata (ghi chú, chuông nhắc, cờ ưu tiên màu), Checkbox vuông (`36×36`).
- **Task Quick-Add Modal:**
  - Ô nhập Tiêu đề (`Bạn muốn làm gì?`) + nút giọt nước chọn màu bên phải.
  - Ô nhập `Mô tả (Không bắt buộc)`.
  - Thanh pill cấu hình phía dưới: `[📅 Hôm nay]` (chọn Ngày, Giờ, Thời lượng, Lời nhắc, Lặp lại), `[≡ Danh sách]`, `[🚩 Ưu tiên]`, và nút tròn đen `↑` (Submit).
- **Chế độ xem `Tất cả công việc` trong Ngăn kéo:** Danh sách tổng hợp tất cả tác vụ không giới hạn ngày (Quá hạn, Hôm nay, Sắp tới, Không có ngày hạn, Đã xong).

### 6.4 Các tương tác của người dùng
- Mở Modal nhanh -> gõ tiêu đề -> chọn nhanh ngày/danh sách/ưu tiên -> `Enter` / `↑`.
- Bấm checkbox để hoàn thành / bỏ hoàn thành.
- Bấm vào thẻ tác vụ để mở chi tiết sửa đầy đủ các trường.
- Vuốt / menu ngữ cảnh trên thẻ: `Hoàn thành`, `Không làm (Won't Do)`, `Lên lịch lại`, `Sửa`, `Xóa`.

### 6.5 Các trường nhập liệu

| Trường | Kiểu | Bắt buộc | Mặc định |
|---|---|---|---|
| `title` | Text | Có | Trống (hỗ trợ Smart Date/Time parsing ở P1) |
| `description` | Textarea | Không | Trống |
| `color` | Color Swatch ID | Không | Kế thừa màu của Danh sách |
| `dueDate` | Date (`YYYY-MM-DD`) | Không | Ngày đang chọn trên Dashboard/Lịch |
| `dueTime` / `endTime` | Time (`HH:mm`) | Không | Trống (hiển thị dạng `Cả ngày` trên Lịch) |
| `reminder` | Datetime / Offset | Không | Không nhắc |
| `repeatRule` | Recurrence (`none`, `daily`, `weekly`, `monthly`, `yearly`, `custom`) | Không | `none` |
| `listId` | Reference `CustomList` | Không | `Mặc định` |
| `priority` | Enum (`none`, `low`, `medium`, `high`) | Không | `none` |
| `status` | Enum (`pending`, `completed`, `wont_do`) | Hệ thống | `pending` |

### 6.6 Kết quả đầu ra mong đợi
- Tác vụ hiển thị tức thì ở `Danh sách việc cần làm` trên Dashboard, trong `Tất cả công việc`, và tự động ánh xạ lên màn hình `Lịch` (hàng `Cả ngày` nếu chỉ có ngày, hoặc khối theo giờ nếu có giờ cụ thể).

### 6.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-TASK-01:** Tiêu đề không được rỗng; nút `↑` bị vô hiệu hóa khi chưa có ký tự hợp lệ.
- **BR-TASK-02:** Trạng thái `Không làm (Won't Do)` đánh dấu tác vụ đã đóng mà không tính là hoàn thành tích cực, giữ lại trong lịch sử thay vì xóa mất.
- **BR-TASK-03:** Khi hoàn thành tác vụ lặp lại, hệ thống ghi nhận bản thể hiện tại là `completed` (giữ nguyên trên ngày đó trong lịch sử) và tạo/lên lịch lần kế tiếp theo `repeatRule`.
- **BR-TASK-04:** Thứ tự sắp xếp mặc định trong ngày ưu tiên theo giờ đến hạn (có giờ trước, cả ngày sau) hoặc theo mức Ưu tiên (`High -> Medium -> Low -> None`) tùy cấu hình sắp xếp `[ASSUMPTION]`.

### 6.8 Các trường hợp ngoại lệ (Edge Cases)
- Tác vụ không có `dueDate` (Inbox/Backlog): Không hiển thị trên Lịch ngày cụ thể, nhưng truy cập được qua chế độ xem `Tất cả công việc`.
- Sửa hoặc xóa tác vụ lặp lại: Cần hỏi rõ phạm vi (`Chỉ lần này` hay `Tất cả các lần trong tương lai`).
- Smart Input nhận diện nhầm (ví dụ tiêu đề chứa chữ `"Thứ 2"` nhưng người dùng không muốn đặt ngày): Cần cho phép bấm bỏ highlight/chip ngày tự động để giữ nguyên chữ thuần.

---

## Mô-đun 7: Lịch — Calendar (`#/schedule`)

- **Độ ưu tiên:** `P1` (7-day time-blocking grid, All-Day strip, task/habit reminder blocks) | `P2` (External Calendar Sync, Drag-and-drop resize)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 7.1 Mục đích
Trực quan hóa lịch trình tuần theo từng khung giờ (time-blocking), kết nối liền mạch Tác vụ có hạn/giờ và Lời nhắc Thói quen để người dùng nhìn thấy khối lượng công việc và phân bổ thời gian thực tế trong ngày.

### 7.2 Các câu chuyện người dùng (User Stories)
- **US-CAL-01 (P1):** Là người dùng, tôi muốn xem toàn bộ tác vụ cả ngày và các khối giờ của tác vụ/thói quen trên lưới lịch 7 ngày để sắp xếp ngày hợp lý không bị chồng chéo.
  - **Given** có 1 tác vụ cả ngày và 2 tác vụ/lời nhắc có khung giờ cụ thể trong tuần này, **When** mở `#/schedule`, **Then** tác vụ cả ngày hiển thị ở hàng All-Day trên đỉnh cột ngày, các khối có giờ hiển thị đúng vị trí `HH:mm`, và vạch đen chỉ giờ hiện tại nằm đúng khung giờ thực tế.
- **US-CAL-02 (P1):** Là người dùng, tôi muốn tạo nhanh tác vụ ngay trên một ngày/khung giờ từ màn hình Lịch.
  - **Given** đang ở `#/schedule`, **When** bấm nút `+` FAB hoặc chạm vào một ô giờ trống, **Then** mở Modal Thêm Tác vụ với ngày (và giờ nếu chạm ô giờ) được điền sẵn.

### 7.3 Các thành phần giao diện chính
- **Top Bar:** Nút `≡` (chọn bộ lọc/lịch), tiêu đề `Lịch`, nút `•••` (tùy chọn hiển thị lịch).
- **Date Navigation Bar:** Pill chọn tháng/năm (`Thg 12 2026`), bộ nút `< Hôm nay >`.
- **7-Day Header Row:** Thứ (`T2..CN`) + Ngày (`21..27`), cột hôm nay được tô nền nhẹ nổi bật.
- **All-Day Strip:** Hàng nằm ngay dưới tiêu đề ngày, chứa các pill màu đại diện cho tác vụ chỉ có ngày đến hạn (không có giờ).
- **Hourly Grid (`00:00–23:00`):** Cột nhãn giờ bên trái + 7 cột lưới đường kẻ mảnh; vạch thời gian thực màu đen có chấm tròn ở đầu cột `Hôm nay`; các khối sự kiện màu sắc có tiêu đề, khung giờ và biểu tượng chuông nhắc.
- **FAB (`+`):** Thêm tác vụ nhanh gắn với ngày đang chọn.

### 7.4 Các tương tác của người dùng
- Chuyển tuần trước/sau (`<` / `>`), bấm `Hôm nay` để quay về tuần hiện tại và tự động cuộn tới giờ hiện tại.
- Bấm pill `Thg 12 2026` để mở bộ chọn tháng nhanh.
- Bấm vào một khối sự kiện/tác vụ để xem chi tiết, đánh dấu hoàn thành hoặc chỉnh sửa.
- Bấm vào vùng giờ trống hoặc FAB `+` để lên lịch tác vụ mới.

### 7.5 Các trường nhập liệu
- Tuần đang xem (tự động căn theo cài đặt `Bắt đầu tuần`: T2–CN hoặc CN–T7).
- Bộ lọc hiển thị trong `•••` (ẩn/hiện tác vụ đã hoàn thành, ẩn/hiện lời nhắc thói quen, ẩn/hiện lịch ngoài đã đồng bộ) `[ASSUMPTION]`.

### 7.6 Kết quả đầu ra mong đợi
- Phản ánh thời gian thực mọi thay đổi từ Mô-đun Tác vụ và Lời nhắc Thói quen lên đúng cột ngày & vị trí khung giờ.
- Tự động cuộn vùng lưới đến khoảng giờ hiện tại (hoặc 08:00) khi mới mở trang.

### 7.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-CAL-01:** Tác vụ có `dueDate` nhưng không có `dueTime` nằm ở hàng `All-Day`; tác vụ có `dueTime` nhưng không có `endTime` hiển thị với độ dài khối mặc định (`30` hoặc `60 phút`) để dễ bấm.
- **BR-CAL-02:** Lời nhắc thói quen có giờ cố định hiển thị như khối màu của thói quen kèm icon chuông nhỏ.
- **BR-CAL-03:** Khi có >= 2 khối trùng giờ trong cùng một cột ngày, hệ thống chia cột ngang song song (side-by-side layout) thay vì đè khuất nhau hoàn toàn.

### 7.8 Các trường hợp ngoại lệ (Edge Cases)
- Sự kiện kéo dài qua nửa đêm (`23:00 – 01:00` hôm sau): Cắt làm 2 phần hiển thị nối tiếp giữa 2 cột ngày liền kề.
- Quá nhiều tác vụ `All-Day` trong cùng 1 ngày (>3 mục): Hiển thị 2–3 pill + nhãn `+N khác` có thể bấm để bung rộng hàng All-Day.
- Màn hình nhỏ `390px`: Pill bị cắt ngắn (`Revi...`), nên hiển thị đầy đủ khi chạm vào và (cải tiến đề xuất) cho phép chuyển chế độ 1 ngày / 3 ngày trên mobile.

---

## Mô-đun 8: Nhật Ký — Journal (`#/log`, `#/log/new`)

- **Độ ưu tiên:** `P1` (Unified timeline, Rich Text editor, Labels, Bookmarks, Search & Filters) | `P2` (Image attachments, Voice/Audio recording)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 8.1 Mục đích
Tạo không gian phản tư và lưu giữ bối cảnh đằng sau các con số thói quen bằng cách hợp nhất **ghi chú tự do** và **ghi chú gắn với lượt thực hiện thói quen/tác vụ** trên cùng một dòng thời gian có thể định dạng phong phú và tìm kiếm nhanh.

### 8.2 Các câu chuyện người dùng (User Stories)
- **US-JRN-01 (P1):** Là người dùng, tôi muốn viết ghi chú Nhật ký có định dạng (in đậm, nghiêng, gạch chân, tô màu chữ, danh sách dấu chấm, checklist) và gắn nhãn để dễ tra cứu lại suy nghĩ sau này.
  - **Given** đang ở `#/log`, **When** bấm `+`, nhập nội dung bằng thanh công cụ định dạng nổi, gắn nhãn `Suy ngẫm` và thoát/lưu, **Then** ghi chú xuất hiện trên cùng dòng thời gian kèm timestamp chính xác.
- **US-JRN-02 (P1):** Là người dùng, tôi muốn thấy các ghi chú tôi viết từ trang Chi tiết thói quen xuất hiện ngay trong Nhật ký kèm thẻ màu thói quen & số lượng đã thực hiện.
  - **Given** người dùng thêm ghi chú từ thói quen `Study` (`2 hr 30 min`), **When** mở `#/log`, **Then** thẻ nhật ký hiển thị nội dung ghi chú ở trên và thanh chân thẻ `[Sep 22, 5:45 PM] [Study] [2 hr 30 min]` ở dưới.
- **US-JRN-03 (P1):** Là người dùng, tôi muốn lọc Nhật ký theo Đánh dấu trang (Bookmarks), Nhãn (Labels), Loại mục (`Tất cả mục` / Chỉ ghi chú / Chỉ hoạt động) hoặc tìm kiếm từ khóa.
  - **Given** có nhiều bản ghi nhật ký, **When** bật nút Bookmark góc trái hoặc gõ từ khóa vào ô tìm kiếm, **Then** dòng thời gian chỉ hiển thị các mục khớp điều kiện.

### 8.3 Các thành phần giao diện chính
- **Màn hình Dòng thời gian (`#/log`):**
  - Top bar: Nút lọc Đánh dấu trang (Bookmark) bên trái, tiêu đề `Nhật ký`, nút `•••` bên phải.
  - Hàng bộ lọc: Nút tìm kiếm `🔍`, dropdown `Tất cả nhãn ▾`, dropdown `Tất cả mục ▾`.
  - Danh sách Thẻ Nhật ký (mỗi thẻ có vùng nội dung Rich Text phía trên, chân thẻ có ngày giờ + pill màu Thói quen + chip định lượng + menu `•••`).
  - Trạng thái rỗng: *"Không có ghi chú hoặc hoạt động — Chạm nút + để thêm"*.
  - FAB `+` góc dưới phải.
- **Trình soạn ghi chú (`#/log/new`):**
  - Top bar: Nút `<`, tiêu đề `Ghi chú mới` + ngày giờ tự động (`23 Thg 12, 04:19`), nút Gắn nhãn `🏷` và `•••` (Đánh dấu trang, Liên kết thói quen, Xóa).
  - Vùng soạn thảo Rich Text toàn khung.
  - **Floating Formatting Toolbar** (căn giữa phía dưới): `A` (Kiểu chữ / Màu chữ / Highlight / Đậm-Nghiêng-Gạch chân-Gạch ngang), `≡` (Danh sách dấu chấm / Đánh số / Checklist / Căn lề), `🔗` (Chèn liên kết), `🖼` (Chèn ảnh - P2), `🎙` (Ghi âm - P2), `↶` (Hoàn tác), `↷` (Làm lại), `⌨` (Ẩn/hiện bàn phím).

### 8.4 Các tương tác của người dùng
- Bấm `+` tạo ghi chú mới -> soạn thảo -> tự động lưu (auto-save) hoặc lưu khi bấm `<`.
- Tích trực tiếp vào các ô checklist trong thẻ Nhật ký (cả ở trình soạn lẫn xem lại).
- Đánh dấu Bookmark, gắn/gỡ nhiều Nhãn, tìm kiếm toàn văn, lọc theo loại mục, sửa hoặc xóa thẻ từ menu `•••`.

### 8.5 Các trường nhập liệu
- `content`: Rich Text document (JSON/HTML/Markdown-safe AST, không lưu raw unsanitized HTML).
- `createdAt` / `entryDate`: Datetime (mặc định thời điểm tạo, có thể chỉnh sửa).
- `labelIds`: Danh sách Nhãn tùy chỉnh (tạo nhãn mới trực tiếp từ modal chọn nhãn).
- `linkedHabitId` / `linkedLogId` (tùy chọn): Liên kết tới thói quen/lượt ghi.
- `isBookmarked`: Boolean (`false`).
- `attachments` (P2): Danh sách ảnh / tệp ghi âm.

### 8.6 Kết quả đầu ra mong đợi
- Ghi chú hiển thị đúng định dạng trên cả Light Mode và Dark Mode (đặc biệt màu chữ và highlight phải đủ tương phản).
- Nếu người dùng có thói quen loại `Nhật ký (Journal)` bật tự động đồng bộ (P2), việc lưu ghi chú mới sẽ tự động cập nhật tiến độ cho thói quen đó.

### 8.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-JRN-01:** Nếu người dùng mở `#/log/new` nhưng không nhập bất kỳ nội dung hay đính kèm nào rồi bấm quay lại `<`, không tạo thẻ rỗng rác trên dòng thời gian.
- **BR-JRN-02:** Phải khử mã độc XSS (sanitize) toàn bộ nội dung Rich Text và URL liên kết trước khi render.
- **BR-JRN-03:** Xóa một Thói quen cần giữ lại ghi chú nhật ký đã viết (chuyển pill liên kết thành nhãn lưu trữ hoặc gỡ liên kết) thay vì xóa mất bài viết của người dùng `[ASSUMPTION]`.

### 8.8 Các trường hợp ngoại lệ (Edge Cases)
- Dán văn bản copy từ trang web ngoài vào trình soạn: Làm sạch style rác không hợp lệ, chỉ giữ các định dạng được hỗ trợ.
- Trình duyệt mất mạng hoặc đóng tab đột ngột khi đang viết dài: Cơ chế draft auto-save vào localStorage/IndexedDB giúp khôi phục lại bài đang viết.
- Ghi âm / tải ảnh trên trình duyệt chưa cấp quyền micro hoặc tệp vượt dung lượng (P2): Hiển thị thông báo lỗi rõ ràng, không làm mất nội dung chữ đang soạn.

---

## Mô-đun 9: Bộ Đếm Thời Gian — Timer (`#/track/timer`)

- **Độ ưu tiên:** `P1` (Stopwatch + Lap, Countdown + Ring + Session log, Focus Habit link) | `P2` (Web audio chime & background notification, Custom per-habit timer defaults)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 9.1 Mục đích
Hỗ trợ người dùng tập trung thực thi các thói quen tính theo thời gian (thiền, đọc sách, học tập, tập thể dục) bằng đồng hồ Bấm giờ hoặc Đếm ngược, và tự động quy đổi thời gian tập trung thành tiến độ của thói quen.

### 9.2 Các câu chuyện người dùng (User Stories)
- **US-TMR-01 (P1):** Là người dùng, tôi muốn chọn một thói quen (ví dụ `Đọc sách`) trong mục `Tập trung` và chạy đồng hồ Đếm ngược `30 phút` để sau khi xong hệ thống tự ghi nhận tiến độ vào thói quen đó.
  - **Given** người dùng mở `#/track/timer`, chọn tab `Đếm ngược`, chọn Focus = `Đọc sách`, đặt `00:30:00` và bấm `Bắt đầu`, **When** đồng hồ chạy hết hoặc người dùng bấm `Dừng` -> xác nhận lưu, **Then** tạo bản ghi `HabitLog` tương ứng với thời lượng đã tập trung (theo đơn vị của thói quen).
- **US-TMR-02 (P1):** Là người dùng, tôi muốn dùng `Bấm giờ (Stopwatch)` có nút `Vòng (Lap)` để đo các hiệp tập hoặc khoảng thời gian chia nhỏ.
  - **Given** đang ở tab `Bấm giờ` và đồng hồ đang chạy, **When** bấm `Vòng`, **Then** ghi nhận mốc thời gian vòng mới vào danh sách vòng bên dưới mà không làm dừng đồng hồ chính.

### 9.3 Các thành phần giao diện chính
- **Header động:** Nút `<`, tiêu đề `Bộ hẹn giờ`, 2 sub-tab gạch chân `Bấm giờ` và `Đếm ngược` (nhuộm màu của thói quen khi đã chọn `Tập trung`).
- **Bộ chọn `Tập trung ?`:** Dropdown `Chọn Thói quen ▾` (hỗ trợ chạy tự do không gắn thói quen hoặc gắn với 1 thói quen bất kỳ).
- **Chế độ Bấm giờ (`Stopwatch`):** Hộp số tối `00:00.00` (chính xác tới `1/100` giây), 2 nút `Vòng` (xám) và `Bắt đầu / Tạm dừng` (đen), danh sách các vòng (`Lap 1`, `Lap 2`...).
- **Chế độ Đếm ngược (`Countdown`):**
  - Trạng thái chờ: Khung chọn `giờ : phút : giây` (mặc định `00 : 15 : 00`), nút `Dừng` (vô hiệu hóa) và `Bắt đầu`.
  - Trạng thái đang chạy: Công tắc `Thông báo hoàn tất ?`, **Vòng tròn tiến độ lớn** màu thói quen hiển thị thời gian còn lại (`23:45`) và tổng đặt (`30m`), nút `Dừng` & `Tạm dừng / Tiếp tục`, và **Nhật ký phiên** bên dưới (`Start ▶`, `Pause ⏸`, `Resume ▶` kèm timestamp).

### 9.4 Các tương tác của người dùng
- Chuyển tab `Bấm giờ` <-> `Đếm ngược`.
- Chọn thói quen ở dropdown `Tập trung` (hoặc đi thẳng từ nút `⏱ Bộ hẹn giờ` trong Chi tiết thói quen sẽ tự động gán sẵn thói quen đó).
- Bấm `Bắt đầu` -> `Tạm dừng` -> `Tiếp tục` -> `Vòng` (Stopwatch) hoặc `Dừng` (kết thúc & lưu tiến độ).
- Bật/tắt `Thông báo hoàn tất` (xin quyền Notification trình duyệt nếu cần).

### 9.5 Các trường nhập liệu
- `mode`: `stopwatch | countdown`.
- `focusHabitId`: `Habit.id | null`.
- `durationHours` (`0..23`), `durationMinutes` (`0..59`), `durationSeconds` (`0..59`) cho Countdown.
- `notifyOnComplete`: Boolean.

### 9.6 Kết quả đầu ra mong đợi
- Thời gian đếm chính xác không bị trôi (drift) kể cả khi người dùng chuyển sang tab trình duyệt khác.
- Khi kết thúc phiên có gắn thói quen: lưu `TimerSession`, tự động cộng thời lượng vào `HabitLog` của thói quen (nếu đơn vị là phút/giờ/giây, quy đổi chính xác; nếu đơn vị là `lần`, hỏi cộng `+1 lần` hoặc chỉ lưu log thời gian) và ghi nhật ký phiên.

### 9.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-TMR-01 (Chống trôi thời gian trên Web):** Tính thời gian dựa trên hiệu số đồng hồ hệ thống (`Date.now() - startedAt - pausedDuration`), **tuyệt đối không** cộng dồn bằng `setInterval` vì trình duyệt sẽ bóp tần suất (throttle) tab chạy nền.
- **BR-TMR-02:** Không cho phép bắt đầu Countdown nếu tổng thời lượng = `00:00:00`.
- **BR-TMR-03:** Duy trì trạng thái phiên Timer đang chạy khi người dùng chuyển sang xem Dashboard/Lịch/Nhật ký (lưu `activeTimerSession` trong state toàn cục + localStorage) và hiển thị chỉ báo nhỏ ở nút `⏱` trên Top Bar.

### 9.8 Các trường hợp ngoại lệ (Edge Cases)
- Người dùng đóng trình duyệt rồi mở lại khi Countdown đã quá giờ kết thúc: Khi mở lại, xác định đã hoàn thành đúng mốc kết thúc và hỏi người dùng xác nhận lưu kết quả phiên.
- Người dùng đổi thói quen trong `Tập trung` giữa chừng khi đồng hồ đang chạy: Khóa dropdown khi đang chạy hoặc hỏi xác nhận chuyển/dừng phiên hiện tại.
- Thời lượng phiên quá ngắn (< 1 giây hoặc < 1 phút khi đơn vị thói quen là phút): Hiển thị xác nhận làm tròn hoặc hủy ghi nhận thay vì tạo log `0 phút`.

---

## Mô-đun 10: Theo Dõi Việc Từ Bỏ Thói Quen — Quit Tracker (`type=since`)

- **Độ ưu tiên:** `P1` (Full Quit Tracker + 14 Milestones + Reset/Pause)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]`

### 10.1 Mục đích
Giúp người dùng cai bỏ các thói quen xấu (hút thuốc, rượu bia, cà phê, mạng xã hội, đồ ăn vặt, cắn móng tay...) bằng bộ đếm thời gian trôi qua theo thời gian thực (từng giây) và hệ thống cột mốc động lực dài hạn.

### 10.2 Các câu chuyện người dùng (User Stories)
- **US-QUIT-01 (P1):** Là người dùng muốn bỏ cà phê, tôi muốn tạo thói quen Từ bỏ bắt đầu từ thời điểm cuối cùng tôi uống và xem đồng hồ đếm thời gian kiêng chạy trực tiếp từng giây.
  - **Given** tạo thói quen `Bỏ cà phê` loại `Từ bỏ` với `Ngày bắt đầu từ bỏ = 23/12/26 04:25`, **When** quay về Dashboard nhóm `Thói quen khác`, **Then** thẻ hiển thị badge `⊘`, đồng hồ chạy trực tiếp (`2ph, 5s` -> `2ph, 6s`...) và thanh nền tiến tới cột mốc `1 ngày`.
- **US-QUIT-02 (P1):** Là người dùng, tôi muốn bấm `Đặt lại (Reset)` khi lỡ tái phạm để bắt đầu lại chuỗi mới trong khi vẫn giữ lại lịch sử các chuỗi kiêng trước đó để rút kinh nghiệm.
  - **Given** đang ở thẻ Quit hoặc trang Chi tiết Quit, **When** bấm `↻ Đặt lại` và xác nhận (tùy chọn kèm ghi chú nguyên nhân tái phạm), **Then** chuỗi cũ được chốt vào lịch sử/kỷ lục (`Chuỗi dài nhất`) và đồng hồ đặt lại về `0 giây` tính từ thời điểm mới.

### 10.3 Các thành phần giao diện chính
- **Biểu mẫu Tạo Quit (`#/track/add` khi `Loại theo dõi = Từ bỏ`):**
  - Tên, Màu, Loại theo dõi (`⊘ Từ bỏ`).
  - Bộ chọn `Ngày bắt đầu từ bỏ ?` (Date + Time, mặc định thời điểm hiện tại).
  - Công tắc `Thông báo cột mốc` kèm chuỗi **14 cột mốc chuẩn** hiển thị dạng chip nối mũi tên:
    `1 ngày → 2 ngày → 3 ngày → 1 tuần → 2 tuần → 3 tuần → 1 tháng → 2 tháng → 3 tháng → 6 tháng → 1 năm → 2 năm → 3 năm → 4 năm`.
- **Thẻ Quit trên Dashboard (`Thói quen khác`):** Pill tên màu thói quen, ô vuông icon `⊘`, thanh nền tiến độ tới cột mốc kế tiếp, bộ đếm sống (`35d, 2h 15m, 33s`), nút `↻` Đặt lại.
- **Trang Chi tiết Quit (`#/track/details/:id`):**
  - Header màu thói quen + 3 tab `Theo dõi | Thống kê | Lịch sử hoạt động`.
  - Lịch tháng đánh dấu các ngày duy trì / ngày tái phạm.
  - Khung đồng hồ vuông nền tối có **chấm tiến độ chuyển động dọc theo viền bo góc**, hiển thị thời gian trôi qua chính xác (`2 phút, 47 giây`).
  - Thanh tiến độ cột mốc ngay bên dưới (`Cột mốc: 1 ngày — 0%`).
  - 3 nút hành động bên phải: `↻ Đặt lại`, `⏸ Tạm dừng`, `📝 Ghi chú`.
  - Thẻ lớn `Kể từ...` hiển thị rõ ngày giờ bắt đầu (`23 Thg 12 2026 04:25`).

### 10.4 Các tương tác của người dùng
- Chọn ngày giờ bắt đầu từ bỏ (có thể đặt về quá khứ nếu đã bỏ từ nhiều ngày trước).
- Bật/tắt `Thông báo cột mốc`.
- Bấm `Đặt lại` (có hộp thoại xác nhận + chọn thời điểm tái phạm + ghi chú tùy chọn).
- Bấm `Tạm dừng` / `Tiếp tục` để tạm ngưng bộ đếm (ví dụ giai đoạn miễn trừ có chủ đích).
- Bấm `Ghi chú` để ghi lại cảm giác thèm/vượt qua cơn thèm vào Nhật ký.

### 10.5 Các trường nhập liệu
- `quitStartAt`: Datetime (không vượt quá thời điểm hiện tại).
- `milestoneNotificationsEnabled`: Boolean (`true` mặc định).
- Khi Reset: `relapseAt` (Datetime, mặc định `now`), `note` (String, tùy chọn).

### 10.6 Kết quả đầu ra mong đợi
- Hiển thị bộ đếm sống mượt mà theo giây bằng `tabular-nums`, tự động tính đúng cột mốc tiếp theo (`nextMilestone`) và phần trăm tiến độ (`elapsed / nextMilestone`).
- Lưu lịch sử mỗi lần tái phạm/kết thúc chuỗi để tab `Thống kê` và `Lịch sử hoạt động` thống kê được chuỗi kiêng dài nhất và số lần đặt lại.

### 10.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-QUIT-01:** Thời gian trôi qua luôn tính từ `now - quitStartAt - totalPausedMs` (cập nhật mỗi giây trên UI, không lưu tick vào DB).
- **BR-QUIT-02:** Khi vượt qua 1 cột mốc (ví dụ qua `1 ngày`), thanh tiến độ tự chuyển sang cột mốc tiếp theo (`2 ngày`, tính tỷ lệ tiến độ hợp lý trong phân đoạn mới hoặc từ 0 đến mốc mới) và kích hoạt thông báo chúc mừng nếu người dùng bật `Thông báo cột mốc`.
- **BR-QUIT-03:** Thao tác `Đặt lại (Reset)` **bắt buộc có bước xác nhận** để tránh người dùng chạm nhầm làm mất chuỗi nhiều tháng!

### 10.8 Các trường hợp ngoại lệ (Edge Cases)
- Người dùng đặt `quitStartAt` ở thời điểm tương lai: Không hợp lệ -> chặn và thông báo *"Ngày bắt đầu không thể ở tương lai"*.
- Đổi múi giờ máy tính / giờ mùa hè (DST): Lưu `quitStartAt` theo UTC ISO timestamp để tổng thời lượng kiêng không bị nhảy lệch.
- Đã vượt qua cột mốc lớn nhất (`4 năm`): Hiển thị trạng thái duy trì vượt mốc 4 năm (hoặc tự mở rộng theo từng năm `5 năm, 6 năm...`).

---

## Mô-đun 11: Cài Đặt — Settings (`#/account`)

- **Độ ưu tiên:** `P0` (Giao diện Sáng/Tối/Hệ thống, Bắt đầu tuần, Xóa dữ liệu cục bộ) | `P1` (Tài khoản & Đồng bộ, Tìm kiếm toàn cục, Chế độ Timer mặc định, Xuất/Nhập dữ liệu) | `P2` (Kiểu phông chữ, Cỡ chữ, Đồng bộ lịch ngoài, Ngôn ngữ, Premium Banner)
- **Nguồn chứng cứ:** `[LIVE]` `[OFFICIAL-MOCKUP]` `[ASSUMPTION]`

### 11.1 Mục đích
Tập trung quản lý tài khoản & đồng bộ dữ liệu, tìm kiếm toàn hệ thống, hỗ trợ/hướng dẫn và toàn bộ tùy chỉnh trải nghiệm ứng dụng (giao diện, lịch, kiểu chữ, bộ hẹn giờ, dữ liệu).

### 11.2 Các câu chuyện người dùng (User Stories)
- **US-SET-01 (P0):** Là người dùng, tôi muốn chọn chế độ `Sáng`, `Tối` hoặc `Hệ thống` và chọn ngày `Bắt đầu tuần` (`Thứ Hai` / `Chủ Nhật`) để ứng dụng khớp với thói quen sử dụng của tôi.
  - **Given** đang ở `#/account`, **When** đổi `Giao diện` thành `Tối` và `Bắt đầu tuần` thành `Chủ Nhật`, **Then** toàn bộ ứng dụng chuyển sang bảng màu Dark Mode tức thì và Lịch/Thống kê tuần bắt đầu từ Chủ Nhật.
- **US-SET-02 (P1):** Là người dùng đang ở chế độ Khách, tôi muốn bấm `Tạo tài khoản` trong Cài đặt để nâng cấp lên tài khoản đám mây mà không mất dữ liệu đã tạo cục bộ.
  - **Given** người dùng đang có 3 thói quen và 5 tác vụ ở Guest Mode, **When** hoàn tất đăng nhập tài khoản mới từ `#/account`, **Then** toàn bộ dữ liệu cục bộ được hợp nhất (migrate) an toàn lên tài khoản đó.
- **US-SET-03 (P1):** Là người dùng, tôi muốn tìm kiếm một từ khóa bất kỳ trên toàn bộ Công việc, Thói quen và Ghi chú Nhật ký từ một ô tìm kiếm duy nhất.
  - **Given** đang ở `#/account`, **When** gõ từ khóa vào ô `Tìm công việc, thói quen, ghi chú trong tài khoản...`, **Then** trả về kết quả phân nhóm theo 3 loại thực thể và bấm vào kết quả sẽ điều hướng thẳng đến mục đó.

### 11.3 Các thành phần giao diện chính
- **Header:** Tiêu đề `Cài đặt`, nút `•••` bên phải (Quản lý dữ liệu, Xuất/Nhập, Đăng xuất, Xóa tài khoản).
- **Khối Tài khoản:** Avatar tròn + Thẻ `Tạo tài khoản — Sao lưu dữ liệu & đồng bộ trên các thiết bị` (khi là Guest) hoặc Thông tin email/tên & trạng thái đồng bộ (khi đã đăng nhập).
- **Thanh Tìm kiếm Toàn cục:** `🔍 Tìm công việc, thói quen, ghi chú trong tài khoản...`.
- **Hàng Hỗ trợ & Học nhanh:** Nút đen `Yêu cầu hỗ trợ` + Nút xám `Hướng dẫn` (mở thư viện Tutorial).
- **Nhóm thu gọn `Cài đặt ứng dụng`:**
  - `Giao diện ?` (`Hệ thống` / `Sáng` / `Tối`)
  - `Đồng bộ lịch ?` (`Tùy chỉnh >` — P2)
  - `Kiểu phông chữ` (`Hệ thống` / `Rubik` / `Inter` / `Serif` / `Mono` — P2)
  - `Cỡ chữ` (`Nhỏ` / `Mặc định` / `Lớn` — P2)
  - `Bắt đầu tuần ?` (`Thứ Hai` / `Chủ Nhật`)
  - `Chế độ hẹn giờ mặc định` (`Bấm giờ` / `Đếm ngược` — P1)
  - Các hàng tùy chỉnh bổ sung (Ngôn ngữ, Thông báo, Tự động/Nhật ký).
- **Banner đáy (tùy chọn theo mô hình kinh doanh):** `★ HelloHabit Premium — Xem ưu đãi đăng ký`.

### 11.4 Các tương tác của người dùng
- Chỉnh sửa từng tùy chọn -> áp dụng tức thì (instant apply, không cần nút Save).
- Gõ tìm kiếm toàn cục -> nhảy thẳng tới kết quả.
- Mở menu `•••` -> Xuất bản sao lưu JSON/CSV, Nhập dữ liệu, Xóa toàn bộ dữ liệu cục bộ (có bước gõ xác nhận), hoặc Đăng xuất.

### 11.5 Các trường nhập liệu
- `theme`: `system | light | dark`.
- `weekStartsOn`: `monday | sunday`.
- `fontFamily`: `system | rubik | inter | serif | mono`.
- `fontScale`: `sm | md | lg`.
- `defaultTimerMode`: `stopwatch | countdown`.
- `locale`: `vi | en` (tự động nhận diện theo trình duyệt, cho phép ghi đè).
- `globalSearchQuery`: String.

### 11.6 Kết quả đầu ra mong đợi
- Mọi cài đặt được lưu bền vững (localStorage/IndexedDB + đồng bộ profile người dùng nếu đã đăng nhập) và có hiệu lực ngay trên toàn ứng dụng mà không bị chớp trắng (FOUC) khi tải lại trang.

### 11.7 Các quy tắc nghiệp vụ (Business Rules)
- **BR-SET-01:** Áp dụng `theme` ngay trước khi render khung đầu tiên (tránh nháy màn hình sáng khi người dùng chọn Dark Mode).
- **BR-SET-02:** Hành động hủy diệt (`Xóa toàn bộ dữ liệu` / `Xóa tài khoản`) phải yêu cầu xác nhận 2 bước rõ ràng.
- **BR-SET-03:** Xuất dữ liệu phải bao gồm đầy đủ Thói quen, Lịch sử ghi nhận, Tác vụ, Danh sách, Nhật ký và Cài đặt theo định dạng có thể khôi phục lại.

### 11.8 Các trường hợp ngoại lệ (Edge Cases)
- Hợp nhất dữ liệu Guest -> Tài khoản đã tồn tại có sẵn dữ liệu trên Cloud: Cần chiến lược xử lý xung đột rõ ràng (hợp nhất theo `id`/`updatedAt` hoặc hỏi người dùng chọn Giữ cục bộ / Giữ đám mây / Gộp cả hai) — xem `ASM-001`.
- Nhập tệp sao lưu JSON bị lỗi cú pháp hoặc sai phiên bản schema: Chặn nhập, giữ nguyên dữ liệu hiện tại và báo lỗi cụ thể.

---

## 12. Mô Hình Thực Thể Dữ Liệu Khái Niệm (Key Entities cho GitHub Spec Kit)

Để hỗ trợ trực tiếp bước `speckit-specify` và `speckit-plan`, dưới đây là 12 thực thể cốt lõi liên kết toàn bộ 11 mô-đun:

| Thực thể (Entity) | Vai trò | Thuộc tính cốt lõi | Quan hệ chính |
|---|---|---|---|
| **UserAccount** | Người dùng (Guest hoặc Authenticated) | `id`, `mode (guest|auth)`, `provider`, `email`, `displayName`, `planTier`, `createdAt` | 1-1 `UserSettings`, 1-N mọi dữ liệu người dùng |
| **UserSettings** | Tùy chỉnh giao diện & hành vi | `theme`, `weekStartsOn`, `fontFamily`, `fontScale`, `defaultTimerMode`, `locale`, `dashboardDisplayMode` | Thuộc 1 `UserAccount` |
| **CustomList** | Danh sách/Nhóm phân loại chung cho Task & Habit | `id`, `name`, `icon`, `color`, `orderIndex`, `isDefault` | 1-N `Habit`, 1-N `Task` |
| **Habit** | Định nghĩa một thói quen | `id`, `name`, `description`, `color`, `trackingType`, `goalDirection`, `targetAmount`, `unit`, `goalPeriod`, `scheduleType`, `scheduleConfig`, `incrementStep`, `priority`, `listId`, `quitStartAt`, `milestoneNotifications`, `timerPreset`, `archivedAt` | 1-N `HabitLog`, 1-N `HabitReminder`, 1-N `QuitResetRecord`, 1-N `TimerSession`, 1-N `JournalEntry` |
| **HabitLog** | Một lượt ghi nhận tiến độ / bỏ qua | `id`, `habitId`, `date (YYYY-MM-DD)`, `amount`, `status (logged|skipped)`, `source (quick|manual|timer|journal)`, `loggedAt`, `noteId` | N-1 `Habit`, 0-1 `JournalEntry` |
| **HabitReminder** | Lời nhắc định kỳ của thói quen | `id`, `habitId`, `time (HH:mm)`, `weekdays[]`, `enabled` | N-1 `Habit` (hiển thị trên `Calendar`) |
| **QuitResetRecord** | Lịch sử tái phạm / tạm dừng của Quit Habit | `id`, `habitId`, `type (reset|pause|resume)`, `occurredAt`, `previousStreakDurationMs`, `note` | N-1 `Habit` |
| **Task** | Công việc cần làm (1 lần hoặc lặp lại) | `id`, `title`, `description`, `color`, `listId`, `priority`, `dueDate`, `dueTime`, `endTime`, `reminderAt`, `repeatRule`, `status (pending|completed|wont_do)`, `completedAt`, `parentSeriesId` | N-1 `CustomList` (hiển thị trên `Dashboard` & `Calendar`) |
| **JournalEntry** | Ghi chú Nhật ký độc lập hoặc gắn hoạt động | `id`, `contentRich`, `plainTextIndex`, `entryAt`, `isBookmarked`, `linkedHabitId`, `linkedLogId`, `linkedAmountSnapshot`, `attachments[]` | N-M `JournalLabel`, 0-1 `Habit` |
| **JournalLabel** | Nhãn phân loại Nhật ký | `id`, `name`, `color` | M-N `JournalEntry` |
| **TimerSession** | Phiên chạy Bấm giờ / Đếm ngược | `id`, `mode`, `focusHabitId`, `targetDurationMs`, `elapsedMs`, `events[] (start|pause|resume|lap|stop)`, `startedAt`, `endedAt`, `loggedToHabit` | 0-1 `Habit` |
| **StreakSnapshot** *(Derived/Cached)* | Chuỗi hiện tại, chuỗi dài nhất & kỷ lục | `habitId`, `currentStreak`, `longestStreak`, `streaksHistory[]`, `dailyRecord`, `weeklyRecord`, `monthlyRecord`, `yearlyRecord` | Tính toán quyết định từ `Habit` + `HabitLog` / `QuitResetRecord` |
