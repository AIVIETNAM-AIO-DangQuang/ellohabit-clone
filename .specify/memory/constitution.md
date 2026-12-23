<!--
Sync Impact Report (Temporary review note — remove before committing if desired)
- Version change: unratified template -> 1.0.0 (MAJOR/Initial Ratification)
- Ratified: 2026-12-23 | Last Amended: 2026-12-23
- Modified/Adopted Principles:
  - [PRINCIPLE_1_NAME] -> I. Nguyên Tắc Sản Phẩm (Product Principles)
  - [PRINCIPLE_2_NAME] -> II. Nguyên Tắc Kiến Trúc (Architecture Principles)
  - [PRINCIPLE_3_NAME] -> III. Chất Lượng Mã Nguồn (Code Quality)
  - [PRINCIPLE_4_NAME] -> IV. Tiêu Chuẩn Frontend (Frontend Standards)
  - [PRINCIPLE_5_NAME] -> V. Tiêu Chuẩn Backend (Backend Standards)
  - Added -> VI. Tiêu Chuẩn Kiểm Thử (Testing Standards)
- Added Sections:
  - Bảo Mật & Hiệu Năng (Security & Performance Standards) — Principles VII & VIII
  - Tài Liệu & Quy Trình Phát Triển (Documentation & Development Workflow) — Principles IX & X
- Removed Sections: None
- Template Compatibility Check:
  - `.specify/templates/plan-template.md` (Constitution Check gate reads this file at runtime — compatible, no edit required)
  - `.specify/templates/spec-template.md` (User Scenarios, Requirements, Edge Cases align with Principles I, VI, X — compatible, no edit required)
  - `.specify/templates/tasks-template.md` (Phased story delivery & test tasks align with Principles VI, X — compatible, no edit required)
- Follow-up TODOs: None (all placeholders resolved; technology-specific selections are intentionally deferred to `/speckit-plan`).
-->

# HelloHabit Copy Constitution

**Mục tiêu dự án:** Xây dựng **HelloHabit Copy** — một ứng dụng web theo dõi thói quen và nâng cao năng suất với chất lượng thương mại, lấy cảm hứng từ HelloHabit. Toàn bộ quyết định sản phẩm, phạm vi tính năng (11 mô-đun theo mức ưu tiên P0/P1/P2), hành trình người dùng và hệ thống thiết kế trực quan PHẢI tham chiếu nhất quán đến bộ tài liệu nghiên cứu gốc tại `research/` (`overview.md`, `feature-analysis.md`, `ui-analysis.md`, `design-system.md`, `user-flows.md`, `assumptions.md`).

## Core Principles

### I. Nguyên Tắc Sản Phẩm (Product Principles)

Mọi tính năng và màn hình của HelloHabit Copy PHẢI phục vụ trực tiếp hiệu quả sử dụng hằng ngày của người dùng với độ ma sát tối thiểu:

- **Thiết kế lấy người dùng làm trung tâm (User-Centered Design):** Mọi tính năng mới PHẢI xuất phát từ câu chuyện người dùng (User Story) có giá trị đo lường được và khớp với 11 mô-đun đã nghiên cứu trong `research/feature-analysis.md`.
- **Tương tác đơn giản và trực quan:** Các thao tác lặp lại hằng ngày (chấm `+1` thói quen, hoàn thành tác vụ, chuyển ngày, ghi nhanh tác vụ) PHẢI hoàn tất trong tối đa `1–2` lượt chạm/bấm mà không bắt người dùng đi qua biểu mẫu đa bước không cần thiết. Các hành động hủy diệt (xóa dữ liệu, đặt lại chuỗi Quit Tracker) BẮT BUỘC có bước xác nhận rõ ràng.
- **Giao diện nhanh và phản hồi tức thì:** Mọi tương tác cốt lõi (điểm danh thói quen, tích tác vụ, chuyển tab, bật/tắt Dark Mode) PHẢI phản hồi thị giác ngay lập tức (ưu tiên Optimistic UI kèm cơ chế hoàn tác khi lỗi, độ trễ cảm nhận `< 100ms`).
- **Trải nghiệm nhất quán:** Ngôn ngữ thiết kế trung tính tối giản kết hợp màu sắc ngữ cảnh của thói quen (xem `research/design-system.md`), thuật ngữ giao diện và hành vi điều hướng PHẢI đồng nhất xuyên suốt tất cả các mô-đun (Dashboard, Habits, Tasks, Calendar, Journal, Timer, Quit Tracker, Statistics, Settings) trên cả Chế độ Sáng (Light Mode) và Chế độ Tối (Dark Mode).
- **Ưu tiên thiết bị di động (Mobile-First):** Mọi bố cục và tương tác PHẢI được thiết kế và kiểm chứng trước tiên cho màn hình di động (`390×844` chuẩn, vùng chạm tối thiểu `44×44px`, thanh điều hướng Bottom Tab Bar), sau đó mở rộng tiến bộ (progressive enhancement) lên Desktop (`>= 768px` Left Vertical Rail, lưới 2 cột Dashboard trong khung tối đa `960px`).

