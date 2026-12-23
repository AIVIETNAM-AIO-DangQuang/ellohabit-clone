# Feature Specification: HelloHabit Clone — Ứng Dụng Web Theo Dõi Thói Quen & Năng Suất

**Feature Branch**: `001-hellohabit-clone`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "Xây dựng thông số kỹ thuật sản phẩm hoàn chỉnh cho HelloHabit Clone dựa trên bộ tài liệu nghiên cứu trong `research/` và Điều lệ dự án (`.specify/memory/constitution.md`), bao phủ 12 nhóm chức năng FR-01 đến FR-12, yêu cầu phi chức năng, phân loại ưu tiên P0/P1/P2 và đầy đủ 9 hạng mục đặc tả cho từng tính năng."

---

## Tầm Nhìn Sản Phẩm, Đối Tượng Người Dùng & Phân Loại Ưu Tiên

### Tầm nhìn sản phẩm
Xây dựng **HelloHabit Clone** — một ứng dụng web hiện đại về năng suất và phát triển bản thân, hợp nhất 6 năng lực cốt lõi trong cùng một trải nghiệm tối giản, tốc độ cao và nhất quán (ưu tiên thiết bị di động, thích ứng mượt mà trên máy tính, hỗ trợ Chế độ Sáng/Tối):

1. **Theo dõi thói quen (Habit tracking)** — xây dựng thói quen tích cực, kiểm soát thói quen cần giảm bớt và cai bỏ thói quen xấu.
2. **Quản lý công việc (Task management)** — danh sách việc cần làm hằng ngày, lặp lại và theo danh sách tùy chỉnh.
3. **Quản lý mục tiêu (Goal management)** — đặt mục tiêu linh hoạt theo ngày, tuần, tháng và năm.
4. **Phân tích tiến độ (Progress analytics)** — chuỗi liên tiếp, tỷ lệ hoàn thành, lịch sử, biểu đồ và báo cáo bản đồ nhiệt.
5. **Lịch và lập kế hoạch (Calendar and scheduling)** — sắp xếp thói quen và tác vụ theo ngày, tuần, tháng.
6. **Nhật ký cá nhân (Personal journaling)** — ghi chép phản tư độc lập và liên kết trực tiếp với các thói quen.

### Đối tượng người dùng mục tiêu
- **Học sinh, sinh viên:** Quản lý lịch học, thói quen đọc/ôn bài, đếm giờ tập trung và danh sách bài tập.
- **Lập trình viên:** Theo dõi thói quen rèn luyện kỹ năng, quản lý tác vụ hằng ngày, chặn khung giờ làm việc và ghi nhật ký công việc.
- **Người đi làm chuyên nghiệp:** Cân bằng mục tiêu công việc – sức khỏe (uống nước, vận động, ngủ sớm) và lên lịch tuần.
- **Người muốn xây dựng thói quen bền vững hoặc từ bỏ thói quen xấu:** Cần theo dõi chuỗi liên tiếp, cột mốc từ bỏ và phân tích tiến độ dài hạn.
- **Người muốn cải thiện năng suất cá nhân:** Muốn gom Thói quen, Tác vụ, Lịch, Bộ đếm giờ và Nhật ký vào một nơi duy nhất.

### Phân loại ưu tiên tổng thể (P0 / P1 / P2)

| Mức ưu tiên | Phạm vi tính năng | Mô-đun thuộc mức ưu tiên |
|---|---|---|
| **P0 — MVP (Sản phẩm khả thi tối thiểu)** | Luồng giá trị lõi: đăng ký/đăng nhập bảo vệ dữ liệu, bảng điều khiển ngày, quản lý & theo dõi thói quen cơ bản (ngày/tuần), mục tiêu cơ bản, chuỗi & tỷ lệ hoàn thành, quản lý tác vụ cơ bản, cài đặt cốt lõi (hồ sơ, giao diện Sáng/Tối, múi giờ) | `FR-01` (toàn phần), `FR-02` (toàn phần), `FR-03` (cốt lõi), `FR-04` (toàn phần), `FR-05` (ngày/tuần), `FR-06` (chuỗi, tỷ lệ, thống kê tuần/tháng cơ bản), `FR-07` (cơ bản: tạo/sửa/xóa/hoàn thành/ưu tiên/hạn), `FR-12` (hồ sơ, giao diện, múi giờ, tài khoản cơ bản) |
| **P1 — Tính năng phụ (Quan trọng)** | Hoàn thiện trải nghiệm năng suất toàn diện: mục tiêu tháng/năm, biểu đồ & báo cáo đầy đủ, tác vụ lặp lại & danh sách tùy chỉnh, Lịch ngày/tuần/tháng, Nhật ký liên kết thói quen & bookmark, Bộ đếm thời gian (bấm giờ + đếm ngược gắn thói quen), Theo dõi từ bỏ (Quit Tracker + cột mốc + tái phạm), lưu trữ thói quen, tùy chọn thông báo | `FR-03` (lưu trữ, lời nhắc), `FR-05` (tháng/năm), `FR-06` (lịch sử đầy đủ, biểu đồ tiến độ, báo cáo), `FR-07` (phân loại, lặp lại, danh sách tùy chỉnh), `FR-08` (toàn phần), `FR-09` (toàn phần), `FR-10` (toàn phần), `FR-11` (toàn phần), `FR-12` (tùy chọn thông báo) |
| **P2 — Tính năng nâng cao** | Cá nhân hóa sâu & mở rộng hệ sinh thái: xuất ảnh báo cáo, bộ lọc/chế độ hiển thị thói quen nâng cao (Thu gọn/Tuần/Tháng/Năm), các loại theo dõi mở rộng (Tâm trạng, Cân nặng, Nhật ký tự động), đính kèm đa phương tiện trong Nhật ký, nhập ngày tự nhiên (Smart Input), xuất/nhập bản sao lưu dữ liệu | Mở rộng trên nền `FR-02`, `FR-03`, `FR-06`, `FR-07`, `FR-09`, `FR-12` (chỉ triển khai sau khi P0 và P1 hoàn tất nghiệm thu) |

---

## Clarifications

### Session 2026-12-23

- Q: Người dùng chưa đăng nhập có được sử dụng Chế độ Khách (dùng ngay không cần tài khoản) hay bắt buộc đăng ký và đăng nhập trước khi vào Bảng điều khiển? → A: Bắt buộc đăng ký/đăng nhập ngay từ đầu cho toàn bộ ứng dụng; mọi tuyến đường nội bộ đều được bảo vệ và không hỗ trợ Chế độ Khách ở P0–P1.
- Q: Khi theo dõi thói quen, hệ thống xử lý lượt ghi thứ 2 cho thói quen nhị phân và mức hoàn thành một phần trong tỷ lệ hoàn thành ngày như thế nào? → A: Thói quen nhị phân chặn hoàn toàn lượt ghi thứ 2 trong ngày (chỉ cho bỏ đánh dấu/hoàn tác); thói quen số liệu hỗ trợ nhiều lượt ghi và vượt mục tiêu; tỷ lệ hoàn thành ngày chỉ tính các mục đạt >= 100% (tiến độ một phần hiển thị riêng trên thẻ).
- Q: Cách tính chuỗi liên tiếp cho thói quen tuần/tháng (và `N ngày/tuần`) nên tính theo đơn vị kỳ hay theo ngày, và khi khôi phục thói quen đã lưu trữ thì chuỗi hiện tại xử lý thế nào? → A: Tính chuỗi theo số kỳ liên tiếp đạt mục tiêu (`N tuần` cho thói quen tuần / `N ngày mỗi tuần`, `N tháng` cho thói quen tháng); khi lưu trữ thì không hiển thị và khi khôi phục thì đặt lại `Chuỗi hiện tại = 0` trong khi vẫn bảo toàn `Chuỗi dài nhất` và toàn bộ lịch sử cũ.
- Q: Đối với tác vụ lặp lại, hệ thống tính ngày của lần lặp kế tiếp theo lịch gốc cố định hay theo ngày hoàn thành thực tế, và có hiển thị trước các lần lặp tương lai trên Lịch không? → A: Tính theo lịch gốc cố định (tự nhảy tới mốc kế tiếp `> ngày hoàn thành` để tránh dồn bản quá hạn) và hiển thị các lần lặp tương lai dưới dạng dự phóng ảo trên Lịch (`FR-08`), chỉ lưu bản ghi thật khi hoàn thành hoặc chỉnh sửa riêng.
- Q: HelloHabit Clone có áp dụng giới hạn gói Miễn phí/Trả phí hay mở không giới hạn cho mọi tài khoản đã đăng nhập? → A: Mở không giới hạn số lượng thói quen, lời nhắc và ghi chú nhật ký trong toàn bộ `P0–P1` (không áp dụng paywall; chỉ kiểm soát giới hạn kỹ thuật chống lạm dụng).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Đăng Ký, Đăng Nhập & Quản Lý Phiên Tài Khoản (Priority: P0 — `FR-01`)

Người dùng mới tạo tài khoản bằng thông tin hợp lệ, đăng nhập vào ứng dụng để truy cập không gian làm việc riêng tư, cập nhật thông tin hồ sơ, khôi phục mật khẩu khi quên và đăng xuất an toàn khi rời thiết bị.

**Why this priority**: Mọi dữ liệu cá nhân (thói quen, tác vụ, nhật ký, lịch sử từ bỏ) cần được gắn với tài khoản sở hữu và bảo vệ khỏi truy cập trái phép.

**Independent Test**: Có thể kiểm thử độc lập toàn bộ vòng đời tài khoản (đăng ký -> đăng nhập -> truy cập trang được bảo vệ -> cập nhật hồ sơ -> đăng xuất -> bị chặn khi vào lại trang bảo vệ -> khôi phục mật khẩu).

**Acceptance Scenarios**:

1. **Given** người dùng chưa đăng nhập và đang ở trang đăng ký, **When** nhập tên hiển thị, email hợp lệ chưa tồn tại và mật khẩu đạt chuẩn rồi gửi biểu mẫu, **Then** tài khoản mới được tạo, phiên làm việc được khởi tạo và người dùng được chuyển đến Bảng điều khiển.
2. **Given** người dùng chưa đăng nhập, **When** truy cập trực tiếp đường dẫn của Bảng điều khiển, Thói quen, Lịch, Nhật ký hoặc Cài đặt, **Then** hệ thống chặn truy cập và chuyển hướng về trang đăng nhập (ghi nhớ đích đến để quay lại sau khi đăng nhập thành công).
3. **Given** người dùng quên mật khẩu, **When** gửi yêu cầu khôi phục với email hợp lệ, **Then** hệ thống phản hồi thông báo trung tính không làm lộ sự tồn tại của email và cấp liên kết/mã đặt lại có thời hạn; khi đặt mật khẩu mới hợp lệ, mật khẩu cũ không còn dùng được.
4. **Given** người dùng đã đăng nhập, **When** bấm đăng xuất, **Then** phiên hiện tại bị vô hiệu hóa ngay lập tức và mọi thao tác truy cập lại khu vực bảo vệ đều yêu cầu đăng nhập lại.

---

### User Story 2 — Quản Lý & Theo Dõi Thói Quen Hằng Ngày Trên Bảng Điều Khiển (Priority: P0 — `FR-02`, `FR-03`, `FR-04`, `FR-05`)

Người dùng mở Bảng điều khiển `Hôm nay`, tạo thói quen mới (từ danh mục gợi ý hoặc tùy chỉnh màu sắc, biểu tượng, danh mục, tần suất, mục tiêu ngày/tuần, ngày bắt đầu, lời nhắc), sau đó điểm danh hoàn thành hoặc ghi nhiều lượt tiến độ số liệu trực tiếp và thấy tỷ lệ hoàn thành trong ngày, chuỗi hiện tại và tiến độ tuần cập nhật ngay lập tức.

**Why this priority**: Đây là vòng lặp cốt lõi định nghĩa sản phẩm HelloHabit Clone; chỉ riêng luồng này đã mang lại giá trị sử dụng thực tế mỗi ngày cho người dùng.

**Independent Test**: Có thể kiểm thử độc lập bằng cách tạo 2 thói quen (1 thói quen đánh dấu hoàn thành 1 lần/ngày, 1 thói quen số liệu `10 cốc/ngày`), ghi nhận hoạt động trên Bảng điều khiển, sửa/xóa bản ghi hoạt động và xác minh tỷ lệ hoàn thành ngày, chuỗi và tiến độ tuần thay đổi chính xác.

**Acceptance Scenarios**:

1. **Given** người dùng đã đăng nhập ở Bảng điều khiển, **When** tạo thói quen `Uống nước` với mục tiêu `10 cốc/ngày`, màu xanh nhạt, biểu tượng nước, bắt đầu từ hôm nay, **Then** thói quen xuất hiện ngay trong khu vực thói quen hôm nay với tiến độ `0 / 10 cốc` và chuỗi `0`.
2. **Given** thói quen `Uống nước` đang có `0 / 10 cốc`, **When** người dùng ghi 2 hoạt động lần lượt là `4 cốc` và `6 cốc`, **Then** tiến độ đạt `10 / 10 cốc` (100%), trạng thái chuyển sang Hoàn thành, tỷ lệ hoàn thành trong ngày của Bảng điều khiển tăng tương ứng và chuỗi hiện tại tăng lên `1`.
3. **Given** một hoạt động đã được ghi nhầm là `6 cốc` thay vì `3 cốc`, **When** người dùng chỉnh sửa bản ghi đó thành `3 cốc` (hoặc xóa bản ghi), **Then** tổng ngày giảm xuống `7 / 10 cốc` (hoặc `4 / 10 cốc`), trạng thái Hoàn thành được gỡ bỏ và chuỗi được tính lại chính xác.
4. **Given** người dùng lưu trữ (archive) một thói quen không còn theo dõi, **When** quay lại Bảng điều khiển `Hôm nay`, **Then** thói quen đó không còn xuất hiện trong danh sách hằng ngày nhưng toàn bộ lịch sử thống kê trước đó vẫn được bảo toàn.

