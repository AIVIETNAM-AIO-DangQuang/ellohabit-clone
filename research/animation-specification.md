# Đặc Tả Hoạt Ảnh & Vi Tương Tác (Animation & Micro-Interaction Specification)

> **Triết lý chuyển động (Motion Philosophy):** **Crisp, Purposeful, Zero-Distraction**. Lấy cảm hứng từ độ phản hồi tức thì của HelloHabit — mọi chuyển động chỉ nhằm xác nhận thao tác, duy trì ngữ cảnh không gian và tạo cảm giác mượt mà chuyên nghiệp, tuyệt đối không làm chậm tốc độ ghi nhận thói quen hằng ngày.  
> **Ràng buộc kỹ thuật:** Triển khai 100% bằng **CSS Custom Properties + CSS Keyframes + Tailwind CSS v4** (không cài thêm thư viện animation nặng). Chỉ animate các thuộc tính GPU-composited (`transform`, `opacity`, `stroke-dashoffset`, `width` trên lớp phủ không gây reflow nội dung).

---

## 1. Hệ Token Thời Lượng & Đường Cong Gia Tốc (Motion Tokens)

```css
:root {
  /* Thời lượng chuẩn */
  --motion-instant: 100ms;    /* Press feedback, hover opacity, checkbox tick */
  --motion-fast: 150ms;       /* Dropdown, tooltip, tab indicator, card border */
  --motion-base: 200ms;       /* Modal open/close, Toast slide, FAB Speed-Dial */
  --motion-drawer: 240ms;     /* Slide-over Sheet / ViewsDrawer */
  --motion-progress: 320ms;   /* Progress bar wash & SVG segmented ring */

  /* Đường cong gia tốc (Easing) */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);         /* Đa dụng (Material/Apple-like) */
  --ease-decelerate: cubic-bezier(0, 0, 0.2, 1);       /* Phần tử đi vào (Enter) */
  --ease-accelerate: cubic-bezier(0.4, 0, 1, 1);       /* Phần tử rời đi (Exit) */
  --ease-spring-soft: cubic-bezier(0.34, 1.3, 0.64, 1);/* Dấu tích hoàn thành / Undo pill */
}
```

---

## 2. Đánh Giá & Đặc Tả Chi Tiết 10 Nhóm Tương Tác

### 2.1 Chuyển đổi Thanh bên & Ngăn kéo (`LeftBlackRail` & `ViewsDrawer / Sheet`)
- **Hiện trạng:** `Sheet` bật/tắt tức thì (`0s`), không có hiệu ứng trượt từ mép hay mờ dần lớp nền.
- **Đặc tả mới:**
  - **LeftBlackRail active indicator:** Nền ô đang chọn (`#1C1C1C`) chuyển màu trong `150ms var(--ease-standard)`; icon tăng nhẹ độ nét (`strokeWidth: 1.85 → 2.25`).
  - **Sheet (side=`left` / `right` / `bottom`):**
    - Backdrop scrim: `opacity: 0 → 1` (`200ms var(--ease-decelerate)`).
    - Panel trượt từ mép tương ứng: `translateX(-100%) → translateX(0)` (`240ms var(--ease-decelerate)` khi mở; `180ms var(--ease-accelerate)` khi đóng). Trên Mobile bottom-sheet dùng `translateY(100%) → translateY(0)`.
    - **Yêu cầu kỹ thuật:** Giữ component mount trong pha exit (~180ms) bằng trạng thái `closing` hoặc `<dialog>` / `data-state="open|closed"` thay vì `if (!open) return null` tức thì.

### 2.2 Chuyển đổi Trang & Sub-Tab (`Page & Tab Transitions`)
- **Hiện trạng:** Chuyển trang nhảy cứng; chuyển tab trong `/habits/[id]` thay đổi tức thì không có dấu hiệu định hướng.
- **Đặc tả mới:**
  - **Nội dung trang:** Fade tinh tế `opacity: 0 → 1` kết hợp dịch nhẹ `translateY(4px) → 0` trong `150ms var(--ease-decelerate)` ở vùng `<main>` (không áp dụng lên `LeftBlackRail` hay `TopAppBar` để khung ứng dụng luôn vững chắc).
  - **Sub-tabs gạch chân (`Theo dõi | Thống kê | Lịch sử hoạt động`, `Bấm giờ | Đếm ngược`):** Đường gạch dưới `2.5px` chuyển dịch mượt theo `transform`/`left` trong `180ms var(--ease-standard)`.