*Lý do:* Ứng dụng theo dõi thói quen chỉ giữ chân được người dùng khi vòng lặp mở app -> ghi nhận -> nhận phản hồi diễn ra trong vài giây và mượt mà trên điện thoại lẫn máy tính.

### II. Nguyên Tắc Kiến Trúc (Architecture Principles)

Hệ thống PHẢI được tổ chức rõ ràng, tách biệt ranh giới trách nhiệm và dễ mở rộng từ MVP (`P0`) sang đầy đủ (`P1`/`P2`):

- **Kiến trúc dạng mô-đun (Modular Architecture):** Mã nguồn PHẢI được tổ chức theo ranh giới mô-đun nghiệp vụ độc lập (Auth, Habits, HabitLogs/Streaks, Tasks, Calendar, Journal, Timer, QuitTracker, Reports, Settings), tránh phụ thuộc vòng (circular dependencies) giữa các mô-đun.
- **Phân tách các mối quan tâm (Separation of Concerns):** Tách biệt rạch ròi giữa tầng trình bày (UI/Presentation), tầng quản lý trạng thái/điều phối (Application/Use-cases), tầng logic nghiệp vụ thuần (Domain Logic) và tầng hạ tầng/lưu trữ (Data Access/API/Storage).
- **Phân định rõ ràng giữa Frontend và Backend:** Frontend và Backend PHẢI giao tiếp thông qua hợp đồng API định nghĩa tường minh (OpenAPI/JSON Schema hoặc typed contracts); Frontend KHÔNG ĐƯỢC truy cập trực tiếp cơ sở dữ liệu hoặc phụ thuộc vào chi tiết triển khai nội bộ của Backend.
- **Các thành phần có thể tái sử dụng:** Các phần tử giao diện chung (Design System primitives) và tiện ích nghiệp vụ dùng chung (tính toán ngày/tuần, chuẩn hóa màu tương phản, định dạng thời gian) PHẢI được đóng gói thành module/component độc lập, không phụ thuộc ngữ cảnh trang cụ thể.
- **Logic nghiệp vụ dễ bảo trì:** Các quy tắc lõi có rủi ro sai lệch cao (tính chuỗi `Streak`, đánh giá mục tiêu `Positive/Reduce`, chu kỳ `Tuần/Tháng/Năm`, tính thời lượng Timer chống trôi bằng timestamp UTC, tính mốc Quit Tracker) BẮT BUỘC phải viết dưới dạng hàm thuần (pure functions) độc lập với framework UI và ORM.
- **Kiến trúc Backend ưu tiên API (API-First):** Mọi chức năng phía máy chủ PHẢI được thiết kế hợp đồng API (endpoint, phương thức, schema đầu vào/đầu ra, mã lỗi, phiên bản `/api/v1/...`) trong `contracts/` trước khi triển khai mã nguồn.

*Lý do:* Kiến trúc mô-đun và API-first giúp phát triển song song Frontend/Backend, kiểm thử độc lập từng quy tắc nghiệp vụ phức tạp và dễ dàng bổ sung đồng bộ đa thiết bị hoặc ứng dụng di động trong tương lai.