---

### User Story 3 — Theo Dõi Mục Tiêu, Chuỗi Hành Động & Phân Tích Tiến Độ (Priority: P0/P1 — `FR-05`, `FR-06`)

Người dùng xem tổng quan mục tiêu theo ngày, tuần, tháng, năm và mở khu vực phân tích để kiểm tra chuỗi hiện tại, chuỗi dài nhất, tỷ lệ hoàn thành, thống kê tuần/tháng, biểu đồ tiến độ và lịch sử chi tiết của từng thói quen.

**Why this priority**: Phản hồi định lượng và chuỗi liên tiếp là động lực chính giúp người dùng duy trì thói quen bền vững thay vì bỏ cuộc sau vài ngày.

**Independent Test**: Có thể kiểm thử độc lập bằng cách nạp dữ liệu ghi nhận trong 14 ngày (gồm ngày đạt, ngày thiếu, ngày bỏ qua và 1 ngày bỏ lỡ), sau đó xác minh chuỗi hiện tại, chuỗi dài nhất, tỷ lệ hoàn thành, dữ liệu biểu đồ tuần/tháng và lịch sử khớp chính xác phép tính chuẩn.

**Acceptance Scenarios**:

1. **Given** người dùng đã hoàn thành một thói quen hằng ngày 5 ngày liên tiếp trong quá khứ, nghỉ 1 ngày và hoàn thành 3 ngày gần nhất tính đến hôm nay, **When** mở trang Phân tích của thói quen, **Then** hệ thống hiển thị Chuỗi hiện tại = `3`, Chuỗi dài nhất = `5` và tỷ lệ hoàn thành phản ánh chính xác số ngày đạt trên tổng số ngày theo lịch kể từ ngày bắt đầu.
2. **Given** người dùng có thói quen mục tiêu `200 trang / tuần` (hoặc mục tiêu tháng/năm), **When** ghi `80 trang` thứ Hai và `120 trang` thứ Tư, **Then** tiến độ mục tiêu tuần hiển thị `200 / 200 trang` (`100%` — Đạt) và biểu đồ tuần phản ánh đúng phân bổ theo từng ngày.
3. **Given** người dùng chấm bổ sung cho ngày bị bỏ lỡ nối liền hai đoạn chuỗi `5 ngày` và `3 ngày`, **When** quay lại trang Phân tích, **Then** chuỗi hiện tại và chuỗi dài nhất tự động cập nhật thành `9 ngày`.

---

### User Story 4 — Quản Lý Tác Vụ Hằng Ngày, Danh Sách Tùy Chỉnh & Tác Vụ Lặp Lại (Priority: P0/P1 — `FR-07`)

Người dùng thêm nhanh tác vụ cần làm ngay trên Bảng điều khiển hoặc trang Tác vụ với tiêu đề, phân loại, mức độ ưu tiên, ngày đến hạn, danh sách tùy chỉnh và quy tắc lặp lại; sau đó đánh dấu hoàn thành, chỉnh sửa hoặc xóa tác vụ.

**Why this priority**: Kết hợp quản lý công việc với thói quen trong cùng Bảng điều khiển là giá trị đặc trưng cốt lõi của HelloHabit.

**Independent Test**: Có thể kiểm thử độc lập bằng cách tạo danh sách tùy chỉnh `Công việc`, thêm 1 tác vụ một lần có độ ưu tiên Cao hạn hôm nay và 1 tác vụ lặp lại hằng tuần, hoàn thành cả hai và kiểm tra tác vụ lặp tự sinh phiên bản tuần kế tiếp.

**Acceptance Scenarios**:

1. **Given** người dùng mở hộp thoại thêm tác vụ nhanh, **When** nhập tiêu đề, chọn mức ưu tiên `Cao`, danh sách `Công việc`, ngày đến hạn `Hôm nay` và lưu, **Then** tác vụ xuất hiện ngay ở khu vực Công việc trong ngày trên Bảng điều khiển và trong danh sách `Công việc`.
2. **Given** một tác vụ lặp lại `Hằng tuần` có hạn hôm nay, **When** người dùng đánh dấu hoàn thành, **Then** phiên bản hôm nay chuyển sang trạng thái Đã hoàn thành (giữ lại trong lịch sử) và phiên bản mới cho tuần tiếp theo được tạo tự động với cùng cấu hình.
3. **Given** một tác vụ đã tạo, **When** người dùng đổi ngày đến hạn sang ngày mai hoặc xóa tác vụ, **Then** Bảng điều khiển hôm nay và Lịch cập nhật ngay lập tức không còn hiển thị sai ngày.

---

### User Story 5 — Lịch & Lập Kế Hoạch Theo Ngày, Tuần, Tháng (Priority: P1 — `FR-08`)

Người dùng mở màn hình Lịch để xem toàn bộ thói quen và tác vụ đã lên lịch dưới 3 góc nhìn (Ngày, Tuần, Tháng), chuyển đổi mượt mà giữa các mốc thời gian và nhận diện ngay trạng thái hoàn thành của từng mục.

**Why this priority**: Giúp người dùng nhìn thấy bức tranh phân bổ thời gian toàn diện thay vì chỉ xem danh sách phẳng từng ngày.

**Independent Test**: Có thể kiểm thử độc lập khi đã có dữ liệu thói quen (có lời nhắc giờ hoặc lịch ngày) và tác vụ (cả ngày và có giờ); chuyển qua lại giữa chế độ Ngày / Tuần / Tháng, chuyển ngày trước/sau/Hôm nay và đối chiếu trạng thái hoàn thành.

**Acceptance Scenarios**:

1. **Given** người dùng có 1 tác vụ cả ngày hôm nay, 1 tác vụ lúc `09:00` và 1 thói quen hằng ngày đã hoàn thành, **When** mở Lịch ở chế độ Tuần, **Then** tác vụ cả ngày nằm ở hàng Cả ngày, tác vụ `09:00` nằm đúng khung giờ `09:00`, và mục đã hoàn thành hiển thị dấu hiệu trạng thái hoàn thành rõ ràng.
2. **Given** đang ở chế độ Tuần, **When** chuyển sang chế độ Ngày hoặc Tháng và bấm nút `Trước` / `Sau` / `Hôm nay`, **Then** lưới lịch cập nhật đúng phạm vi ngày tương ứng và hiển thị chính xác các thói quen/tác vụ của khoảng thời gian đó.

---

### User Story 6 — Nhật Ký Cá Nhân Liên Kết Thói Quen (Priority: P1 — `FR-09`)

Người dùng viết ghi chú nhật ký cá nhân, tùy chọn liên kết với một hoặc nhiều thói quen, chỉnh sửa/xóa ghi chú, đánh dấu mục quan trọng (bookmark) và tìm kiếm/lọc nhanh theo từ khóa, thói quen liên kết hoặc trạng thái đánh dấu.

**Why this priority**: Cung cấp ngữ cảnh định tính đằng sau các chỉ số định lượng, hỗ trợ phản tư và gắn kết cảm xúc với hành trình xây dựng thói quen.

**Independent Test**: Có thể kiểm thử độc lập bằng cách tạo 3 mục nhật ký (1 độc lập, 2 liên kết với thói quen khác nhau), đánh dấu bookmark 1 mục, tìm kiếm theo từ khóa và lọc theo thói quen + bookmark.

**Acceptance Scenarios**:

1. **Given** người dùng ở màn hình Nhật ký, **When** tạo mục nhật ký mới có nội dung và liên kết với thói quen `Đọc sách` rồi lưu, **Then** mục nhật ký xuất hiện đầu dòng thời gian kèm nhãn màu của thói quen `Đọc sách` và thời điểm tạo.
2. **Given** có nhiều mục nhật ký, **When** bật bộ lọc `Đã đánh dấu (Bookmark)` kết hợp từ khóa tìm kiếm hoặc chọn lọc theo thói quen `Đọc sách`, **Then** chỉ hiển thị các mục thỏa mãn đồng thời mọi điều kiện lọc.
3. **Given** người dùng xóa một thói quen đã từng được liên kết với mục nhật ký, **When** mở lại màn hình Nhật ký, **Then** nội dung bài nhật ký vẫn được giữ nguyên (không bị xóa theo thói quen) với thông tin tham chiếu lưu trữ.

---

### User Story 7 — Bộ Đếm Thời Gian Tập Trung Gắn Thói Quen (Priority: P1 — `FR-10`)

Người dùng sử dụng Đồng hồ bấm giờ (Stopwatch) hoặc Đồng hồ đếm ngược (Countdown), gắn trực tiếp với một thói quen đang theo dõi và tự động ghi nhận phiên hoàn thành vào lịch sử phiên cũng như tiến độ của thói quen đó.

**Why this priority**: Biến ứng dụng từ công cụ ghi chép thụ động thành công cụ thực thi tập trung cho các thói quen theo thời lượng (đọc sách, thiền, học bài, tập luyện).

**Independent Test**: Có thể kiểm thử độc lập bằng cách chạy 1 phiên Bấm giờ và 1 phiên Đếm ngược gắn với thói quen `Thiền (phút)`, tạm dừng/tiếp tục rồi kết thúc, kiểm tra phiên được lưu và tiến độ thói quen hôm nay được cộng chính xác.

**Acceptance Scenarios**:

1. **Given** người dùng mở Bộ đếm thời gian ở chế độ Đếm ngược, gắn thói quen `Đọc sách (30 phút/ngày)` và đặt `15 phút`, **When** phiên đếm ngược chạy hết (hoặc dừng và xác nhận lưu), **Then** hệ thống lưu 1 bản ghi phiên tập trung hoàn thành và cộng đúng thời lượng tập trung vào hoạt động hôm nay của `Đọc sách`.
2. **Given** người dùng chạy Đồng hồ bấm giờ ở chế độ tự do (không gắn thói quen), **When** bấm Tạm dừng -> Tiếp tục -> Kết thúc và lưu, **Then** thời gian hiển thị chính xác theo thời gian thực (không bị trôi khi chuyển tab) và phiên được lưu vào lịch sử phiên tập trung.

---

### User Story 8 — Theo Dõi Từ Bỏ Thói Quen Xấu (Priority: P1 — `FR-11`)

Người dùng thiết lập mục tiêu từ bỏ một thói quen xấu (ví dụ bỏ cà phê, bỏ thuốc lá, bỏ mạng xã hội) với ngày giờ bắt đầu, theo dõi thời gian đã trôi qua theo thời gian thực cùng các cột mốc quan trọng và ghi nhận các lần tái phạm mà không làm mất lịch sử các chuỗi kiêng trước đó.

**Why this priority**: Đáp ứng nhu cầu phổ biến về cai bỏ thói quen xấu với cơ chế đếm thời gian sống và cột mốc khác biệt hoàn toàn với thói quen đếm số lượng thông thường.

**Independent Test**: Có thể kiểm thử độc lập bằng cách tạo mục tiêu từ bỏ bắt đầu từ 3 ngày trước, kiểm tra thời gian trôi qua và các cột mốc đã đạt (`1 ngày`, `2 ngày`, `3 ngày`) + cột mốc kế tiếp (`1 tuần`), sau đó ghi nhận 1 lần tái phạm có ghi chú và kiểm tra đồng hồ đặt lại về `0` trong khi chuỗi 3 ngày cũ vẫn nằm trong lịch sử.

**Acceptance Scenarios**:

1. **Given** người dùng tạo mục tiêu từ bỏ `Bỏ cà phê` với thời điểm bắt đầu cách hiện tại `25 giờ`, **When** xem mục tiêu từ bỏ, **Then** bộ đếm hiển thị `1 ngày, 1 giờ...` tăng theo thời gian thực, đánh dấu đã đạt cột mốc `1 ngày` và hiển thị tiến độ hướng tới cột mốc `2 ngày`.
2. **Given** người dùng đang có chuỗi kiêng `5 ngày` và bấm ghi nhận tái phạm, **When** xác nhận tái phạm (kèm ghi chú nguyên nhân tùy chọn), **Then** hệ thống lưu bản ghi tái phạm cùng độ dài chuỗi `5 ngày` vào lịch sử, đặt lại bộ đếm về thời điểm hiện tại và giữ `5 ngày` trong kỷ lục chuỗi dài nhất.

---

### User Story 9 — Cá Nhân Hóa Giao Diện, Thông Báo, Múi Giờ & Tài Khoản (Priority: P0/P1 — `FR-12`)

Người dùng truy cập Cài đặt để cập nhật hồ sơ cá nhân, chọn chủ đề giao diện (`Hệ thống` / `Sáng` / `Tối`), cấu hình tùy chọn thông báo, thiết lập múi giờ cá nhân và quản lý các thiết lập tài khoản (đổi mật khẩu, xóa tài khoản).

**Why this priority**: Múi giờ và chủ đề ảnh hưởng trực tiếp tới tính chính xác của ngày/chuỗi và sự thoải mái thị giác trên mọi màn hình.

**Independent Test**: Có thể kiểm thử độc lập bằng cách đổi giao diện sang `Tối`, đổi múi giờ và cập nhật tên hồ sơ, tải lại trang và xác minh toàn bộ cài đặt được giữ nguyên và áp dụng nhất quán cho Dashboard, Lịch và Thống kê.

**Acceptance Scenarios**:

1. **Given** người dùng đang ở Cài đặt, **When** chuyển chủ đề từ `Sáng` sang `Tối`, **Then** toàn bộ ứng dụng chuyển sang bảng màu Chế độ Tối ngay lập tức và vẫn giữ nguyên sau khi tải lại trang.
2. **Given** người dùng thay đổi Múi giờ cá nhân trong Cài đặt, **When** quay về Bảng điều khiển và Lịch, **Then** ranh giới ngày `Hôm nay`, giờ nhắc nhở và tính toán chuỗi được căn chỉnh theo múi giờ mới đã lưu.

---