### 2.3 Đóng / Mở Cửa Sổ Bật Lên (`Dialog / ConfirmDialog`)
- **Hiện trạng:** Hiện lên đột ngột (`animationDuration: 0s`), tạo cảm giác cứng.
- **Đặc tả mới:**
  - **Backdrop:** `opacity: 0 → 1` (`180ms`), `backdrop-filter: blur(2px)` (nhẹ, tiết chế để không giật trên máy yếu).
  - **Dialog Panel:**
    - Mở: `opacity: 0 → 1`, `transform: translateY(8px) scale(0.97) → translateY(0) scale(1)` (`200ms var(--ease-decelerate)`).
    - Đóng: `opacity: 1 → 0`, `transform: scale(1) → scale(0.98)` (`140ms var(--ease-accelerate)`).

### 2.4 Hoạt Ảnh Menu Thả Xuống & FAB Speed-Dial (`DropdownMenu` & `QuickActionsFab`)
- **Hiện trạng:** Menu bật tức thì ở `0s`.
- **Đặc tả mới:**
  - **DropdownMenu:** `transform-origin: top right` (hoặc `top left` theo `align`), mở với `opacity: 0 → 1` + `scale(0.96) translateY(-4px) → scale(1) translateY(0)` trong `140ms var(--ease-decelerate)`.
  - **FAB Speed-Dial:** Khi bấm FAB `+`, dấu `+` xoay `45deg` thành `×` (`180ms var(--ease-standard)`); 2 mục `Công việc` / `Thói quen` hiện lần lượt (stagger `35ms`) với `translateY(8px) → 0` và `opacity: 0 → 1` trên lớp phủ nhẹ.

### 2.5 Tương Tác Với Nút Bấm (`Button` & Habit Action Box)
- **Hiện trạng:** `transition-all duration-150 active:scale-[0.98]` — tốt nhưng cần tiết chế hơn với CTA phẳng chuẩn HelloHabit.
- **Đặc tả mới:**
  - **Nút chuẩn (`brand`, `primary`, `secondary`):** Hover dùng chuyển đổi tinh tế `opacity: 0.88` (`120ms`, đúng phong cách `0.85` đo được trên `hellohabit.com`); Active nhấn xuống `scale(0.98)` (`100ms`).
  - **Nút hành động vuông `36×36px` trên thẻ Thói quen:** Khi đạt `100%`, dấu `+` chuyển thành dấu `✓` kèm cú nảy rất nhẹ `scale(0.85 → 1.05 → 1)` (`220ms var(--ease-spring-soft)`).
  - **Checkbox Tác vụ:** Nền chuyển màu `120ms`, icon `✓` phóng từ `scale(0.6) → scale(1)` (`180ms var(--ease-spring-soft)`), chữ tiêu đề mờ xuống `opacity: 0.55` và gạch ngang mượt.

### 2.6 Hiệu Ứng Khi Di Chuột Qua Thẻ (`Card Hover`)
- **Hiện trạng:** Thẻ gần như không có phản hồi hover (trừ link tên thói quen đổi opacity).
- **Đặc tả mới:**
  - Tuyệt đối **không dùng** `translateY(-4px)` hay đổ bóng nặng làm "nhảy" lưới thẻ phẳng.
  - Thẻ tương tác (Habit Card, Task Card, Report Card) chỉ chuyển màu viền nhẹ `--border-subtle → --border-strong` (`150ms var(--ease-standard)`) — tinh tế, chính xác và giữ nguyên độ phẳng kiến trúc.

### 2.7 Hoạt Ảnh Tiến Trình (`Progress Wash`, `Segmented Border` & `Undo/Note Pills`)
- **Hiện trạng:** Thanh màu nền đã có `transition-[width] duration-300`, nhưng thiếu viền phân đoạn quanh nút `+` và nút Undo nổi.
- **Đặc tả mới:**
  - **Lớp wash nền thẻ:** `width` chuyển mượt `320ms var(--ease-standard)` (hoặc `transform: scaleX(ratio)` với `transform-origin: left` để GPU-accelerated 100%).
  - **Viền vuông phân đoạn quanh nút `+`:** Dùng 1 phần tử `<svg>` mảnh (`36×36px`) vẽ `<rect>` bo `8px` với `stroke-dasharray` / `stroke-dashoffset` chuyển mượt `320ms var(--ease-standard)` theo màu thói quen.
  - **Cặp nút nổi `↩ Hoàn tác` & `📝 Ghi chú` góc dưới-trái:** Trượt từ dưới lên `translateY(12px) scale(0.9) → 0 scale(1)` (`200ms var(--ease-spring-soft)`) ngay khi người dùng bấm `+`, giữ hiển thị 5 giây rồi mờ dần.