### III. Chất Lượng Mã Nguồn (Code Quality)

Toàn bộ mã nguồn trong kho lưu trữ PHẢI tuân thủ các chuẩn mực kỹ thuật nghiêm ngặt và tự động kiểm tra qua công cụ:

- **An toàn kiểu dữ liệu (Type Safety):** BẮT BUỘC sử dụng kiểu dữ liệu tĩnh chặt chẽ (ví dụ TypeScript `strict: true` hoặc tương đương ở Backend). KHÔNG ĐƯỢC dùng `any` không có lý do bắt buộc hoặc bỏ qua lỗi biên dịch kiểu bằng chỉ thị tắt kiểm tra mà không có ghi chú giải trình.
- **Mã nguồn sạch (Clean Code):** Hàm và component PHẢI ngắn gọn, có một mục đích rõ ràng, độ lồng khối thấp (ưu tiên early return), không để lại mã chết (dead code), lệnh log gỡ lỗi (`console.log`) hay khối comment mã cũ.
- **Áp dụng nguyên tắc SOLID phù hợp:** Áp dụng Trách nhiệm đơn lẻ (SRP), Mở/Đóng (OCP) cho các loại theo dõi thói quen (`count`, `quit`, `journal`, `mood`, `weight`) và Đảo ngược phụ thuộc (DIP) ở ranh giới lưu trữ/dịch vụ ngoài.
- **Tuân thủ DRY không trừu tượng hóa quá mức:** Loại bỏ lặp lại logic nghiệp vụ và quy tắc định kiểu, nhưng KHÔNG tạo lớp trừu tượng chung chung sớm (premature abstraction) khi mới chỉ có 1–2 chỗ sử dụng khác biệt về ngữ nghĩa (ưu tiên quy tắc Rule of Three).
- **Đặt tên có ý nghĩa:** Tên tệp, biến, hàm, lớp, bảng dữ liệu và endpoint PHẢI phản ánh chính xác ngôn ngữ miền nghiệp vụ trong `research/feature-analysis.md` (ví dụ `HabitLog`, `QuitResetRecord`, `StreakSnapshot`, `TimerSession`), tránh viết tắt mơ hồ.
- **Xử lý lỗi nhất quán:** Mọi lỗi dự kiến (validation, auth, not found, conflict, network) và lỗi ngoài dự kiến PHẢI đi qua cơ chế xử lý lỗi tập trung, có mã lỗi chuẩn hóa, thông điệp an toàn cho người dùng và không bao giờ nuốt lỗi im lặng (silent catch).

*Lý do:* Chất lượng mã nhất quán ngăn ngừa nợ kỹ thuật tích tụ khi dự án mở rộng qua 11 mô-đun tương tác chéo nhau.

### IV. Tiêu Chuẩn Frontend (Frontend Standards)

Mọi giao diện người dùng PHẢI đáp ứng tiêu chuẩn thương mại về tái sử dụng, khả năng tiếp cận và độ tin cậy hiển thị:

- **Thành phần giao diện tái sử dụng:** Xây dựng thư viện component cơ sở (Button, Card, Modal, Drawer, Input, Stepper, SegmentedControl, Toggle, Badge, Toast) tách biệt khỏi logic gọi API.
- **Bố cục linh hoạt (Responsive Layouts):** Mọi trang và modal PHẢI hoạt động không vỡ bố cục, không tràn ngang ngoài ý muốn trên các mốc màn hình từ Mobile (`360px–430px`), Tablet (`768px–1024px`) đến Desktop (`1280px–1920px+`), tuân thủ các mẫu thích ứng trong `research/ui-analysis.md`.
- **Giao diện dễ tiếp cận (Accessibility — WCAG 2.1 AA):**
  - Sử dụng đúng thẻ HTML ngữ nghĩa (`button`, `nav`, `main`, `dialog`, `label`), hỗ trợ đầy đủ điều hướng bàn phím (`Tab`, `Enter`, `Escape`) và focus trap trong Modal/Drawer.
  - Đảm bảo tỷ lệ tương phản chữ/nền tối thiểu `4.5:1` cho văn bản thường và `3:1` cho văn bản lớn/UI controls, bao gồm cơ chế tự động đảo cực màu chữ trên badge thói quen ở cả Light Mode và Dark Mode.
  - Mọi nút chỉ có biểu tượng (`≡`, `📊`, `⏱`, `+`, `↻`, `•••`) BẮT BUỘC có `aria-label` rõ ràng.