### Edge Cases (Các Trường Hợp Biên Toàn Hệ Thống)

- **Chuyển ngày qua mốc 00:00 khi đang mở ứng dụng:** Bảng điều khiển, Lịch và bộ đếm chuỗi phải tự cập nhật ngày `Hôm nay` theo múi giờ người dùng mà không gây ghi nhầm hoạt động vào ngày cũ.
- **Đổi múi giờ khi di chuyển:** Các mốc thời gian tuyệt đối (thời điểm ghi log, thời điểm bắt đầu từ bỏ, phiên Timer) không bị sai lệch tổng thời lượng; bản ghi theo ngày lịch (`YYYY-MM-DD`) giữ nguyên ngày người dùng đã thực hiện.
- **Tháng có 28/29/30/31 ngày và năm nhuận:** Mục tiêu tháng, mục tiêu năm, lịch tháng và tác vụ lặp lại vào ngày 31 phải xử lý nhất quán (ví dụ tác vụ lặp ngày 31 trong tháng có 30 ngày rơi vào ngày cuối tháng đó).
- **Chuyển tab hoặc khóa màn hình khi Timer / Quit Tracker đang chạy:** Bộ đếm phải tính bằng hiệu số giữa thời điểm hiện tại và thời điểm bắt đầu (trừ thời gian tạm dừng) để không bị trễ hoặc đứng hình.
- **Thao tác bấm nhanh liên tiếp trên nút hoàn thành / tăng tiến độ:** Hệ thống phải chống ghi trùng do double-click và giữ số liệu tổng chính xác.
- **Mất kết nối mạng giữa chừng:** Thông báo rõ ràng trạng thái không thể lưu/đồng bộ và cho phép thử lại mà không làm mất dữ liệu người dùng vừa nhập trong biểu mẫu.
- **Tài khoản bị xóa hoặc đăng xuất ở một tab khi đang mở nhiều tab:** Mọi tab đang mở đều mất quyền thao tác dữ liệu bảo vệ và quay về trạng thái yêu cầu đăng nhập.

---

## Requirements *(mandatory)*

### Functional Requirements (Chi Tiết 12 Tính Năng — Đủ 9 Hạng Mục / Tính Năng)

---

#### FR-01: Xác Thực & Hồ Sơ Người Dùng (Authentication) — `[P0]`

1. **Câu chuyện người dùng:** User Story 1 (`US-1`).
2. **Yêu cầu chức năng:**
   - **FR-01.1:** Hệ thống PHẢI cho phép người dùng mới đăng ký tài khoản bằng tên hiển thị, địa chỉ email và mật khẩu.
   - **FR-01.2:** Hệ thống PHẢI cho phép người dùng đã đăng ký đăng nhập bằng email và mật khẩu (và hỗ trợ mở rộng đăng nhập qua nhà cung cấp OAuth phổ biến ở P1 nếu cấu hình).
   - **FR-01.3:** Hệ thống PHẢI cho phép người dùng đăng xuất và vô hiệu hóa phiên hiện tại ngay lập tức.
   - **FR-01.4:** Hệ thống PHẢI cung cấp luồng khôi phục mật khẩu qua email với liên kết/mã đặt lại dùng một lần và có thời hạn hiệu lực.
   - **FR-01.5:** Hệ thống PHẢI bảo vệ toàn bộ các tuyến đường ứng dụng nội bộ (Bảng điều khiển, Thói quen, Mục tiêu, Phân tích, Tác vụ, Lịch, Nhật ký, Bộ đếm giờ, Theo dõi từ bỏ, Cài đặt) để chỉ người dùng đã xác thực hợp lệ mới được truy cập; bắt buộc đăng ký/đăng nhập ngay từ đầu và không triển khai Chế độ Khách ở `P0–P1`.
   - **FR-01.6:** Hệ thống PHẢI cung cấp màn hình/dữ liệu Hồ sơ người dùng cơ bản gồm tên hiển thị, email, ảnh đại diện (tùy chọn) và ngày tham gia.
3. **Quy tắc nghiệp vụ:**
   - **BR-01.1:** Mỗi địa chỉ email (chuẩn hóa chữ thường, cắt khoảng trắng đầu cuối) chỉ được đăng ký cho duy nhất một tài khoản.
   - **BR-01.2:** Liên kết/mã khôi phục mật khẩu hết hạn sau tối đa `30 phút` kể từ lúc cấp và bị hủy ngay sau khi sử dụng thành công hoặc khi có yêu cầu đặt lại mới hơn.
   - **BR-01.3:** Khi đặt lại mật khẩu thành công, mọi phiên đăng nhập cũ trên các thiết bị khác PHẢI bị thu hồi để đảm bảo an toàn.
   - **BR-01.4:** Khi yêu cầu khôi phục mật khẩu hoặc đăng nhập sai, thông báo lỗi KHÔNG ĐƯỢC tiết lộ liệu địa chỉ email có tồn tại trong hệ thống hay không; mọi truy cập trái phép vào tài nguyên của người dùng khác trả về phản hồi không tìm thấy/từ chối đồng nhất để không làm lộ sự tồn tại của mã tài nguyên.
   - **BR-01.5:** Khi phiên đăng nhập hết hạn trong lúc người dùng đang soạn biểu mẫu hoặc bài Nhật ký, hệ thống lưu tạm bản nháp cục bộ trước khi chuyển hướng đăng nhập (để khôi phục sau khi đăng nhập lại) và xóa sạch toàn bộ bản nháp tạm khi người dùng chủ động đăng xuất.
4. **Tiêu chí chấp nhận:**
   - **Given** thông tin đăng ký hợp lệ và email chưa tồn tại, **When** gửi biểu mẫu đăng ký, **Then** tạo tài khoản, khởi tạo cài đặt mặc định (múi giờ từ trình duyệt, giao diện `Hệ thống`), tạo phiên đăng nhập và chuyển tới Bảng điều khiển.
   - **Given** người dùng chưa đăng nhập truy cập bất kỳ tuyến đường bảo vệ nào, **When** tải trang, **Then** chuyển hướng sang trang đăng nhập và tự động quay lại tuyến đường ban đầu sau khi đăng nhập thành công.
   - **Given** mật khẩu đặt lại hợp lệ kèm mã khôi phục còn hiệu lực, **When** xác nhận đổi mật khẩu, **Then** cập nhật mật khẩu mới và cho phép đăng nhập bằng mật khẩu mới ngay lập tức.
5. **Quy tắc xác thực dữ liệu:**
   - `email`: Bắt buộc, đúng định dạng email hợp lệ, độ dài tối đa `254` ký tự.
   - `password`: Bắt buộc, tối thiểu `8` ký tự, bao gồm ít nhất `1` chữ cái và `1` chữ số; mật khẩu xác nhận phải khớp hoàn toàn.
   - `displayName`: Bắt buộc khi đăng ký, độ dài `1–80` ký tự sau khi cắt khoảng trắng thừa.
6. **Các kịch bản lỗi:**
   - Email đã tồn tại khi đăng ký -> Hiển thị thông báo không thể hoàn tất đăng ký với email này và gợi ý chuyển sang đăng nhập/khôi phục.
   - Sai email hoặc mật khẩu -> Hiển thị thông báo chung *"Email hoặc mật khẩu không chính xác"*.
   - Nhập sai quá ngưỡng cho phép trong khoảng thời gian ngắn -> Tạm khóa thử lại và hiển thị thời gian chờ.
   - Liên kết khôi phục hết hạn hoặc đã dùng -> Thông báo rõ ràng kèm nút gửi lại yêu cầu mới.
   - Phiên đăng nhập hết hạn khi đang thao tác -> Thông báo phiên hết hạn và chuyển về màn hình đăng nhập.
7. **Trạng thái trống:**
   - Hồ sơ chưa có ảnh đại diện -> Hiển thị vòng tròn chữ cái đầu của tên hiển thị (initials avatar).
8. **Quyền truy cập:**
   - Công khai (chưa đăng nhập): Trang đăng ký, đăng nhập, yêu cầu & xác nhận khôi phục mật khẩu.
   - Chỉ người dùng đã xác thực: Đăng xuất, xem/cập nhật hồ sơ của chính mình.
9. **Sự phụ thuộc:** Là nền tảng bắt buộc cho `FR-02` đến `FR-12` (mọi dữ liệu thuộc về một `UserAccount`).

---

#### FR-02: Bảng Điều Khiển (Dashboard) — `[P0]`

1. **Câu chuyện người dùng:** User Story 2 (`US-2`).
2. **Yêu cầu chức năng:**
   - **FR-02.1:** Hệ thống PHẢI hiển thị danh sách các thói quen đến lịch trong ngày đang chọn (phân tách rõ nhóm `Thói quen hằng ngày` và `Thói quen khác` — nơi hiển thị thói quen mục tiêu tuần/tháng trong suốt kỳ và mục tiêu từ bỏ; thói quen tuần/tháng đạt sớm vẫn hiển thị trạng thái `Đã đạt` cho tới hết kỳ).
   - **FR-02.2:** Hệ thống PHẢI hiển thị danh sách các công việc (tác vụ) đến hạn trong ngày đang chọn (và các tác vụ quá hạn chưa hoàn thành).
   - **FR-02.3:** Hệ thống PHẢI tính và hiển thị **tỷ lệ hoàn thành trong ngày** (phần trăm và số mục đã xong trên tổng mục trong ngày).
   - **FR-02.4:** Hệ thống PHẢI hiển thị **chuỗi thói quen hiện tại (`streak`)** ngay trên từng thẻ thói quen và tổng quan chuỗi nổi bật.
   - **FR-02.5:** Hệ thống PHẢI hiển thị **tiến độ theo tuần** (dải ngày trong tuần kèm dấu hiệu mức độ hoàn thành từng ngày hoặc thanh tổng quan tuần hiện tại).
   - **FR-02.6:** Hệ thống PHẢI cung cấp **thao tác nhanh (quick actions)** trực tiếp từ Bảng điều khiển: chấm hoàn thành/tăng tiến độ thói quen 1 chạm, tích hoàn thành tác vụ 1 chạm, nút `+` tạo nhanh Thói quen/Tác vụ, chuyển nhanh sang Báo cáo và Bộ đếm thời gian.
3. **Quy tắc nghiệp vụ:**
   - **BR-02.1:** Tỷ lệ hoàn thành trong ngày = `(số thói quen theo lịch hôm nay đã đạt >= 100% mục tiêu + số tác vụ hạn hôm nay đã hoàn thành) / (tổng thói quen theo lịch hôm nay + tổng tác vụ hạn hôm nay)` (mức hoàn thành một phần hiển thị riêng trên từng thẻ, không cộng lẻ vào tỷ lệ ngày). Các thói quen ở trạng thái `Bỏ qua (Skipped)` không bị tính là thất bại.
   - **BR-02.2:** Thói quen đã lưu trữ (`archived`) KHÔNG hiển thị trên Bảng điều khiển.
   - **BR-02.3:** Thứ tự ngày trong dải tuần tuân theo thiết lập ngày bắt đầu tuần của người dùng (`Thứ Hai` mặc định hoặc `Chủ Nhật`).
   - **BR-02.4:** Thay đổi dữ liệu ở bất kỳ mô-đun con nào (Chi tiết thói quen, Lịch, Bộ đếm giờ) PHẢI cập nhật đồng nhất khi quay lại Bảng điều khiển.
4. **Tiêu chí chấp nhận:**
   - **Given** người dùng có 2 thói quen theo lịch hôm nay và 2 tác vụ hạn hôm nay, **When** hoàn thành 1 thói quen và 1 tác vụ ngay trên Bảng điều khiển, **Then** tỷ lệ hoàn thành trong ngày cập nhật ngay thành `50%` (`2/4`), chuỗi thói quen vừa xong tăng `+1`, và chỉ báo ngày hôm nay trên dải tiến độ tuần cập nhật tức thì.
   - **Given** người dùng chọn một ngày trong quá khứ trên dải ngày, **When** trang cập nhật, **Then** danh sách thói quen/tác vụ và tỷ lệ hoàn thành phản ánh chính xác dữ liệu của ngày đã chọn.
5. **Quy tắc xác thực dữ liệu:**
   - Ngày đang chọn phải là ngày lịch hợp lệ (`YYYY-MM-DD`).
   - Bộ lọc tìm kiếm nhanh (nếu dùng) tối đa `100` ký tự.
6. **Các kịch bản lỗi:**
   - Lỗi tải dữ liệu Bảng điều khiển -> Hiển thị khối thông báo lỗi thân thiện kèm nút `Thử lại`, không hiển thị màn hình trắng.
   - Lỗi khi thực hiện thao tác nhanh (chấm thói quen / tích tác vụ) -> Hoàn tác trạng thái giao diện về giá trị trước đó và hiển thị thông báo lỗi ngắn gọn.
7. **Trạng thái trống:**
   - Người dùng mới chưa có thói quen và tác vụ nào -> Hiển thị trạng thái chào mừng hướng dẫn tạo Thói quen hoặc Tác vụ đầu tiên kèm nút hành động nổi bật.
   - Ngày được chọn không có mục nào đến lịch -> Hiển thị *"Không có thói quen hay công việc nào cho ngày này"* kèm nút tạo mới.
8. **Quyền truy cập:** Chỉ người dùng đã xác thực; chỉ hiển thị dữ liệu thuộc quyền sở hữu của người dùng hiện tại.
9. **Sự phụ thuộc:** Tổng hợp dữ liệu từ `FR-03`, `FR-04`, `FR-05`, `FR-06`, `FR-07`, `FR-11` và cấu hình từ `FR-12`.

---

#### FR-03: Quản Lý Thói Quen (Habit Management) — `[P0 lõi / P1 lưu trữ & lời nhắc]`