### 2.8 Khung Hiển Thị Trạng Thái Tải (`Loading Skeleton`)
- **Hiện trạng:** `animate-pulse` cơ bản, chiều cao và cấu trúc chưa khớp `56px` của thẻ mới.
- **Đặc tả mới:**
  - Đồng bộ chính xác chiều cao skeleton thẻ Thói quen (`56px`) và thẻ Tác vụ (`56px`) để đạt **`CLS = 0`** (không giật nhảy bố cục khi dữ liệu tải xong).
  - Dùng hiệu ứng shimmer dịu (gradient sáng quét ngang `1.6s linear infinite` với độ tương phản thấp `3%–6%`) hoặc pulse êm, tự động dừng chuyển động khi bật `prefers-reduced-motion`.

### 2.9 Thông Báo Dạng Toast (`Toaster`)
- **Hiện trạng:** Xuất hiện/biến mất ở `0s` và xếp chồng đè lên nút `+` FAB.
- **Đặc tả mới:**
  - Xuất hiện: trượt từ phải/dưới vào `translateY(8px) → 0`, `opacity: 0 → 1` (`180ms var(--ease-decelerate)`).
  - Biến mất: `opacity: 1 → 0`, `translateX(12px)` (`140ms var(--ease-accelerate)`).
  - Vị trí an toàn: trên Mobile/Desktop luôn cách FAB tối thiểu `16px` (ví dụ `bottom-[92px]` trên Desktop và `bottom-[144px]` trên Mobile, hoặc neo giữa phía trên đáy). Giới hạn hiển thị tối đa **2 toast** đồng thời; các thao tác `+1` lặp nhanh ưu tiên cập nhật tại chỗ nút `↩ Undo` thay vì spam toast.

### 2.10 Tương Tác Với Lịch (`DateStrip` & `CalendarPage`)
- **DateStrip:**
  - Khi chọn ngày mới, nền & viền ô chọn chuyển mượt `150ms`, đồng thời cuộn tự động `scrollIntoView({ behavior: "smooth", inline: "center" })` (chuyển sang `behavior: "auto"` khi `prefers-reduced-motion`).
  - Nút pill `"Về Hôm nay"` fade-in nhẹ (`150ms`) khi `selectedDate !== todayLocal`.
- **Calendar Time Grid:**
  - Tự động cuộn mượt đến `07:00` (hoặc giờ hiện tại `- 1h`) khi mở trang.
  - Đường kẻ chỉ báo thời gian thực (Current Time Indicator) có chấm tròn đầu dòng rõ nét.
  - Hover vào ô giờ trống hiển thị đường viền đứt nhẹ + gợi ý `+` (`120ms`); bấm vào khối sự kiện mở `EventDetailDialog` với hiệu ứng modal chuẩn.

---

## 3. Ma Trận Tuân Thủ `prefers-reduced-motion: reduce`

Ứng dụng phải tôn trọng tuyệt đối cài đặt giảm chuyển động của hệ điều hành ở cả CSS lẫn JavaScript:

| Thành phần | Hành vi mặc định | Khi `prefers-reduced-motion: reduce` |
|---|---|---|
| **Modal / Sheet / Dropdown / Toast** | Scale / Slide + Fade (`140–240ms`) | Tắt mọi `transform` trượt/phóng; chuyển tức thì (`0.01ms`) |
| **Progress Wash & SVG Ring** | Dãn mượt `320ms` | Cập nhật trạng thái đích ngay lập tức (`0.01ms`) |
| **Skeleton Loading** | Shimmer / Pulse lặp | Dừng hoàn toàn animation, hiển thị màu tĩnh `--surface-subtle` |
| **DateStrip / Calendar Auto-Scroll** | `scrollIntoView({ behavior: "smooth" })` | Kiểm tra `window.matchMedia("(prefers-reduced-motion: reduce)").matches` để dùng `behavior: "auto"` |
| **Button Active & Checkmark** | `scale(0.98)` / spring tick | Bỏ `scale`, chỉ đổi màu trạng thái rõ ràng |
| **CSS Global Guard** | — | Giữ khối `@media (prefers-reduced-motion: reduce)` trong `@layer base` của `globals.css` để khóa mọi `animation-duration` và `transition-duration` về `0.01ms`. |