- **Xử lý đầy đủ 4 trạng thái giao diện:** Mọi màn hình hoặc khối tải dữ liệu BẮT BUỘC định nghĩa và hiển thị rõ ràng cả 4 trạng thái: **Đang tải (Loading — skeleton/spinner)**, **Trống (Empty — hướng dẫn hành động tiếp theo)**, **Lỗi (Error — thông báo rõ + nút thử lại)** và **Thành công (Success — phản hồi trực quan/toast)**.
- **Kiểm chứng dữ liệu biểu mẫu (Form Validation):** Mọi biểu mẫu (Tạo/Sửa Thói quen, Thêm Tác vụ, Đăng ký/Đăng nhập, Nhập số thủ công, Đặt giờ Countdown) PHẢI kiểm chứng phía client theo schema đồng nhất với backend, hiển thị lỗi gắn trực tiếp ngay cạnh trường nhập và vô hiệu hóa gửi trùng lặp trong lúc đang xử lý.
- **Sử dụng nhất quán Design Tokens:** Toàn bộ màu sắc, kiểu chữ (`tabular-nums` cho đồng hồ/số đếm), khoảng cách, độ bo góc và bóng đổ PHẢI tham chiếu qua hệ thống Design Tokens định nghĩa từ `research/design-system.md`. KHÔNG ĐƯỢC hardcode mã màu hex hay kích thước tùy tiện rải rác trong component.

*Lý do:* Khắc phục hạn chế khả năng tiếp cận của canvas ứng dụng gốc đồng thời bảo toàn đúng tinh thần thị giác tối giản, sắc nét của HelloHabit.

### V. Tiêu Chuẩn Backend (Backend Standards)

Mọi dịch vụ phía máy chủ và lớp lưu trữ PHẢI đảm bảo tính đúng đắn, toàn vẹn và khả năng kiểm soát dữ liệu lâu dài:

- **Mô hình nghiệp vụ rõ ràng (Domain Models):** Cơ sở dữ liệu và tầng domain PHẢI thể hiện rõ các thực thể cốt lõi (`UserAccount`, `UserSettings`, `CustomList`, `Habit`, `HabitLog`, `HabitReminder`, `QuitResetRecord`, `Task`, `JournalEntry`, `JournalLabel`, `TimerSession`) với ràng buộc khóa chính, khóa ngoại, kiểu dữ liệu và chỉ mục rõ ràng.
- **Kiểm chứng dữ liệu đầu vào:** Mọi payload API (body, query, path params) BẮT BUỘC được kiểm chứng nghiêm ngặt bằng schema ở ranh giới API trước khi chạm tới tầng dịch vụ; từ chối đầu vào sai định dạng với HTTP `400`/`422` và chi tiết lỗi theo từng trường.
- **Xác thực và Phân quyền (Authentication & Authorization):** Mọi endpoint không công khai PHẢI xác thực danh tính người dùng hợp lệ và kiểm tra quyền sở hữu tài nguyên (resource-level ownership: `resource.userId === currentUser.id`) trên mọi thao tác đọc/ghi/xóa để triệt tiêu lỗ hổng IDOR.
- **Cấu trúc phản hồi API nhất quán:** Toàn bộ API PHẢI sử dụng một phong bì phản hồi (response envelope) thống nhất cho cả dữ liệu thành công (kèm metadata phân trang nếu là danh sách) và phản hồi lỗi (`code`, `message`, `details`, `requestId`), đi kèm mã trạng thái HTTP chuẩn ngữ nghĩa REST.
- **Toàn vẹn cơ sở dữ liệu (Database Integrity):** Bắt buộc sử dụng khóa ngoại, ràng buộc `NOT NULL`, `UNIQUE`, `CHECK` ở cấp cơ sở dữ liệu và quản lý thay đổi lược đồ bằng công cụ migration có phiên bản (KHÔNG sửa tay schema production). Mọi mốc thời gian PHẢI lưu chuẩn UTC (ISO-8601) kèm ngày lịch cục bộ (`YYYY-MM-DD`) cho bản ghi theo ngày để tránh lệch múi giờ.
- **Quản lý giao dịch (Transaction Management):** Mọi thao tác ghi đa bảng hoặc có tác dụng phụ nguyên tử (ví dụ: lưu `TimerSession` + cộng `HabitLog`; đặt lại `QuitResetRecord` + cập nhật `Habit.quitStartAt`; hoàn thành `Task` lặp + tạo bản thể kế tiếp; hợp nhất dữ liệu Guest -> Account; xóa/lưu trữ tài khoản) BẮT BUỘC bọc trong giao dịch cơ sở dữ liệu (ACID transaction) để tránh trạng thái dữ liệu nửa vời.