1. **Câu chuyện người dùng:** User Story 2 (`US-2`).
2. **Yêu cầu chức năng:**
   - **FR-03.1 (`P0`):** Hệ thống PHẢI cho phép tạo thói quen mới (từ danh mục gợi ý có sẵn hoặc tự tùy chỉnh), chỉnh sửa, xóa vĩnh viễn và **lưu trữ (`P1` — archive/unarchive)** thói quen.
   - **FR-03.2 (`P0`):** Hệ thống PHẢI cho phép phân loại thói quen theo danh mục (ví dụ: Sức khỏe, Thể hình, Tinh thần, Học tập, Công việc, Việc nhà, Giảm bớt, hoặc danh mục tùy chỉnh).
   - **FR-03.3 (`P0`):** Hệ thống PHẢI cho phép tùy chỉnh **biểu tượng (icon)** và **màu sắc** từ bảng màu thích ứng tương phản (tự động đảm bảo chữ đọc rõ trên cả Chế độ Sáng và Tối).
   - **FR-03.4 (`P0`):** Hệ thống PHẢI cho phép cấu hình tần suất thực hiện: `Mọi ngày trong tuần`, `Các ngày cụ thể trong tuần` (ví dụ T2/T4/T6), `Số ngày mỗi tuần` (ví dụ 3 ngày/tuần), hoặc **tần suất tùy chỉnh mỗi `N` ngày** (`2–365 ngày`, tính từ `startDate`).
   - **FR-03.5 (`P0`):** Hệ thống PHẢI cho phép thiết lập mục tiêu theo ngày hoặc theo tuần (gồm hướng mục tiêu `Tích cực / Ít nhất` hoặc `Giảm bớt / Tối đa`, kiểu đánh dấu hoàn thành đơn hoặc số liệu kèm đơn vị đo và bước tăng mặc định).
   - **FR-03.6 (`P0`):** Hệ thống PHẢI cho phép cấu hình **ngày bắt đầu** của thói quen.
   - **FR-03.7 (`P1`):** Hệ thống PHẢI cho phép thiết lập một hoặc nhiều **lời nhắc (reminders)** theo giờ và ngày trong tuần cho từng thói quen (có thể bật/tắt độc lập).
3. **Quy tắc nghiệp vụ:**
   - **BR-03.1:** Lưu trữ (Archive) ẩn thói quen khỏi danh sách theo dõi hằng ngày và dừng gửi lời nhắc, nhưng bảo toàn 100% lịch sử và `Chuỗi dài nhất`; khi khôi phục (Unarchive) lại sau thời gian lưu trữ, `Chuỗi hiện tại` được đặt lại về `0` nếu đã bỏ lỡ ngày/kỳ theo lịch trong khoảng thời gian lưu trữ.
   - **BR-03.2:** Xóa vĩnh viễn thói quen BẮT BUỘC yêu cầu xác nhận rõ ràng; xóa thói quen sẽ xóa lịch sử chấm thói quen (`HabitLog`) và lời nhắc của nó, nhưng bảo toàn nguyên vẹn nội dung các bài Nhật ký (`FR-09`) và lịch sử các phiên tập trung (`TimerSession` trong `FR-10`) bằng cách lưu ảnh chụp tên thói quen và gỡ liên kết mã thói quen.
   - **BR-03.3:** Mọi tính toán tỷ lệ hoàn thành và ngày bỏ lỡ chỉ bắt đầu tính từ `startDate` trở đi, không tính ngược các ngày trước ngày bắt đầu.
   - **BR-03.4:** Trong toàn bộ phạm vi `P0–P1`, không áp dụng giới hạn gói Miễn phí/Trả phí đối với số lượng thói quen hoạt động, lời nhắc hoặc ghi chú nhật ký (chỉ áp dụng giới hạn kỹ thuật hợp lý chống lạm dụng).
4. **Tiêu chí chấp nhận:**
   - **Given** người dùng điền hợp lệ Tên, Danh mục, Biểu tượng, Màu sắc, Tần suất (`T2, T4, T6`), Mục tiêu (`30 phút / ngày`), Ngày bắt đầu (`Hôm nay`) và bấm Lưu, **Then** thói quen được lưu bền vững và chỉ hiển thị theo lịch vào các ngày T2, T4, T6 kể từ hôm nay.
   - **Given** người dùng chỉnh sửa tên, màu sắc hoặc mục tiêu của thói quen hiện có, **When** lưu thay đổi, **Then** mọi màn hình tham chiếu (Bảng điều khiển, Lịch, Phân tích) cập nhật thông tin mới ngay lập tức.
   - **Given** người dùng bấm Lưu trữ một thói quen, **When** xác nhận, **Then** thói quen biến mất khỏi Bảng điều khiển hôm nay và xuất hiện trong danh sách `Đã lưu trữ` với tùy chọn `Khôi phục`.
5. **Quy tắc xác thực dữ liệu:**
   - `name`: Bắt buộc, `1–80` ký tự sau khi cắt khoảng trắng thừa.
   - `description`: Tùy chọn, tối đa `500` ký tự.
   - `category`: Bắt buộc, chọn từ danh mục hợp lệ hoặc danh mục tùy chỉnh của người dùng (`1–40` ký tự).
   - `icon` & `color`: Bắt buộc, thuộc bộ biểu tượng và bảng màu hợp lệ.
   - `targetValue`: Bắt buộc, số dương `> 0` và `<= 1,000,000`.
   - `unit`: Bắt buộc khi theo dõi số liệu, `1–20` ký tự.
   - `incrementStep`: Tùy chọn (mặc định `1`), số dương `> 0` và `<= targetValue` (hoặc `<= 100,000`).
   - `specificWeekdays`: Bắt buộc chọn ít nhất `1` ngày khi tần suất là `Các ngày cụ thể`.
   - `daysPerWeek`: Số nguyên từ `1` đến `7` khi tần suất là `Số ngày mỗi tuần`.
   - `customIntervalDays`: Số nguyên từ `2` đến `365` khi tần suất là `Mỗi N ngày`.
   - `startDate`: Bắt buộc, ngày lịch hợp lệ (`YYYY-MM-DD`).
   - `reminderTime`: Định dạng giờ hợp lệ `HH:mm` (`00:00`–`23:59`).
6. **Các kịch bản lỗi:**
   - Gửi biểu mẫu thiếu tên, mục tiêu `<= 0`, hoặc chọn tần suất ngày cụ thể nhưng không tích ngày nào -> Chặn lưu và hiển thị thông báo lỗi cụ thể tại từng trường.
   - Xóa hoặc chỉnh sửa thói quen không tồn tại hoặc không thuộc người dùng -> Báo lỗi không tìm thấy và làm mới danh sách.
   - Thêm 2 lời nhắc trùng hệt nhau (cùng giờ và trùng tập ngày) -> Báo lỗi trùng lời nhắc hoặc hợp nhất sạch sẽ.
7. **Trạng thái trống:**
   - Chưa có thói quen nào -> Hiển thị thư viện gợi ý phổ biến (Uống nước, Đọc sách, Tập thể dục, Thiền...) kèm nút `Tạo thói quen tùy chỉnh`.
   - Danh sách `Đã lưu trữ` rỗng -> Hiển thị *"Chưa có thói quen nào được lưu trữ"*.
8. **Quyền truy cập:** Chỉ chủ sở hữu tài khoản được tạo, xem, sửa, lưu trữ và xóa thói quen của chính mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01` (tài khoản) và `FR-12` (múi giờ, cài đặt thông báo); là dữ liệu đầu vào cho `FR-02`, `FR-04`, `FR-05`, `FR-06`, `FR-08`, `FR-09`, `FR-10`.

---

#### FR-04: Theo Dõi Thói Quen (Habit Tracking) — `[P0]`

1. **Câu chuyện người dùng:** User Story 2 (`US-2`).
2. **Yêu cầu chức năng:**
   - **FR-04.1:** Hệ thống PHẢI cho phép đánh dấu hoàn thành nhanh (1 chạm) đối với thói quen dạng hoàn thành đơn (Yes/No) và tăng/giảm nhanh theo bước nhảy đối với thói quen số liệu.
   - **FR-04.2:** Hệ thống PHẢI cho phép ghi nhận tiến độ dưới dạng số liệu chính xác (nhập tay giá trị cụ thể kèm đơn vị).
   - **FR-04.3:** Hệ thống PHẢI hỗ trợ ghi **nhiều mục hoạt động (multiple activity entries)** trong cùng một ngày cho một thói quen số liệu (ví dụ sáng uống `3 cốc`, trưa `4 cốc`, tối `3 cốc`), mỗi mục lưu thời điểm thực hiện và ghi chú tùy chọn.
   - **FR-04.4:** Hệ thống PHẢI hiển thị lịch sử tiến độ theo từng ngày (lịch tháng tiến độ) và danh sách chi tiết từng mục hoạt động đã ghi.
   - **FR-04.5:** Hệ thống PHẢI **ngăn chặn việc ghi nhận hoàn thành trùng lặp**: với thói quen nhị phân (đạt/không đạt, 1 lần/ngày), chặn hoàn toàn lượt ghi thứ 2 trong cùng một ngày (chỉ cho phép bỏ đánh dấu/hoàn tác), đồng thời chống bấm đúp kỹ thuật cho mọi loại thói quen; với thói quen số liệu, cho phép ghi nhiều lượt hoạt động trong ngày và vượt mục tiêu.
   - **FR-04.6:** Hệ thống PHẢI cho phép chỉnh sửa giá trị/thời điểm/ghi chú và xóa từng mục hoạt động đã ghi, đồng thời hỗ trợ đánh dấu `Bỏ qua (Skip)` cho một ngày hợp lệ mà không làm đứt chuỗi.
3. **Quy tắc nghiệp vụ:**
   - **BR-04.1:** Tổng tiến độ của một ngày bằng tổng giá trị của tất cả các mục hoạt động (`HabitLog`) có trạng thái `logged` trong ngày đó.
   - **BR-04.2:** Không cho phép ghi nhận hoạt động cho ngày tương lai (`date > today` theo múi giờ người dùng) hoặc cho ngày trước ngày bắt đầu thói quen (`date < startDate`; nếu người dùng muốn chấm bù sớm hơn, hướng dẫn điều chỉnh `Ngày bắt đầu` của thói quen trước).
   - **BR-04.3:** Không cho phép tổng ngày giảm xuống nhỏ hơn `0`.
   - **BR-04.4:** Mọi thao tác thêm, sửa, xóa hoặc đánh dấu bỏ qua trên một bản ghi hoạt động (kể cả trong quá khứ) PHẢI lập tức kích hoạt tính lại tiến độ kỳ, trạng thái mục tiêu (`FR-05`) và chuỗi/thống kê (`FR-06`).
   - **BR-04.5:** Thói quen dạng số liệu `Tích cực` cho phép ghi vượt mục tiêu (ví dụ `12 / 10 cốc`, thanh tiến độ tối đa `100%` nhưng số thực vẫn được cộng vào tổng và kỷ lục).
   - **BR-04.6:** Mọi yêu cầu tạo bản ghi hoạt động PHẢI có cơ chế chống ghi trùng lặp do gửi lại yêu cầu mạng (idempotency) kết hợp ràng buộc duy nhất theo cặp `(thói quen, ngày)` đối với thói quen nhị phân.
4. **Tiêu chí chấp nhận:**
   - **Given** thói quen số liệu `Đọc sách` (`30 phút/ngày`), **When** ghi lần 1 `10 phút` và lần 2 `20 phút`, **Then** danh sách lịch sử hiển thị đủ 2 mục hoạt động riêng biệt, tổng ngày là `30 / 30 phút` và trạng thái ngày là `Hoàn thành`.
   - **Given** người dùng bấm nhanh liên tiếp 2 lần vào nút đánh dấu hoàn thành của thói quen dạng hoàn thành đơn do lỗi double-click, **When** hệ thống xử lý, **Then** chỉ ghi nhận đúng 1 bản ghi hoàn thành duy nhất, không tạo bản ghi trùng lặp.
   - **Given** một mục hoạt động đã ghi trong lịch sử ngày hôm qua, **When** người dùng sửa giá trị hoặc xóa mục đó, **Then** lịch sử cập nhật ngay, tiến độ ngày hôm qua và chuỗi tính đến hôm nay thay đổi tương ứng.
5. **Quy tắc xác thực dữ liệu:**
   - `amount`: Số thực dương `> 0` và `<= 1,000,000` (tối đa 2 chữ số thập phân).
   - `date`: Ngày hợp lệ `YYYY-MM-DD`, thỏa `startDate <= date <= today` (theo múi giờ người dùng).
   - `note`: Tùy chọn, tối đa `500` ký tự.
6. **Các kịch bản lỗi:**
   - Nhập số âm, `0`, ký tự không phải số hoặc vượt giới hạn -> Báo lỗi ngay tại ô nhập và không lưu.
   - Cố ghi nhận cho ngày tương lai hoặc cho thói quen đã bị lưu trữ -> Chặn thao tác và hiển thị lý do rõ ràng.
   - Cố ghi trùng hoàn thành cho thói quen hoàn thành đơn đã xong trong ngày -> Không tạo bản ghi trùng, thông báo thói quen đã hoàn thành trong ngày này.
7. **Trạng thái trống:**
   - Thói quen chưa có mục hoạt động nào trong ngày/lịch sử -> Hiển thị *"Chưa có hoạt động nào được ghi nhận"* kèm nút ghi nhận đầu tiên.
8. **Quyền truy cập:** Chỉ chủ sở hữu của thói quen mới được xem, thêm, sửa, xóa mục hoạt động của thói quen đó.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-03`, `FR-12`; cung cấp dữ liệu trực tiếp cho `FR-02`, `FR-05`, `FR-06`, `FR-08`, `FR-09`; nhận thêm bản ghi từ `FR-10` (Bộ đếm thời gian).

---

#### FR-05: Mục Tiêu (Goals) — `[P0 ngày/tuần | P1 tháng/năm]`

