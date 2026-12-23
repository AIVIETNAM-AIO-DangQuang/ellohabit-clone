# Hướng Dẫn Thiết Kế Đáp Ứng (Responsive Guidelines) — HelloHabit Clone

> **Cơ sở đo đạc thực tế:** Kiểm tra đồng bộ giữa `app.hellohabit.com` và ứng dụng hiện tại trên 3 điểm ngắt chuẩn: **Mobile (`390×844`)**, **Tablet (`768×1024`)**, và **Desktop (`1440×900`)**.

---

## 1. Hệ Điểm Ngắt Chuẩn (Responsive Breakpoints)

| Tên dải | Điểm ngắt CSS (Tailwind) | Khung kiểm chuẩn | Khung điều hướng | Vùng nội dung chính |
|---|---|---|---|---|
| **Mobile** | `< 768px` (mặc định) | `390×844` (và `360px` tối thiểu) | `MobileBottomNav` cố định đáy (`64px` + safe-area) | `100%` chiều rộng, padding ngang `12px`, không gutter ngoài |
| **Tablet** | `768px – 1023px` (`md:`) | `768×1024` | `LeftBlackRail` cố định trái (`72px`, luôn `#000000`) | Đầy vùng còn lại (`696px`), padding ngang `16px` |
| **Desktop** | `>= 1024px` (`lg:`) | `1440×900` (và `1280×800`) | `LeftBlackRail` cố định trái (`80px`, luôn `#000000`) | Cột căn giữa `max-width: 960px` có viền `1px` hai bên + gutter `--surface-gutter` |

---

## 2. Quy Chuẩn Khung Điều Hướng & Thanh Tiêu Đề Theo Thiết Bị

### 2.1 Khung Điều Hướng Cấp 1 (`LeftBlackRail` vs `MobileBottomNav`)
- **Desktop (`>= 1024px`) & Tablet (`768–1023px`):**
  - `LeftBlackRail` cố định bên trái (`sticky top-0 h-screen`), nền `#000000` ở cả Light & Dark Mode.
  - 4 tab chính: **Hôm nay** (`/dashboard`), **Nhật ký** (`/journal`), **Lịch** (`/calendar`), **Cài đặt** (`/settings`).
  - Công tắc Dark/Light đặt ở đáy rail với **`pb-14` trên môi trường dev hoặc đặt ngay dưới nhóm 4 icon (cách đáy `>= 64px`)** để không bao giờ bị nút Next.js DevTools chồng lên.
- **Mobile (`< 768px`):**
  - Ẩn `LeftBlackRail`; hiển thị `MobileBottomNav` (`fixed inset-x-0 bottom-0 z-30 h-16 pb-[env(safe-area-inset-bottom)]`).
  - Nền tuân theo chủ đề: `#FFFFFF` (Light) / `#000000` (Dark) với `border-t border-[var(--border-divider)]`.
  - Mỗi tab đạt vùng chạm tối thiểu `>= 48×48px` (icon `20px` + nhãn `11px`).