*Lý do:* Dữ liệu thói quen, chuỗi và nhật ký là tài sản tích lũy nhiều năm của người dùng; bất kỳ sai lệch toàn vẹn nào đều phá vỡ trực tiếp niềm tin vào sản phẩm.

### VI. Tiêu Chuẩn Kiểm Thử (Testing Standards)

Kiểm thử là điều kiện bắt buộc để xác nhận hoàn thành công việc, KHÔNG phải bước tùy chọn sau cùng:

- **Kiểm thử đơn vị (Unit Testing):** BẮT BUỘC bao phủ 100% các quy tắc nghiệp vụ trọng yếu và trường hợp biên: tính chuỗi `Streak` (bao gồm `Skip`, lịch ngày cụ thể, `days_per_week`, chấm bù quá khứ), mục tiêu `Positive/Reduce`, tính cột mốc `Quit Tracker`, bộ đếm `Timer`, parser ngày/giờ và hàm chuyển đổi dữ liệu.
- **Kiểm thử tích hợp (Integration Testing):** BẮT BUỘC kiểm thử sự phối hợp giữa tầng dịch vụ, giao dịch cơ sở dữ liệu, kiểm chứng dữ liệu và các tương tác giữa component Frontend với trạng thái/API giả lập.
- **Kiểm thử API (API / Contract Testing):** Mọi endpoint Backend PHẢI có bài kiểm thử tự động xác minh mã trạng thái HTTP, cấu trúc response envelope, kiểm chứng đầu vào lỗi (`400`/`422`), từ chối chưa xác thực (`401`) và chặn truy cập trái phép tài nguyên người khác (`403`/`404`).
- **Kiểm thử toàn trình (End-to-End Testing):** BẮT BUỘC có bộ kiểm thử E2E tự động chạy trên trình duyệt thật bao phủ cả viewport Desktop và Mobile.
- **Bao phủ các hành trình người dùng quan trọng:** Bộ kiểm thử tích hợp & E2E PHẢI bao phủ toàn bộ 6+ hành trình cốt lõi trong `research/user-flows.md`:
  1. Onboarding & Mở khóa App Shell (kể cả Guest Mode).
  2. Tạo thói quen (Count & Quit) từ gợi ý và tùy chỉnh.
  3. Hoàn thành / tăng / nhập tay / bỏ qua / hoàn tác thói quen.
  4. Theo dõi tiến trình (Date Strip, Display Modes, Lists, Quit Tracker).
  5. Tạo & hoàn thành tác vụ (Quick-Add, Lịch tuần).
  6. Xem thống kê, chuỗi liên tiếp & Báo cáo thói quen.
  7. Luồng liên mô-đun Timer -> HabitLog và Ghi chú -> Journal.

*Lý do:* Các mô-đun trong HelloHabit liên kết chặt với nhau (một lần chấm thói quen ảnh hưởng Dashboard, Lịch tháng, Chuỗi, Thống kê, Báo cáo và Nhật ký); chỉ có kim tự tháp kiểm thử đầy đủ mới đảm bảo sửa một nơi không làm hỏng nơi khác.