1. **Câu chuyện người dùng:** User Story 2 (`US-2`), User Story 3 (`US-3`).
2. **Yêu cầu chức năng:**
   - **FR-05.1 (`P0`):** Hệ thống PHẢI hỗ trợ thiết lập và đánh giá mục tiêu theo kỳ **Ngày** và **Tuần**.
   - **FR-05.2 (`P1`):** Hệ thống PHẢI hỗ trợ thiết lập và đánh giá mục tiêu theo kỳ **Tháng** và **Năm** (bao gồm cả mục tiêu gắn với thói quen cụ thể hoặc mục tiêu tổng hợp định lượng).
   - **FR-05.3 (`P0`/`P1`):** Hệ thống PHẢI theo dõi và hiển thị trực quan tiến độ đạt mục tiêu theo thời gian thực: giá trị hiện tại, giá trị đích, phần trăm hoàn thành, số còn thiếu (hoặc số vượt ngưỡng với mục tiêu Giảm bớt) và trạng thái kỳ (`Đang thực hiện`, `Đã đạt`, `Vượt ngưỡng`, `Chưa đạt`).
3. **Quy tắc nghiệp vụ:**
   - **BR-05.1:** Với mục tiêu `Tích cực (At least)`, kỳ được tính là `Đã đạt` khi `tổng giá trị trong kỳ >= giá trị mục tiêu`.
   - **BR-05.2:** Với mục tiêu `Giảm bớt (At most)`, kỳ được tính là `Trong giới hạn` khi `tổng giá trị trong kỳ <= giá trị mục tiêu` và chuyển `Vượt ngưỡng` ngay khi `> giá trị mục tiêu`.
   - **BR-05.3:** Ranh giới kỳ Tuần tuân theo thiết lập `Bắt đầu tuần` (`Thứ Hai` hoặc `Chủ Nhật`); ranh giới kỳ Tháng là ngày `1` đến ngày cuối tháng dương lịch; kỳ Năm là `01/01` đến `31/12` theo múi giờ người dùng.
   - **BR-05.4:** Khi người dùng cập nhật mục tiêu mới cho kỳ hiện tại, tiến độ kỳ hiện tại được tính lại theo ngưỡng mới mà không làm sai lệch trạng thái các kỳ đã chốt trong quá khứ (lưu mốc mục tiêu tại kỳ đã chốt).
4. **Tiêu chí chấp nhận:**
   - **Given** mục tiêu tuần `Chạy bộ 20 km / tuần`, **When** người dùng ghi `6 km` thứ Ba và `14 km` thứ Sáu trong cùng tuần, **Then** tiến độ mục tiêu tuần hiển thị `20 / 20 km` (`100%`) và trạng thái đổi sang `Đã đạt`.
   - **Given** mục tiêu tháng `Đọc 4 cuốn sách / tháng` hoặc năm `Đọc 50 cuốn sách / năm`, **When** người dùng ghi thêm `1 cuốn`, **Then** tiến độ tháng tăng `25%` và tiến độ năm tăng `2%` chính xác.
   - **Given** mục tiêu giảm bớt `Tối đa 2 ly trà sữa / tuần`, **When** người dùng ghi ly thứ 3 trong tuần, **Then** trạng thái mục tiêu chuyển ngay sang `Vượt ngưỡng`.
5. **Quy tắc xác thực dữ liệu:**
   - `period`: Bắt buộc, thuộc tập `{ daily, weekly, monthly, yearly }`.
   - `targetValue`: Bắt buộc, số dương `> 0` và `<= 1,000,000`.
   - `direction`: Bắt buộc, thuộc tập `{ positive, reduce }`.
6. **Các kịch bản lỗi:**
   - Giá trị mục tiêu `<= 0` hoặc để trống -> Chặn lưu và báo lỗi rõ ràng.
   - Kỳ mục tiêu xung đột với ngày kết thúc (nếu có hạn mục tiêu < ngày bắt đầu) -> Báo lỗi ngày không hợp lệ.
7. **Trạng thái trống:**
   - Chưa có mục tiêu nào ở tab Tháng/Năm -> Hiển thị lời nhắc gợi ý đặt mục tiêu dài hạn kèm nút `Tạo mục tiêu`.
8. **Quyền truy cập:** Chỉ chủ sở hữu tài khoản được xem, tạo, chỉnh sửa mục tiêu của mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-03`, `FR-04`, `FR-12`; liên kết chặt chẽ với `FR-06` (phân tích tỷ lệ đạt mục tiêu).

---

#### FR-06: Chuỗi Thói Quen và Phân Tích (Streaks & Analytics) — `[P0 cơ bản | P1 đầy đủ | P2 xuất ảnh]`

1. **Câu chuyện người dùng:** User Story 3 (`US-3`).
2. **Yêu cầu chức năng:**
   - **FR-06.1 (`P0`):** Hệ thống PHẢI tính và hiển thị **Chuỗi hiện tại (Current Streak)** và **Chuỗi dài nhất (Longest Streak)** cho từng thói quen.
   - **FR-06.2 (`P0`):** Hệ thống PHẢI tính và hiển thị **Tỷ lệ hoàn thành (Completion Rate)** theo phần trăm.
   - **FR-06.3 (`P0`/`P1`):** Hệ thống PHẢI cung cấp **Thống kê theo tuần và theo tháng** (cùng tùy chọn xem theo Ngày, Năm và Tất cả ở P1) gồm Tổng số lượng, Trung bình mỗi kỳ và các kỷ lục cá nhân (Kỷ lục ngày/tuần/tháng/năm).
   - **FR-06.4 (`P1`):** Hệ thống PHẢI hiển thị **Lịch sử thói quen** đầy đủ (dạng lịch trực quan theo tháng và dòng thời gian chi tiết) kèm danh sách các chuỗi lịch sử.
   - **FR-06.5 (`P1`):** Hệ thống PHẢI hiển thị **Biểu đồ tiến độ** trực quan (biểu đồ cột theo thời gian cho từng thói quen và báo cáo bản đồ nhiệt tổng hợp cho toàn bộ thói quen; hỗ trợ xuất ảnh báo cáo ở `P2`).
3. **Quy tắc nghiệp vụ:**
   - **BR-06.1 (Quy tắc chuỗi):**
     - Thói quen mục tiêu theo **Ngày** (hằng ngày, các ngày cụ thể trong tuần, mỗi `N` ngày) tính chuỗi theo **số ngày theo lịch liên tiếp đạt mục tiêu** (`N ngày`). Ngày không nằm trong lịch tần suất của thói quen và ngày được đánh dấu `Bỏ qua (Skipped)` **không làm đứt chuỗi** nhưng cũng không cộng thêm `+1` vào chuỗi.
     - Thói quen mục tiêu theo **Tuần** (bao gồm `N ngày mỗi tuần`) tính chuỗi theo **số tuần liên tiếp đạt mục tiêu** (`N tuần`); thói quen mục tiêu theo **Tháng** tính theo **số tháng liên tiếp đạt mục tiêu** (`N tháng`).
     - Trong khi ngày/kỳ hiện tại chưa kết thúc và người dùng chưa hoàn thành, Chuỗi hiện tại vẫn giữ nguyên chuỗi đã đạt tính đến hết ngày/kỳ liền trước (không đặt về `0` sớm giữa kỳ); chỉ về `0` sau khi ngày/kỳ theo lịch trôi qua mà không đạt và không bỏ qua.
     - Thói quen đã lưu trữ (`archived`) bảo toàn lịch sử và `Chuỗi dài nhất`; khi khôi phục (`unarchived`), không đóng băng thời gian lưu trữ nên `Chuỗi hiện tại` bắt đầu lại từ `0` (trừ khi chưa bỏ lỡ ngày/kỳ nào).
   - **BR-06.2 (Quy tắc tỷ lệ hoàn thành):** Mẫu số chỉ tính các ngày/kỳ theo lịch đã trôi qua kể từ `startDate` đến `today` (loại trừ ngày tương lai, ngày trước khi tạo và ngày `Skipped`); nếu mẫu số bằng `0` thì hiển thị `0%` (tuyệt đối không xuất hiện `NaN%`).
   - **BR-06.3:** Khi dữ liệu hoạt động quá khứ được thêm/sửa/xóa, toàn bộ chuỗi, kỷ lục và biểu đồ PHẢI phản ánh đúng trạng thái mới nhất.
   - **BR-06.4 (Ảnh hưởng khi thay đổi múi giờ):** Bản ghi hoạt động giữ nguyên khóa ngày lịch `YYYY-MM-DD` đã ghi nhận (không dịch lệch ngày lịch sử cũ); khi người dùng đổi múi giờ sang vùng đi trước làm `today` nhảy sang ngày kế tiếp, ngày lịch liền trước vẫn giữ cơ chế ân hạn tới hết ngày mới để tránh làm đứt chuỗi bất công trong quá trình di chuyển.
4. **Tiêu chí chấp nhận:**
   - **Given** thói quen chỉ làm T2–T6 đã hoàn thành đủ T2 đến T6 và hôm nay là Chủ Nhật, **When** xem trang Phân tích, **Then** Chuỗi hiện tại vẫn là `5` (không bị đứt vì Thứ Bảy/Chủ Nhật).
   - **Given** người dùng chuyển bộ lọc thống kê từ `Tuần` sang `Tháng`, **When** dữ liệu tải xong, **Then** biểu đồ cột, thẻ Tổng, thẻ Trung bình và Tỷ lệ hoàn thành cập nhật khớp với tổng các `HabitLog` trong tháng đó.
   - **Given** người dùng mở Báo cáo tổng hợp, **When** chọn xem theo Tháng hoặc Năm, **Then** hiển thị lưới tiến độ màu sắc theo đúng màu từng thói quen cùng `% hoàn thành`.
5. **Quy tắc xác thực dữ liệu:**
   - Khoảng thời gian lọc (`timeframe`) phải thuộc `{ day, week, month, year, all }` và mốc thời gian hợp lệ.
6. **Các kịch bản lỗi:**
   - Lỗi tải dữ liệu thống kê/biểu đồ -> Hiển thị thông báo lỗi cục bộ tại khu vực biểu đồ kèm nút `Thử lại`.
7. **Trạng thái trống:**
   - Thói quen chưa có hoạt động nào -> Hiển thị `Chuỗi hiện tại: 0`, `Chuỗi dài nhất: 0 (chưa có chuỗi)`, `Tỷ lệ hoàn thành: 0%` và khung biểu đồ trống kèm gợi ý bắt đầu ghi nhận hôm nay.
8. **Quyền truy cập:** Chỉ chủ sở hữu tài khoản được xem phân tích của chính mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-03`, `FR-04`, `FR-05`, `FR-11` (thống kê lịch sử từ bỏ) và `FR-12` (múi giờ, ngày bắt đầu tuần).

---

#### FR-07: Quản Lý Tác Vụ (Task Management) — `[P0 cơ bản | P1 phân loại, lặp lại, danh sách tùy chỉnh | P2 Smart Input]`

1. **Câu chuyện người dùng:** User Story 4 (`US-4`).
2. **Yêu cầu chức năng:**
   - **FR-07.1 (`P0`):** Hệ thống PHẢI cho phép tạo, chỉnh sửa, xóa và đánh dấu hoàn thành (cũng như bỏ hoàn thành) tác vụ.
   - **FR-07.2 (`P1`):** Hệ thống PHẢI cho phép **phân loại tác vụ** theo danh mục/nhãn và **tạo/quản lý Danh sách tác vụ tùy chỉnh (Custom Lists)** kèm màu sắc/biểu tượng riêng.
   - **FR-07.3 (`P0`):** Hệ thống PHẢI cho phép thiết lập **mức độ ưu tiên** (`Không`, `Thấp`, `Trung bình`, `Cao`).
   - **FR-07.4 (`P0`):** Hệ thống PHẢI cho phép thiết lập **thời hạn (ngày đến hạn và khung giờ tùy chọn)** cùng mô tả chi tiết.
   - **FR-07.5 (`P1`):** Hệ thống PHẢI hỗ trợ **tác vụ lặp lại (Repeating Tasks)** theo chu kỳ (`Hằng ngày`, `Hằng tuần`, `Hằng tháng`, `Hằng năm`, hoặc lặp lại tùy chỉnh mỗi `N` ngày/tuần/tháng hoặc các thứ cụ thể trong tuần kèm điều kiện kết thúc tùy chọn: không giới hạn / đến ngày / sau `N` lần) và trạng thái đóng `Không làm (Won't Do)`.
3. **Quy tắc nghiệp vụ:**
   - **BR-07.1:** Mỗi tài khoản luôn có một danh sách hệ thống `Mặc định` không thể bị xóa; khi xóa một Danh sách tùy chỉnh, tác vụ bên trong được chuyển về danh sách `Mặc định` (hoặc hỏi người dùng xác nhận nếu chọn xóa kèm tác vụ).
   - **BR-07.2:** Khi hoàn thành một tác vụ lặp lại, bản thể hiện tại được lưu ở trạng thái `Hoàn thành` trong lịch sử ngày đó và hệ thống tự động tạo bản thể tiếp theo bám theo **lịch gốc cố định** (nếu hoàn thành trễ qua nhiều chu kỳ, tự nhảy tới mốc hợp lệ kế tiếp `> ngày hoàn thành` để không tạo dồn nhiều bản quá hạn). Với lặp hằng tháng vào ngày `29/30/31` gặp tháng ít ngày hơn, tự động rơi vào ngày cuối cùng của tháng đó.
   - **BR-07.3:** Khi sửa hoặc xóa một tác vụ lặp lại, hệ thống PHẢI hỏi phạm vi áp dụng: `Chỉ tác vụ này` hoặc `Tác vụ này và các lần lặp tiếp theo`.
   - **BR-07.4:** Tác vụ không đặt ngày đến hạn vẫn truy cập được trong chế độ xem `Tất cả công việc` (Inbox/Backlog).