### 2.2 Thanh Tiêu Đề (`TopAppBar`) — Chống Lệch Tiêu Đề Trên Mobile
- **Lỗi đã phát hiện ở `390px`:** Nút chữ `"Chế độ tối"` chiếm ~40% chiều rộng header làm tiêu đề `"Hôm nay"` bị đẩy lệch trái ([current/20](file:///c:/project/copy_hellohabit/research/screenshots/current/20-dashboard-mobile-390.png)).
- **Quy chuẩn mới:**
  - Dùng lưới 3 cột cân bằng (`grid-cols-[auto_1fr_auto]` hoặc hai slot trái/phải cố định độ rộng bằng nhau `min-w-[80px]`):
    - **Trái:** Cụm nút gộp `[☰ | 📊]` (`72×36px`) trên Dashboard/Habits, hoặc nút `<` (`36×36px`) trên trang con.
    - **Giữa:** `<h1>` căn giữa tuyệt đối (`truncate text-center text-[18px] font-bold`).
    - **Phải:** Nút icon `[⏱]` (`36×36px`) trên Desktop; trên Mobile có thể đặt `[⏱]` + nút icon mặt trời/trăng `36×36px` (tuyệt đối **không có chữ dài** trong TopAppBar; nút `Đăng xuất` chuyển về `/settings` và chân Drawer).

---

## 3. Quy Chuẩn `DateStrip` Theo Khung Nhìn

- **Vị trí:** Luôn đặt trong `subHeaderSlot` **ngay sát dưới `TopAppBar`** (liền khối full-bleed nền `--surface-header`, có đường kẻ đáy `1px`), KHÔNG đóng hộp nằm giữa trang.
- **Mobile (`< 768px`):**
  - Hiển thị **đúng 7 ngày (`T2–CN`) của tuần chứa `selectedDate`** bằng `grid grid-cols-7 gap-1 px-2 py-2` — vừa khít 100% màn hình `390px` (mỗi ô `~48×52px`), **loại bỏ hoàn toàn lỗi ẩn ngày Hôm nay và thanh cuộn ngang thô**.
  - Cho phép bấm mũi tên `<` / `>` hoặc vuốt ngang để chuyển tuần, kèm pill `"Hôm nay"` nhỏ gọn khi đang xem ngày khác.
- **Tablet (`768–1023px`) & Desktop (`>= 1024px`):**
  - Hiển thị dải liên tục (`~11–13 ngày` trên Tablet, `~21–25 ngày` trên Desktop), ẩn thanh cuộn native (`[scrollbar-width:none] [&::-webkit-scrollbar]:hidden`).
  - Khi mount hoặc đổi ngày, tự động căn giữa ô đang chọn (`scrollIntoView({ inline: "center" })`).

---

## 4. Ma Trận Lưới Nội Dung & Xử Lý Các Lỗi Đáp Ứng Đã Phát Hiện

| Trang / Thành phần | Mobile (`390×844`) | Tablet (`768×1024`) | Desktop (`1440×900`) | Lỗi hiện tại cần khắc phục |
|---|---|---|---|---|
| **Dashboard — Thứ tự hiển thị** | DateStrip (7 ngày) → Tóm tắt 1 dòng → Thói quen (1 cột) → Nhiệm vụ (1 cột) → Biểu đồ tuần | DateStrip → Tóm tắt 1 dòng → Thói quen (2 cột) → Nhiệm vụ (2 cột) → Biểu đồ & Hoạt động | Giống Tablet, căn giữa trong cột `960px` | Hiện tại Thói quen bị đẩy xuống `y = 813px` (Desktop) và `y = 1057px` (Mobile). Phải đưa lên `y <= 210px`. |
| **Habit Track Card** | 1 cột (`w-full`, cao `56px`). **Hiển thị đầy đủ:** Pill tên + Pill chuỗi + Phân số tiến độ + Nút `+` `36×36px`. | 2 cột (`gap-2`, mỗi thẻ `~328px`). Pill tên `truncate min-w-0`, bỏ icon trong pill & bỏ nút `#` thừa để chừa tối thiểu `12px` giữa `🔥 0` và `0 / 30 phút`. | 2 cột (`gap-2`, mỗi thẻ `~460px`) + `GhostCardSlot` khi số mục lẻ. | Sửa dứt điểm lỗi đè chữ `🔥 00 / 30 phút` ở `768px` ([current/19](file:///c:/project/copy_hellohabit/research/screenshots/current/19-dashboard-tablet-768.png)) và lỗi ẩn sạch số tiến độ ở `390px` ([current/21](file:///c:/project/copy_hellohabit/research/screenshots/current/21-habits-mobile-390.png)). |
| **FAB `+` & Toast** | FAB `52×52px` tại `right-4 bottom-20`; `<main>` có `pb-28` để thẻ cuối không bị che; Toast tại `bottom-36`. | FAB `56×56px` neo góc dưới-phải vùng nội dung; `<main>` có `pb-24`. | FAB `56×56px` neo góc dưới-phải **bên trong cột `960px`** (không trôi ra gutter xám). | Hiện tại FAB che `"Kỷ lục cao nhất: 1"` trên Mobile và che `"+ Thêm nhiệm vụ"` trên Tablet. |
| **Reports — Chế độ Tháng** | Lưới **2 cột** thẻ mini-calendar `grid-cols-7` (`gap-2.5`). | Lưới **3 cột** thẻ mini-calendar `grid-cols-7` (`gap-3`). | Lưới **4 đến 6 cột** thẻ mini-calendar `grid-cols-7` (`gap-3`). | Thay thế hoàn toàn lưới `15+15+1` biến dạng hiện tại ([current/13](file:///c:/project/copy_hellohabit/research/screenshots/current/13-reports-month-desktop-1440.png)). |
| **Calendar (`/calendar`)** | Mặc định chế độ **Ngày (1 cột)**; toolbar nén tối đa 2 hàng (`<= 96px`): Hàng 1 `[Ngày\|Tuần\|Tháng]` + nút `+`; Hàng 2 `[< Hôm nay >]` + ngày. Tự cuộn đến `07:00`. | Chế độ **Tuần (7 cột)** hoặc Ngày; toolbar 1–2 hàng gọn; tự cuộn đến `07:00`. | Chế độ **Tuần (7 cột)** rộng rãi; toolbar 1 hàng gọn; tự cuộn đến `07:00`. | Sửa toolbar Mobile 3 hàng (`180px`), cuộn lúc `00:00` và cắt chữ `08:00` ([current/23](file:///c:/project/copy_hellohabit/research/screenshots/current/23-calendar-mobile-390.png)). |
| **Modals & Drawers** | Chuyển Dialog dài (Tạo thói quen, Viết nhật ký) sang **bottom-sheet hoặc full-width `w-[calc(100vw-24px)] max-h-[88dvh]`** dùng đơn vị `dvh` chống bàn phím ảo che nút Lưu. | Dialog căn giữa `max-w-[520px]`, `max-h-[85vh]`. | Dialog căn giữa `max-w-[540px]`, `max-h-[85vh]`, chân nút cố định (`sticky`). | Giảm chiều cao `HabitFormDialog` từ `823px` xuống `<= 620px` bằng chia 2 bước. |
| **Settings (`/settings`)** | Nhãn xếp trên control khi chật (`flex-col gap-2`); SegmentedControl `w-full grid`. | Hàng 2 cột Trái (Nhãn) ↔ Phải (Control). | Hàng 2 cột gọn trong cột `960px`. | Đồng bộ bo góc `8px` và loại bỏ khoảng trắng thừa giữa các thẻ. |

---

## 5. Tiêu Chuẩn Cảm Ứng, An Toàn Màn Hình & Khả Năng Truy Cập (Touch & A11y Checklist)

1. **Vùng chạm tối thiểu (`>= 44×44px` trên Mobile):** Mọi nút bấm, ô checkbox (dùng hit-area `40–44px` bọc khung nhìn `22px`), nút đóng modal và tab điều hướng phải đạt chuẩn chạm WCAG 2.2 / Apple HIG.
2. **Không bao giờ tràn ngang (`scrollWidth <= innerWidth`):** Mọi container văn bản trong flex/grid bắt buộc có `min-w-0`; nhãn dài dùng `truncate`; tuyệt đối không để bảng hoặc select đẩy rộng khung nhìn `390px`.
3. **Bàn phím ảo & Safe Area trên di động:** Dùng `100dvh` thay vì `100vh` cho chiều cao toàn màn hình/modal; luôn cộng `env(safe-area-inset-bottom)` cho `MobileBottomNav` và thanh footer modal.
4. **Nhãn trợ năng (`aria-label`) khi ẩn chữ ở breakpoint nhỏ:** Mọi nút có `<span className="hidden sm:inline">` (như `Danh mục` trên `/habits`, `Danh sách` trên `/tasks`, `Đăng xuất`) **bắt buộc** gắn `aria-label` tường minh trên thẻ `<Button>`.
5. **Kiểm chứng bắt buộc trước khi đóng tác vụ UI:** Mọi thay đổi giao diện sau này phải được xác minh trực quan ở đủ 3 kích thước `390×844`, `768×1024`, `1440×900` ở cả Light Mode lẫn Dark Mode.