## Bảo Mật & Hiệu Năng (Security & Performance Standards)

### VII. Bảo Mật (Security)

Bảo mật PHẢI được tích hợp ngay từ khâu thiết kế (Security by Design) và không được đánh đổi vì tốc độ phát triển:

- **Xử lý mật khẩu an toàn:** Khi triển khai đăng nhập mật khẩu, BẮT BUỘC băm mật khẩu bằng thuật toán chậm kháng brute-force chuẩn hiện đại (`Argon2id` hoặc `bcrypt` với cost factor >= 12); TUYỆT ĐỐI KHÔNG lưu mật khẩu dạng rõ, không ghi mật khẩu/token vào log và áp dụng chính sách độ mạnh mật khẩu tối thiểu.
- **Bảo vệ cơ chế xác thực:** Phiên đăng nhập / JWT PHẢI sử dụng cookie `HttpOnly`, `Secure`, `SameSite` phù hợp (hoặc cơ chế xoay vòng Refresh Token an toàn có thu hồi phiên khi đăng xuất), thiết lập thời hạn ngắn cho Access Token và chống tấn công CSRF/XSS.
- **Kiểm tra phân quyền chặt chẽ:** Áp dụng nguyên tắc mặc định từ chối (deny-by-default); kiểm tra xác thực và quyền sở hữu ở tầng server cho MỌI endpoint ghi và đọc dữ liệu riêng tư (không bao giờ chỉ dựa vào ẩn UI phía client).
- **Làm sạch dữ liệu đầu vào (Input Sanitization):**
  - Mọi truy vấn cơ sở dữ liệu PHẢI dùng parameterized queries / ORM an toàn để chặn SQL Injection.
  - Toàn bộ nội dung Rich Text trong `JournalEntry`, mô tả thói quen/tác vụ và URL đính kèm BẮT BUỘC được làm sạch (sanitize bằng allowlist an toàn, chặn `javascript:` URL và script injection) trước khi lưu/render nhằm triệt tiêu XSS.
- **Quản lý thông tin nhạy cảm (Secrets) theo từng môi trường:** Mọi khóa API, chuỗi kết nối DB, khóa ký JWT, OAuth client secret PHẢI nạp qua biến môi trường theo từng môi trường (`development`, `test`, `staging`, `production`). TUYỆT ĐỐI KHÔNG commit tệp `.env` thật hay hardcode secret vào mã nguồn; chỉ commit `.env.example` chứa giá trị mẫu.
- **Giới hạn tần suất truy cập (Rate Limiting):** BẮT BUỘC áp dụng rate limiting (và cơ chế khóa tạm/backoff khi cần) cho các endpoint nhạy cảm: đăng nhập, đăng ký, đặt lại mật khẩu, làm mới token, xuất dữ liệu hàng loạt và tải tệp lên.

*Lý do:* Ứng dụng lưu trữ nhật ký cá nhân, thói quen cai nghiện (Quit Tracker) và dữ liệu sức khỏe/tâm trạng — đây là dữ liệu cá nhân cực kỳ nhạy cảm đòi hỏi tiêu chuẩn bảo vệ thương mại.

### VIII. Hiệu Năng (Performance)

Hệ thống PHẢI duy trì tốc độ mượt mà ngay cả khi người dùng tích lũy dữ liệu nhiều năm (hàng nghìn `HabitLog`, `Task` và `JournalEntry`):