4. **Tiêu chí chấp nhận:**
   - **Given** người dùng mở hộp thoại tạo tác vụ nhanh, **When** nhập tiêu đề, chọn ưu tiên `Cao`, ngày hạn `Hôm nay` và xác nhận, **Then** tác vụ được lưu, hiển thị ngay trên Bảng điều khiển hôm nay và có thể tiếp tục nhập tác vụ tiếp theo nhanh chóng.
   - **Given** tác vụ lặp lại `Hằng ngày` có hạn hôm nay, **When** người dùng đánh dấu hoàn thành, **Then** hôm nay hiển thị đã xong và ngày mai xuất hiện phiên bản kế tiếp chưa hoàn thành.
   - **Given** người dùng tạo danh sách tùy chỉnh `Dự án A` và lọc theo danh sách đó, **When** xem danh sách, **Then** chỉ các tác vụ thuộc `Dự án A` được hiển thị.
5. **Quy tắc xác thực dữ liệu:**
   - `title`: Bắt buộc, `1–200` ký tự sau khi cắt khoảng trắng thừa.
   - `description`: Tùy chọn, tối đa `2,000` ký tự.
   - `priority`: Thuộc `{ none, low, medium, high }`.
   - `dueDate`: Ngày hợp lệ `YYYY-MM-DD` (tùy chọn).
   - `dueTime` / `endTime`: Nếu có `endTime` thì bắt buộc có `dueTime` và `endTime > dueTime`.
   - `repeatRule`: Nếu bật lặp lại thì bắt buộc có `dueDate` làm mốc bắt đầu lặp.
   - `customList.name`: Bắt buộc, `1–40` ký tự, không trùng tên (không phân biệt hoa/thường) trong cùng tài khoản.
6. **Các kịch bản lỗi:**
   - Tiêu đề rỗng -> Vô hiệu hóa nút lưu hoặc hiển thị thông báo yêu cầu nhập tiêu đề.
   - Bật lặp lại nhưng chưa chọn ngày đến hạn -> Báo lỗi yêu cầu chọn ngày bắt đầu lặp.
   - Tạo danh sách tùy chỉnh trùng tên -> Báo lỗi tên danh sách đã tồn tại.
7. **Trạng thái trống:**
   - Không có tác vụ trong danh sách/ngày đang xem -> Hiển thị *"Không có công việc nào"* kèm nút `+ Thêm tác vụ`.
8. **Quyền truy cập:** Chỉ chủ sở hữu tài khoản được tạo, xem, sửa, hoàn thành và xóa tác vụ cũng như danh sách tùy chỉnh của mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-12`; hiển thị trên `FR-02` (Bảng điều khiển) và `FR-08` (Lịch).

---

#### FR-08: Lịch (Calendar) — `[P1]`

1. **Câu chuyện người dùng:** User Story 5 (`US-5`).
2. **Yêu cầu chức năng:**
   - **FR-08.1:** Hệ thống PHẢI hỗ trợ 3 chế độ xem lịch: **Xem theo ngày (Day)**, **Xem theo tuần (Week — lưới 7 ngày theo giờ)** và **Xem theo tháng (Month)**.
   - **FR-08.2:** Hệ thống PHẢI hiển thị đồng bộ cả **thói quen đã lên lịch** (lời nhắc có giờ / thói quen theo lịch ngày) và **tác vụ đã lên lịch** (hàng Cả ngày cho tác vụ không có giờ; khối theo khung giờ cho tác vụ có giờ).
   - **FR-08.3:** Hệ thống PHẢI hỗ trợ chuyển đổi linh hoạt giữa các ngày/tuần/tháng (`Trước`, `Sau`, chọn nhanh tháng/ngày và nút quay về `Hôm nay`), kèm chỉ báo thời gian thực trên lưới giờ của ngày hôm nay.
   - **FR-08.4:** Hệ thống PHẢI hiển thị trực quan **trạng thái hoàn thành** của từng thói quen và tác vụ ngay trên lịch (ví dụ dấu tích, gạch ngang hoặc chỉ báo tỷ lệ ngày trên chế độ Tháng), đồng thời cho phép bấm vào từng mục để xem chi tiết hoặc hoàn thành nhanh.
3. **Quy tắc nghiệp vụ:**
   - **BR-08.1:** Tác vụ có `dueDate` nhưng không có `dueTime` và các thói quen theo lịch ngày không đặt giờ nhắc cụ thể hiển thị ở dải `Cả ngày (All-Day)` trên đỉnh cột ngày; tác vụ có `dueTime` nhưng không có `endTime` hiển thị khối mặc định `30 phút` để dễ quan sát và tương tác.
   - **BR-08.2:** Các sự kiện trùng khung giờ trong cùng một cột ngày PHẢI xếp song song tối đa `2` cột trên di động / `3` cột trên máy tính, phần dư gom thành thẻ `+N khác` có thể bấm mở để không vỡ lưới. Sự kiện kéo dài qua nửa đêm (`23:00–01:00`) được tách nối tiếp trên 2 cột ngày liền kề.
   - **BR-08.3:** Cột đầu tuần ở chế độ Tuần và Tháng tuân theo cài đặt `Bắt đầu tuần` trong `FR-12`.
   - **BR-08.4:** Trên các tuần/tháng tương lai, các lần lặp kế tiếp của tác vụ lặp lại (`FR-07.5`) được hiển thị dưới dạng dự phóng ảo trên Lịch mà không tạo sẵn vô hạn bản ghi thật; bản ghi thật chỉ được lưu khi lần hiện tại hoàn thành hoặc khi người dùng chỉnh sửa riêng một mốc cụ thể.
   - **BR-08.5:** Các mục đã hoàn thành vẫn hiển thị trên Lịch với dấu hiệu phân biệt trực quan (làm mờ, gạch ngang, dấu tích) để dễ đối chiếu, đồng thời cung cấp công tắc lọc nhanh `Ẩn/Hiện mục đã hoàn thành`.
4. **Tiêu chí chấp nhận:**
   - **Given** người dùng có tác vụ cả ngày, tác vụ lúc `14:00–15:00` và lời nhắc thói quen lúc `08:00`, **When** mở Lịch ở chế độ Ngày và Tuần, **Then** cả 3 mục hiển thị đúng vị trí thời gian và đúng màu sắc phân loại.
   - **Given** người dùng chuyển sang chế độ Tháng và bấm vào một ngày cụ thể, **When** tương tác, **Then** thấy tóm tắt trạng thái hoàn thành của các ngày trong tháng và có thể chuyển thẳng sang chi tiết ngày đó hoặc tạo tác vụ mới cho ngày đó.
5. **Quy tắc xác thực dữ liệu:**
   - Chế độ xem thuộc `{ day, week, month }`; ngày neo hợp lệ `YYYY-MM-DD`.
6. **Các kịch bản lỗi:**
   - Lỗi tải lịch của khoảng thời gian đang xem -> Hiển thị thông báo lỗi và nút `Thử lại` mà không làm mất chế độ xem hiện tại.
7. **Trạng thái trống:**
   - Khoảng thời gian đang xem không có tác vụ hay lời nhắc nào -> Hiển thị lưới lịch sạch kèm gợi ý bấm `+` để lên lịch công việc.
8. **Quyền truy cập:** Chỉ chủ sở hữu tài khoản được xem và thao tác lịch của mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-03` (lịch & lời nhắc thói quen), `FR-04` (trạng thái hoàn thành thói quen), `FR-07` (tác vụ), `FR-12` (múi giờ, ngày bắt đầu tuần).

---

#### FR-09: Nhật Ký (Journal) — `[P1 lõi | P2 ảnh & ghi âm]`

1. **Câu chuyện người dùng:** User Story 6 (`US-6`).
2. **Yêu cầu chức năng:**
   - **FR-09.1 (`P1`):** Hệ thống PHẢI cho phép tạo, chỉnh sửa và xóa các mục nhật ký cá nhân hỗ trợ định dạng văn bản cơ bản (in đậm, nghiêng, gạch chân, danh sách dấu chấm, danh sách kiểm tra, liên kết an toàn).
   - **FR-09.2 (`P1`):** Hệ thống PHẢI cho phép **liên kết mục nhật ký với một hoặc nhiều thói quen** (hoặc tạo ghi chú trực tiếp từ lượt ghi hoạt động thói quen), hiển thị thẻ màu tên thói quen và lượng tiến độ gắn kèm.
   - **FR-09.3 (`P1`):** Hệ thống PHẢI hỗ trợ **tìm kiếm** toàn văn theo nội dung và **lọc** mục nhật ký theo thói quen liên kết, nhãn (labels), loại mục (ghi chú tự do / hoạt động) và khoảng thời gian.
   - **FR-09.4 (`P1`):** Hệ thống PHẢI cho phép **đánh dấu (bookmark / bỏ bookmark)** các mục nhật ký quan trọng và bật bộ lọc nhanh chỉ xem các mục đã đánh dấu.
3. **Quy tắc nghiệp vụ:**
   - **BR-09.1:** Không tạo mục nhật ký rỗng nếu người dùng mở trình soạn thảo nhưng thoát ra mà chưa nhập nội dung.
   - **BR-09.2:** Mọi nội dung định dạng văn bản và liên kết PHẢI được làm sạch (sanitize) để loại bỏ mã độc chèn kịch bản trước khi lưu và hiển thị.
   - **BR-09.3:** Khi xóa một thói quen đã được liên kết, các mục nhật ký liên quan PHẢI được giữ lại nguyên vẹn nội dung (chuyển thẻ liên kết sang tên lưu trữ).
   - **BR-09.4:** Danh sách nhật ký sắp xếp mặc định từ mới nhất đến cũ nhất và hỗ trợ phân trang khi số lượng lớn.
4. **Tiêu chí chấp nhận:**
   - **Given** người dùng soạn bài nhật ký mới, liên kết với thói quen `Thiền` và bấm Lưu, **Then** mục nhật ký hiển thị trên dòng thời gian kèm dấu thời gian và huy hiệu màu `Thiền`.
   - **Given** có 5 bài nhật ký trong đó 2 bài được đánh dấu bookmark và 1 bài chứa từ khóa `"tập trung"`, **When** bật lọc Bookmark và gõ `"tập trung"`, **Then** chỉ trả về đúng bài thỏa mãn cả hai điều kiện.
   - **Given** người dùng sửa hoặc xóa một mục nhật ký (sau bước xác nhận xóa), **When** hoàn tất, **Then** dòng thời gian cập nhật ngay lập tức.
5. **Quy tắc xác thực dữ liệu:**
   - `content`: Bắt buộc có ít nhất `1` ký tự văn bản hiển thị (sau khi loại bỏ khoảng trắng thuần), độ dài tối đa `20,000` ký tự.
   - `linkedHabitIds`: Mọi ID thói quen liên kết phải tồn tại và thuộc quyền sở hữu của người dùng hiện tại.
   - `labels`: Tên nhãn `1–30` ký tự.
6. **Các kịch bản lỗi:**
   - Lưu bài nhật ký trống -> Hiển thị thông báo yêu cầu nhập nội dung.
   - Dán liên kết không hợp lệ (ví dụ giao thức không an toàn) -> Từ chối chèn liên kết và thông báo định dạng URL không hợp lệ.
   - Mất kết nối khi đang lưu -> Giữ nguyên bản nháp trong trình soạn thảo để người dùng không mất bài viết và cho phép lưu lại.
7. **Trạng thái trống:**
   - Chưa có mục nhật ký nào -> Hiển thị *"Không có ghi chú hoặc hoạt động — Bấm nút + để viết mục đầu tiên"*.
   - Không có kết quả khớp tìm kiếm/bộ lọc -> Hiển thị *"Không tìm thấy mục nhật ký phù hợp"* kèm nút `Xóa bộ lọc`.
8. **Quyền truy cập:** Riêng tư tuyệt đối; chỉ chủ sở hữu tài khoản được tạo, đọc, tìm kiếm, sửa, đánh dấu và xóa nhật ký của chính mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-03`, `FR-04` (tùy chọn liên kết thói quen/hoạt động), `FR-12` (múi giờ hiển thị thời gian).

---

#### FR-10: Bộ Đếm Thời Gian (Timer) — `[P1]`

1. **Câu chuyện người dùng:** User Story 7 (`US-7`).
2. **Yêu cầu chức năng:**
   - **FR-10.1:** Hệ thống PHẢI cung cấp **Đồng hồ bấm giờ (Stopwatch)** hỗ trợ Bắt đầu, Tạm dừng, Tiếp tục, ghi nhận Vòng (Lap) và Dừng/Kết thúc phiên.
   - **FR-10.2:** Hệ thống PHẢI cung cấp **Đồng hồ đếm ngược (Countdown)** cho phép đặt `giờ : phút : giây`, hiển thị vòng tiến độ trực quan, hỗ trợ Tạm dừng/Tiếp tục/Dừng, ghi nhận nhật ký mốc `Bắt đầu / Tạm dừng / Tiếp tục` và tùy chọn thông báo khi hoàn tất.
   - **FR-10.3:** Hệ thống PHẢI cho phép **gắn bộ đếm thời gian vào một thói quen** (hoặc chạy tự do không gắn thói quen), đồng thời đổi màu thanh tiêu đề theo màu thói quen đang tập trung.
   - **FR-10.4:** Hệ thống PHẢI **ghi lại các phiên đã hoàn thành** (chế độ, thời lượng thực tế, thời điểm bắt đầu/kết thúc, thói quen gắn kèm) và tự động cộng tiến độ tương ứng vào `FR-04` khi phiên gắn với một thói quen.
3. **Quy tắc nghiệp vụ:**
   - **BR-10.1:** Thời lượng phiên PHẢI được tính theo mốc thời gian hệ thống thực tế (không cộng dồn bằng bộ đếm chu kỳ ngắn) để đảm bảo chính xác tuyệt đối ngay cả khi người dùng chuyển tab hoặc khóa màn hình.
   - **BR-10.2:** Khi kết thúc phiên gắn với thói quen có đơn vị thời gian (`giây`, `phút`, `giờ`), hệ thống quy đổi chính xác sang đơn vị của thói quen (ví dụ `15 phút` = `0.25 giờ`); nếu thói quen dùng đơn vị phi thời gian (ví dụ `lần`), hệ thống hỏi người dùng có muốn ghi `+1 lần` kèm phiên thời gian hay chỉ lưu phiên.
   - **BR-10.3:** Phiên có thời lượng thực tế `< 1 giây` không được ghi vào lịch sử hoàn thành.
   - **BR-10.4:** Khi đang chạy bộ đếm, người dùng vẫn có thể xem các màn hình khác trong ứng dụng mà không làm mất phiên đang chạy (hiển thị chỉ báo bộ đếm đang chạy trên thanh trên cùng).
4. **Tiêu chí chấp nhận:**
   - **Given** chọn Đếm ngược `00:10:00` gắn thói quen `Thiền (phút)`, **When** chạy hết `10 phút`, **Then** hiển thị thông báo hoàn tất, lưu 1 `TimerSession` (`10 phút`) và tự động tạo 1 `HabitLog` `+10 phút` cho `Thiền` hôm nay.
   - **Given** đang chạy Đồng hồ bấm giờ được `2 phút`, **When** bấm `Tạm dừng` trong `1 phút`, rồi `Tiếp tục` thêm `3 phút` và `Dừng & Lưu`, **Then** tổng thời lượng phiên được ghi nhận chính xác là `5 phút` (không tính `1 phút` tạm dừng).
5. **Quy tắc xác thực dữ liệu:**
   - Thời lượng đặt Đếm ngược: `giờ` (`0–23`), `phút` (`0–59`), `giây` (`0–59`), tổng thời lượng `>= 1 giây`.
   - `focusHabitId` (nếu có): Phải là thói quen đang hoạt động (không bị lưu trữ) thuộc người dùng hiện tại.
6. **Các kịch bản lỗi:**
   - Bấm Bắt đầu Đếm ngược khi thời lượng là `00:00:00` -> Chặn bắt đầu và thông báo *"Vui lòng đặt thời gian lớn hơn 0"*.
   - Người dùng đổi thói quen gắn kèm khi đồng hồ đang chạy -> Khóa chọn hoặc yêu cầu xác nhận dừng phiên hiện tại trước khi đổi.
   - Trình duyệt từ chối quyền thông báo khi bật `Thông báo hoàn tất` -> Thông báo rõ trạng thái quyền bị chặn và vẫn hiển thị thông báo trực tiếp trong ứng dụng khi hết giờ.
7. **Trạng thái trống:**
   - Chưa có lịch sử phiên tập trung nào -> Hiển thị *"Chưa có phiên tập trung nào được ghi lại"* kèm gợi ý chọn thói quen và bấm Bắt đầu.
8. **Quyền truy cập:** Chỉ chủ sở hữu tài khoản được chạy, xem và lưu phiên tập trung cho các thói quen của chính mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-03`, `FR-04` (tự động ghi tiến độ), `FR-12` (tùy chọn thông báo).

---

#### FR-11: Theo Dõi Từ Bỏ Thói Quen / Hành Vi (Quit Tracker) — `[P1]`

1. **Câu chuyện người dùng:** User Story 8 (`US-8`).
2. **Yêu cầu chức năng:**
   - **FR-11.1:** Hệ thống PHẢI cho phép thiết lập một mục tiêu từ bỏ thói quen/hành vi xấu (tên, màu sắc, biểu tượng, lý do/mô tả tùy chọn, chọn từ gợi ý hoặc tùy chỉnh).
   - **FR-11.2:** Hệ thống PHẢI cho phép ghi lại **ngày và giờ bắt đầu từ bỏ** (mặc định là thời điểm hiện tại hoặc một thời điểm trong quá khứ nếu người dùng đã bắt đầu bỏ từ trước).
   - **FR-11.3:** Hệ thống PHẢI tính toán và hiển thị **khoảng thời gian đã trôi qua** theo thời gian thực (`ngày, giờ, phút, giây`).
   - **FR-11.4:** Hệ thống PHẢI hiển thị **các cột mốc quan trọng** (14 cột mốc tiêu chuẩn: `1 ngày`, `2 ngày`, `3 ngày`, `1 tuần`, `2 tuần`, `3 tuần`, `1 tháng`, `2 tháng`, `3 tháng`, `6 tháng`, `1 năm`, `2 năm`, `3 năm`, `4 năm`), chỉ rõ các mốc đã đạt, mốc kế tiếp và phần trăm tiến tới mốc kế tiếp, kèm tùy chọn bật/tắt thông báo đạt cột mốc.
   - **FR-11.5:** Hệ thống PHẢI cho phép **ghi lại các lần tái phạm (relapse / reset)** kèm thời điểm và ghi chú nguyên nhân tùy chọn, đặt lại đồng hồ bắt đầu chuỗi mới mà **KHÔNG làm mất dữ liệu lịch sử** của các chuỗi kiêng trước đó.
3. **Quy tắc nghiệp vụ:**
   - **BR-11.1:** Thời gian đã trôi qua được tính liên tục từ mốc UTC `quitStartAt` đến thời điểm hiện tại (trừ tổng thời gian tạm dừng nếu hỗ trợ tạm dừng), bảo đảm không bị lệch khi đổi múi giờ.
   - **BR-11.2:** Thao tác ghi nhận tái phạm (`Đặt lại`) BẮT BUỘC có bước xác nhận 2 lớp (modal xác nhận) để tránh chạm nhầm làm mất chuỗi nhiều ngày/tháng.
   - **BR-11.3:** Mỗi lần tái phạm PHẢI lưu một bản ghi `QuitResetRecord` bất biến ghi lại: thời điểm bắt đầu chuỗi cũ, thời điểm tái phạm, tổng thời lượng chuỗi cũ và ghi chú — phục vụ tính Chuỗi dài nhất và tổng số lần thử trong `FR-06`.
   - **BR-11.4:** Khi thời gian trôi qua vượt cột mốc `4 năm`, hệ thống tự động tiếp tục theo mốc từng năm kế tiếp (`5 năm`, `6 năm`...) thay vì dừng tính.
4. **Tiêu chí chấp nhận:**
   - **Given** tạo mục tiêu `Bỏ hút thuốc` với ngày bắt đầu cách đây `48 giờ 5 phút`, **When** mở chi tiết mục tiêu, **Then** đồng hồ hiển thị `2 ngày, 0 giờ, 5 phút...` tăng từng giây, đánh dấu đã đạt `1 ngày` và `2 ngày`, thanh tiến độ hướng về cột mốc `3 ngày`.
   - **Given** đang ở chuỗi `10 ngày` và người dùng xác nhận ghi nhận tái phạm kèm ghi chú `"Áp lực công việc"`, **When** hoàn tất, **Then** đồng hồ đặt lại từ `0 giây`, bảng lịch sử hiển thị bản ghi chuỗi cũ `10 ngày` kèm ghi chú, và kỷ lục chuỗi dài nhất vẫn là `10 ngày`.
5. **Quy tắc xác thực dữ liệu:**
   - `name`: Bắt buộc, `1–80` ký tự.
   - `quitStartAt`: Bắt buộc, thời điểm hợp lệ `<= thời điểm hiện tại` (không cho đặt tương lai).
   - `relapseAt`: Bắt buộc khi ghi tái phạm, thỏa `quitStartAt <= relapseAt <= thời điểm hiện tại`.
   - `relapseNote`: Tùy chọn, tối đa `500` ký tự.
6. **Các kịch bản lỗi:**
   - Chọn ngày bắt đầu từ bỏ ở tương lai -> Chặn lưu và báo *"Thời điểm bắt đầu từ bỏ không thể ở tương lai"*.
   - Thời điểm tái phạm nhỏ hơn thời điểm bắt đầu chuỗi hiện tại -> Báo lỗi mốc thời gian không hợp lệ.
7. **Trạng thái trống:**
   - Chưa có mục tiêu từ bỏ nào -> Hiển thị danh sách gợi ý phổ biến (Bỏ hút thuốc, Bỏ cà phê, Bỏ mạng xã hội, Bỏ đồ ngọt...) kèm nút tạo mới.
   - Chưa có lần tái phạm nào trong lịch sử -> Hiển thị *"Tuyệt vời! Bạn chưa ghi nhận lần tái phạm nào"*.