- **Truy vấn cơ sở dữ liệu hiệu quả:** BẮT BUỘC đánh chỉ mục (index) cho các cột lọc và ghép phổ biến (`(userId, date)`, `(habitId, date)`, `(userId, dueDate)`, `(userId, entryAt)`), loại bỏ lỗi truy vấn `N+1`, và chỉ truy vấn các cột cần thiết cho từng màn hình.
- **Phân trang (Pagination) khi phù hợp:** Mọi danh sách tăng trưởng không giới hạn (`Lịch sử hoạt động`, `Nhật ký`, `Tất cả công việc`, kết quả tìm kiếm toàn cục) BẮT BUỘC hỗ trợ phân trang (ưu tiên cursor-based pagination hoặc offset có giới hạn `limit` tối đa rõ ràng) và lọc theo khoảng thời gian (`startDate..endDate`) cho Lịch và Báo cáo.
- **Tối ưu hóa hiển thị Frontend:**
  - Áp dụng tách mã theo tuyến đường (route-based code splitting) cho các mô-đun nặng (Trình soạn Rich Text Nhật ký, Biểu đồ Thống kê, Xuất ảnh Báo cáo).
  - Tránh re-render không cần thiết trên Dashboard khi đồng hồ `Quit Tracker` hoặc `Timer` cập nhật mỗi giây (cô lập trạng thái tick trong component con riêng).
  - Virtualize danh sách dài và sử dụng bản đồ nhiệt gọn nhẹ khi hiển thị báo cáo Năm (365 ô × nhiều thói quen).
  - Mục tiêu hiệu năng thương mại: Thời gian tải tương tác đầu tiên (LCP) `< 2.5s` trên mạng 4G chuẩn, phản hồi thao tác cục bộ `< 100ms`, thời gian phản hồi API đọc p95 `< 200ms`.
- **Tránh yêu cầu mạng không cần thiết:** Áp dụng bộ đệm truy vấn (query caching), gom nhóm (deduplication), debounce cho ô tìm kiếm (`>= 250ms`), và tránh gọi lại toàn bộ danh sách khi một hành động cập nhật đơn lẻ có thể cập nhật cục bộ vào cache.

*Lý do:* Nếu Dashboard giật lag do đồng hồ Quit tick mỗi giây hoặc báo cáo năm tải chậm, trải nghiệm sử dụng hằng ngày sẽ giảm sút nghiêm trọng.

## Tài Liệu & Quy Trình Phát Triển (Documentation & Development Workflow)

### IX. Tài Liệu (Documentation)

Tài liệu kỹ thuật là sản phẩm bàn giao ngang hàng với mã nguồn và PHẢI được cập nhật đồng bộ mỗi khi thay đổi kiến trúc hoặc giao diện lập trình:

- **Tệp `README.md`:** PHẢI mô tả rõ tổng quan dự án HelloHabit Copy, kiến trúc tổng thể, danh sách tính năng theo giai đoạn (P0/P1/P2), công nghệ sử dụng và liên kết nhanh tới các tài liệu chi tiết.
- **Hướng dẫn thiết lập dự án (Setup Guide):** PHẢI cung cấp hướng dẫn từng bước để một lập trình viên mới chạy được cả Frontend, Backend, Database migration và bộ kiểm thử từ con số 0 trong dưới 10 phút.
- **Tài liệu biến môi trường:** PHẢI duy trì `.env.example` đầy đủ kèm bảng mô tả rõ ý nghĩa, giá trị mẫu, tính bắt buộc và môi trường áp dụng cho từng biến.
- **Tài liệu kiến trúc:** PHẢI duy trì tài liệu mô tả cấu trúc thư mục, ranh giới mô-đun, luồng dữ liệu, mô hình cơ sở dữ liệu (`data-model.md`) và các quyết định kiến trúc quan trọng (ADR hoặc trong `plan.md`).
- **Tài liệu API:** PHẢI duy trì đặc tả hợp đồng API (OpenAPI/Swagger hoặc `contracts/` trong từng feature) ghi rõ endpoint, phương thức, xác thực, schema request/response, mã lỗi và ví dụ thực tế.

*Lý do:* Tài liệu chuẩn hóa giúp dự án dễ chuyển giao, dễ bảo trì dài hạn và là đầu vào đáng tin cậy cho các phiên làm việc tiếp theo của cả người và AI agent.

### X. Quy Trình Phát Triển (Development Workflow)

Toàn bộ quá trình phát triển PHẢI tuân thủ nghiêm ngặt quy trình Spec-Driven Development của GitHub Spec Kit:

- **Mọi tính năng đều phải có tài liệu đặc tả:** KHÔNG ĐƯỢC bắt đầu viết mã nguồn cho bất kỳ tính năng hay mô-đun nào nếu chưa có `spec.md` (từ `/speckit-specify`), kế hoạch kỹ thuật `plan.md` đã vượt qua `Constitution Check` (từ `/speckit-plan`) và danh sách tác vụ `tasks.md` (từ `/speckit-tasks`).
- **Đáp ứng đầy đủ tiêu chí nghiệm thu (Acceptance Criteria):** Mọi User Story chỉ được xem là hoàn tất khi toàn bộ kịch bản nghiệm thu (`Given/When/Then`) và các trường hợp ngoại lệ trong `spec.md` đã được triển khai và kiểm chứng đạt.
- **Không mở rộng phạm vi khi chưa được phê duyệt (No Unapproved Scope Creep):** Triển khai bám sát thứ tự ưu tiên đã duyệt (`P0` -> `P1` -> `P2` trong `research/overview.md`). Mọi tính năng bổ sung ngoài `spec.md` hoặc ngoài phạm vi yêu cầu hiện tại PHẢI được ghi nhận lại và xin phê duyệt từ chủ dự án trước khi thực hiện.
- **Chạy đầy đủ kiểm thử trước khi tuyên bố hoàn thành:** Trước khi đánh dấu hoàn thành bất kỳ nhiệm vụ hay feature nào, PHẢI chạy thành công toàn bộ bước kiểm tra liên quan: kiểm tra kiểu dữ liệu (typecheck), kiểm tra định dạng/lint, unit tests, integration/API tests và E2E tests cho luồng bị ảnh hưởng. Không tuyên bố hoàn thành khi còn lỗi kiểm thử hoặc chưa xác minh thực tế.

*Lý do:* Kỷ luật quy trình đảm bảo dự án tiến triển có kiểm soát, bám sát mục tiêu thương mại và tránh lãng phí công sức vào mã nguồn ngoài phạm vi hoặc thiếu kiểm chứng.

## Governance

- **Hiệu lực tối cao:** Bản Quy chế này là nguồn chuẩn mực quản trị cao nhất của dự án **HelloHabit Copy**, có hiệu lực ưu tiên hơn mọi thói quen lập trình cá nhân hoặc ghi chú rời rạc khác. Mọi kế hoạch kỹ thuật (`plan.md`), đặc tả (`spec.md`) và Pull Request PHẢI vượt qua bước kiểm tra tuân thủ (`Constitution Check`).
- **Cơ chế ngoại lệ có kiểm soát:** Mọi trường hợp bắt buộc phải đi chệch một nguyên tắc (ví dụ tăng độ phức tạp kiến trúc hoặc tạm hoãn một yêu cầu P2) PHẢI được ghi rõ lý do và phương án đơn giản hơn đã loại bỏ trong bảng `Complexity Tracking` của `plan.md` và được chủ dự án phê duyệt.
- **Quy trình sửa đổi (Amendment Procedure):** Mọi sửa đổi bản Quy chế PHẢI thực hiện thông qua lệnh `/speckit-constitution`, nêu rõ lý do thay đổi, tác động tới các đặc tả/mã nguồn hiện hữu (kèm kế hoạch chuyển đổi nếu cần) và được chủ dự án phê duyệt trước khi áp dụng.
- **Chính sách đánh số phiên bản (Semantic Versioning):**
  - `MAJOR` (X.0.0): Thay đổi không tương thích ngược, loại bỏ hoặc định nghĩa lại căn bản một nguyên tắc quản trị.
  - `MINOR` (0.Y.0): Bổ sung nguyên tắc mới, mở rộng đáng kể tiêu chuẩn bắt buộc hoặc thêm cổng kiểm soát chất lượng.
  - `PATCH` (0.0.Z): Làm rõ câu chữ, sửa lỗi chính tả hoặc tinh chỉnh diễn đạt không làm thay đổi nghĩa vụ tuân thủ.
- **Tài liệu tham chiếu sản phẩm chính:** `research/overview.md`, `research/feature-analysis.md`, `research/ui-analysis.md`, `research/design-system.md`, `research/user-flows.md`, và `research/assumptions.md`.

**Version**: 1.0.0 | **Ratified**: 2026-12-23 | **Last Amended**: 2026-12-23