8. **Quyền truy cập:** Riêng tư tuyệt đối; chỉ chủ sở hữu tài khoản được xem, tạo, chỉnh sửa và ghi nhận tái phạm cho mục tiêu từ bỏ của chính mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`, `FR-12` (múi giờ, thông báo); hiển thị trên `FR-02` (nhóm Thói quen khác), thống kê trên `FR-06`, và có thể gắn ghi chú sang `FR-09`.

---

#### FR-12: Cài Đặt (Settings) — `[P0 hồ sơ/chủ đề/múi giờ/tài khoản cơ bản | P1 thông báo]`

1. **Câu chuyện người dùng:** User Story 9 (`US-9`).
2. **Yêu cầu chức năng:**
   - **FR-12.1 (`P0`):** **Hồ sơ người dùng** — xem và cập nhật tên hiển thị, ảnh đại diện (tùy chọn) và xem email tài khoản.
   - **FR-12.2 (`P0`):** **Tùy chọn giao diện (Chủ đề)** — chuyển đổi giữa `Hệ thống (System)`, `Sáng (Light)` và `Tối (Dark)` với hiệu lực tức thì; tùy chọn ngày `Bắt đầu tuần` (`Thứ Hai` / `Chủ Nhật`).
   - **FR-12.3 (`P1`):** **Tùy chọn thông báo** — bật/tắt thông báo chung, thông báo lời nhắc thói quen/tác vụ, thông báo cột mốc từ bỏ và thông báo hoàn tất bộ đếm thời gian, kèm chỉ báo trạng thái quyền thông báo của trình duyệt.
   - **FR-12.4 (`P0`):** **Múi giờ (Timezone)** — tự động nhận diện múi giờ ban đầu và cho phép người dùng chọn thủ công từ danh sách múi giờ chuẩn IANA (ví dụ `Asia/Ho_Chi_Minh`, `UTC`, `America/New_York`).
   - **FR-12.5 (`P0`/`P1`):** **Cài đặt tài khoản** — đổi mật khẩu (yêu cầu nhập mật khẩu hiện tại), đăng xuất, xuất bản sao lưu dữ liệu cá nhân (`P2`), và xóa tài khoản vĩnh viễn (yêu cầu xác nhận lại mật khẩu / xác nhận 2 bước).
3. **Quy tắc nghiệp vụ:**
   - **BR-12.1:** Mọi thay đổi chủ đề, bắt đầu tuần, múi giờ và thông báo PHẢI được lưu bền vững gắn với tài khoản và áp dụng ngay lập tức không gây nháy sai chủ đề khi tải lại trang.
   - **BR-12.2:** Đổi mật khẩu yêu cầu xác minh mật khẩu hiện tại chính xác và mật khẩu mới khác mật khẩu cũ.
   - **BR-12.3:** Xóa tài khoản là thao tác hủy diệt không thể hoàn tác, PHẢI có hộp thoại cảnh báo rõ phạm vi dữ liệu bị xóa và bước xác nhận rõ ràng trước khi thực thi.
4. **Tiêu chí chấp nhận:**
   - **Given** người dùng đổi Chủ đề sang `Tối` và Ngày bắt đầu tuần sang `Chủ Nhật`, **When** tải lại trình duyệt và mở Lịch tuần, **Then** giao diện vẫn ở Chế độ Tối và cột đầu tiên của Lịch là `Chủ Nhật`.
   - **Given** người dùng nhập đúng mật khẩu hiện tại và mật khẩu mới hợp lệ, **When** xác nhận đổi mật khẩu, **Then** hệ thống thông báo thành công và chỉ chấp nhận mật khẩu mới cho lần đăng nhập tiếp theo.
   - **Given** người dùng thay đổi Múi giờ từ `UTC` sang `Asia/Ho_Chi_Minh`, **When** lưu, **Then** giờ nhắc nhở và ranh giới ngày `Hôm nay` trên toàn ứng dụng cập nhật theo `Asia/Ho_Chi_Minh`.
5. **Quy tắc xác thực dữ liệu:**
   - `displayName`: `1–80` ký tự sau khi cắt khoảng trắng.
   - `theme`: Thuộc `{ system, light, dark }`.
   - `weekStartsOn`: Thuộc `{ monday, sunday }`.
   - `timezone`: Phải là mã múi giờ IANA hợp lệ.
   - `newPassword`: Đạt tiêu chuẩn mật khẩu như `FR-01` và khác `currentPassword`.
6. **Các kịch bản lỗi:**
   - Mật khẩu hiện tại không đúng khi đổi mật khẩu hoặc xóa tài khoản -> Từ chối thao tác và thông báo *"Mật khẩu hiện tại không chính xác"*.
   - Lỗi lưu cài đặt do mất kết nối -> Khôi phục giá trị hiển thị về trạng thái đã lưu gần nhất và thông báo lỗi.
7. **Trạng thái trống:**
   - Không có trạng thái trống hoàn toàn vì mọi cài đặt luôn có giá trị mặc định hợp lệ ngay khi tạo tài khoản.
8. **Quyền truy cập:** Chỉ người dùng đã xác thực mới được xem và thay đổi cài đặt của chính tài khoản mình.
9. **Sự phụ thuộc:** Phụ thuộc `FR-01`; cung cấp cấu hình toàn cục cho toàn bộ `FR-02` đến `FR-11`.

---

### Non-Functional Requirements (Yêu Cầu Phi Chức Năng)

- **NFR-01 — Thiết kế thích ứng (Responsive Design):** Mọi màn hình, hộp thoại và biểu mẫu PHẢI hoạt động đầy đủ chức năng, không tràn ngang ngoài ý muốn trên 3 nhóm kích thước màn hình chuẩn:
  - **Di động (`< 768px`, chuẩn `390×844`):** Thanh điều hướng đáy 4 tab (Bottom Tab Bar), Bảng điều khiển 1 cột, dải ngày 7 ngày, Lịch chuyển nhanh Ngày/Tuần/Tháng (mặc định Ngày hoặc 3 ngày để tránh cắt chữ).
  - **Máy tính bảng (`768px–1023px`, chuẩn `768×1024`):** Thanh điều hướng dọc bên trái (`~72–80px`), Bảng điều khiển 1 cột ở hướng dọc và 2 cột ở hướng ngang.
  - **Máy tính (`>= 1024px`, chuẩn `1440×900`–`1920px+`):** Thanh điều hướng dọc bên trái kèm công tắc chuyển nhanh Sáng/Tối, vùng nội dung trung tâm tối đa `960px`, Bảng điều khiển 2 cột và dải ngày mở rộng.
- **NFR-02 — Giao diện dễ tiếp cận (Accessible UI):** Đạt chuẩn tương phản màu tối thiểu `4.5:1` cho văn bản thường và `3:1` cho thành phần tương tác ở cả Chế độ Sáng và Chế độ Tối (bao gồm tự động đảo màu chữ trên huy hiệu thói quen); hỗ trợ điều hướng hoàn toàn bằng bàn phím (`Tab`, `Enter`, `Escape`) và nhãn tiếp cận rõ ràng cho mọi nút chỉ có biểu tượng; vùng chạm trên di động tối thiểu `44×44px`.
- **NFR-03 — Xác thực & Bảo mật dữ liệu:** Bảo vệ mật khẩu bằng cơ chế băm kháng dò tìm hiện đại, truyền tải dữ liệu qua kết nối mã hóa, bảo vệ phiên chống chiếm đoạt, kiểm tra quyền sở hữu tài nguyên cho mọi thao tác đọc/ghi, làm sạch đầu vào chống chèn mã độc (đặc biệt trên Nhật ký Rich Text) và giới hạn tần suất truy cập trên các thao tác nhạy cảm (đăng nhập, đăng ký, khôi phục mật khẩu).
- **NFR-04 — Lưu trữ dữ liệu đáng tin cậy:** Dữ liệu người dùng PHẢI được lưu bền vững, đảm bảo tính toàn vẹn quan hệ và nguyên tử cho các thao tác liên kết nhiều thực thể (ví dụ lưu phiên Timer + cộng hoạt động thói quen; ghi tái phạm Quit + đặt lại đồng hồ; hoàn thành tác vụ lặp + tạo bản thể kế tiếp), không làm mất dữ liệu khi tải lại trang hoặc đóng trình duyệt.
- **NFR-05 — Phản hồi dịch vụ nhất quán:** Toàn bộ giao tiếp giữa giao diện và dịch vụ dữ liệu PHẢI tuân theo một định dạng phản hồi thống nhất cho cả trạng thái thành công, dữ liệu phân trang và lỗi (gồm mã lỗi chuẩn, thông điệp an toàn cho người dùng và chi tiết trường bị sai).
- **NFR-06 — Kiến trúc mô-đun dễ bảo trì:** Tách biệt rõ ràng giữa giao diện, điều phối ứng dụng, logic nghiệp vụ thuần (tính chuỗi, mục tiêu, cột mốc, lịch lặp) và lưu trữ dữ liệu; mọi thành phần giao diện sử dụng nhất quán hệ thống Design Tokens từ `research/design-system.md`.
- **NFR-07 — Hiệu năng tốt:** Giao diện tải tương tác lần đầu dưới `2.5 giây` trong điều kiện mạng di động tiêu chuẩn; phản hồi thao tác cốt lõi (điểm danh thói quen, tích tác vụ, chuyển ngày) dưới `100 mili-giây` về mặt cảm nhận; danh sách lớn (nhật ký, lịch sử hoạt động, tất cả công việc) có phân trang để giữ mượt mà ngay cả khi người dùng có nhiều năm dữ liệu; bộ đếm thời gian thực không gây giật lag phần còn lại của giao diện.
- **NFR-08 — Khả năng kiểm thử tự động:** Toàn bộ 12 mô-đun và các quy tắc nghiệp vụ trọng yếu PHẢI được thiết kế để kiểm thử tự động ở cả cấp đơn vị (logic thuần), tích hợp (dữ liệu & luồng liên mô-đun) và toàn trình trên trình duyệt (Desktop & Mobile).

---

### Key Entities *(include if feature involves data)*

- **UserAccount (Tài khoản người dùng):** Đại diện cho người dùng đã đăng ký; thuộc tính chính gồm định danh duy nhất, email chuẩn hóa, tên hiển thị, ảnh đại diện, thông tin xác thực an toàn và ngày tạo. Quan hệ `1-1` với `UserSettings` và `1-N` với mọi thực thể dữ liệu cá nhân.
- **UserSettings (Cài đặt người dùng):** Lưu tùy chọn cá nhân hóa (`theme`, `weekStartsOn`, `timezone`, các cờ `notifications`, chế độ Timer mặc định).
- **CustomList (Danh sách tùy chỉnh):** Nhóm phân loại do người dùng tạo (và 1 danh sách `Mặc định`), gồm tên, biểu tượng, màu sắc, thứ tự sắp xếp; liên kết `1-N` với `Task` và `Habit`.
- **Habit (Thói quen):** Định nghĩa thói quen cần theo dõi; gồm tên, mô tả, danh mục, biểu tượng, màu sắc, loại theo dõi (`boolean`, `count`, `quit`), hướng mục tiêu (`positive`, `reduce`), giá trị mục tiêu, đơn vị, bước tăng, kỳ mục tiêu (`daily`, `weekly`, `monthly`, `yearly`), tần suất lịch, ngày bắt đầu, trạng thái lưu trữ (`archivedAt`) và thời điểm bắt đầu từ bỏ (`quitStartAt` nếu là Quit).
- **HabitReminder (Lời nhắc thói quen):** Lịch nhắc gắn với `Habit`; gồm giờ nhắc (`HH:mm`), các thứ áp dụng và trạng thái bật/tắt.
- **HabitLog (Mục hoạt động thói quen):** Một lần ghi nhận tiến độ hoặc đánh dấu bỏ qua gắn với `Habit`; gồm ngày lịch (`YYYY-MM-DD`), thời điểm thực hiện (UTC), giá trị số liệu, trạng thái (`logged`, `skipped`), nguồn ghi (`manual`, `quick`, `timer`) và ghi chú tùy chọn.
- **Goal (Mục tiêu kỳ hạn):** Biểu diễn mục tiêu theo kỳ (`daily`, `weekly`, `monthly`, `yearly`) và ảnh chụp ngưỡng mục tiêu của từng kỳ đã chốt để bảo toàn lịch sử phân tích khi người dùng thay đổi mục tiêu sau này.
- **Task (Tác vụ):** Công việc cần làm; gồm tiêu đề, mô tả, danh mục, màu sắc, danh sách (`CustomList`), mức ưu tiên, ngày đến hạn, giờ bắt đầu/kết thúc, quy tắc lặp lại, trạng thái (`pending`, `completed`, `wont_do`), thời điểm hoàn thành và mã chuỗi lặp (nếu lặp).
- **JournalEntry (Mục nhật ký):** Bài viết nhật ký cá nhân; gồm nội dung định dạng đã làm sạch, văn bản thuần phục vụ tìm kiếm, dấu thời gian, trạng thái đánh dấu (`isBookmarked`), danh sách nhãn (`JournalLabel`) và liên kết `0-N` tới `Habit` (kèm tên lưu trữ phòng khi thói quen bị xóa).
- **TimerSession (Phiên đếm thời gian):** Bản ghi phiên tập trung đã hoàn thành; gồm chế độ (`stopwatch`, `countdown`), thói quen gắn kèm (`0-1` `Habit`), thời lượng mục tiêu, thời lượng thực tế, nhật ký sự kiện (`start`, `pause`, `resume`, `lap`, `stop`) và liên kết tới `HabitLog` được tạo tự động (nếu có).
- **QuitResetRecord (Bản ghi tái phạm từ bỏ):** Lịch sử một lần tái phạm của mục tiêu từ bỏ (`Habit` loại `quit`); gồm thời điểm bắt đầu chuỗi cũ, thời điểm tái phạm, tổng thời lượng đã duy trì và ghi chú nguyên nhân.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001 (Tốc độ bắt đầu sử dụng):** 95% người dùng mới có thể hoàn tất đăng ký tài khoản, tạo thói quen đầu tiên và tạo tác vụ đầu tiên trong dưới `3 phút`.
- **SC-002 (Tốc độ tương tác hằng ngày):** Người dùng hoàn tất việc điểm danh một thói quen hoặc đánh dấu hoàn thành một tác vụ trên Bảng điều khiển trong tối đa `2` thao tác chạm/bấm với phản hồi giao diện cảm nhận tức thì (`< 100ms`).
- **SC-003 (Độ chính xác phân tích):** 100% phép tính Chuỗi hiện tại, Chuỗi dài nhất, Tỷ lệ hoàn thành, Mục tiêu ngày/tuần/tháng/năm và Cột mốc từ bỏ cho kết quả khớp tuyệt đối với dữ liệu gốc trong toàn bộ kịch bản kiểm thử biên (bao gồm `Skip`, lịch ngày cụ thể, chấm bù quá khứ, năm nhuận và đổi múi giờ).
- **SC-004 (Độ tin cậy dữ liệu):** 0% thất thoát hoặc sai lệch dữ liệu khi thực hiện các thao tác liên mô-đun (kết thúc Timer gắn thói quen, ghi nhận tái phạm Quit Tracker, hoàn thành tác vụ lặp lại, xóa thói quen có liên kết nhật ký).
- **SC-005 (Khả năng tìm kiếm & truy xuất):** 95% truy vấn tìm kiếm/lọc trên Nhật ký, Danh sách công việc và Phân tích trả về kết quả hiển thị trong dưới `1 giây` với tập dữ liệu tới `1,000` bản ghi/người dùng.
- **SC-006 (Trải nghiệm đa thiết bị & tiếp cận):** 100% các hành trình người dùng cốt lõi (US-1 đến US-9) hoàn thành không lỗi hiển thị trên cả viewport di động (`390×844`) và máy tính (`1440×900`) ở cả Chế độ Sáng lẫn Chế độ Tối, đạt chuẩn tương phản WCAG 2.1 AA.
- **SC-007 (Độ chính xác bộ đếm thời gian):** Sai số thời lượng hiển thị và lưu trữ của Bộ đếm thời gian (`FR-10`) và Bộ đếm từ bỏ (`FR-11`) không vượt quá `±1 giây` sau `60 phút` hoạt động liên tục kể cả khi người dùng chuyển sang tab khác.
- **SC-008 (Bảo mật truy cập):** 100% các kiểm thử truy cập trái phép (chưa đăng nhập hoặc dùng tài khoản A truy cập tài nguyên của tài khoản B) bị từ chối nhất quán trên mọi mô-đun.

---

## Assumptions

Các mặc định hợp lý sau được áp dụng dựa trên bộ tài liệu nghiên cứu `research/` và Điều lệ dự án khi yêu cầu chưa quy định chi tiết riêng:

1. **Ngôn ngữ giao diện ban đầu:** Mặc định hỗ trợ tiếng Việt đầy đủ (nhất quán với ảnh chụp khảo sát `app.hellohabit.com` và tài liệu đặc tả), kiến trúc sẵn sàng mở rộng song ngữ Việt/Anh.
2. **Nhóm tính năng Mobile Native nằm ngoài phạm vi Web:** Đồng bộ Apple Health / Health Connect và Home Screen Widgets của iOS/Android là tính năng native-only nên không nằm trong phạm vi ứng dụng web này (chi tiết tại `research/assumptions.md`, `ASM-004`, `ASM-005`).
3. **Thông báo trên nền tảng Web:** Lời nhắc thói quen, cột mốc từ bỏ và hoàn tất bộ đếm giờ hoạt động qua thông báo trong ứng dụng và quyền Thông báo trình duyệt (khi người dùng cấp phép); đẩy thông báo nền khi đóng hẳn trình duyệt là mở rộng ở P2 (`ASM-006`).
4. **Hành vi tác vụ quá hạn trên Bảng điều khiển:** Tác vụ có ngày đến hạn trong quá khứ nhưng chưa hoàn thành vẫn hiển thị nổi bật trên Bảng điều khiển `Hôm nay` kèm nhãn quá hạn để tránh bị bỏ sót (`ASM-007`).
5. **Chính sách bảo toàn Nhật ký:** Xóa một thói quen KHÔNG xóa các bài Nhật ký đã liên kết với thói quen đó (`ASM-012`).
6. **Cột mốc từ bỏ chuẩn:** Sử dụng bộ 14 cột mốc tiêu chuẩn đã xác minh trực tiếp từ HelloHabit (`1 ngày` -> `4 năm`) và mở rộng theo từng năm sau mốc 4 năm.
7. **Không tạo trang marketing tách rời trong MVP:** Phạm vi đặc tả này tập trung vào ứng dụng web chính; trang đích tiếp thị công khai (giống `hellohabit.com`) là hạng mục tùy chọn ngoài phạm vi lõi.

---

## Câu Hỏi Chưa Được Giải Quyết (Open Questions)

Toàn bộ các điểm chưa rõ ràng trọng yếu về phạm vi và quy tắc nghiệp vụ cho `P0–P1` đã được giải quyết hoàn toàn trong phiên làm rõ `2026-12-23` (xem mục `## Clarifications` ở đầu tài liệu).

*(Các hạng mục mở rộng nâng cao như Smart Input ngôn ngữ tự nhiên, đồng bộ lịch ngoài 2 chiều, đính kèm ảnh/ghi âm trong Nhật ký và xuất ảnh Báo cáo được xếp rõ vào phạm vi `P2` và sẽ được đặc tả chi tiết khi triển khai giai đoạn `P2`.)*
