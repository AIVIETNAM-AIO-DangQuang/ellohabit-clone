# Hệ Thống Thiết Kế v2 (Design System v2) — HelloHabit Clone

> **Cơ sở xây dựng:** Tổng hợp chuẩn hóa 100% từ các giá trị đã xác minh trực tiếp trên `https://hellohabit.com/` (`getComputedStyle`) và `https://app.hellohabit.com/` (Light & OLED Dark Mode, Desktop/Tablet/Mobile).  
> **Nguyên tắc cốt lõi:** **Minimalist Flat-First Utility + Contextual Habit Color**. Không có giá trị màu, khoảng cách hay bo góc tùy tiện nằm rải rác trong component — mọi phong cách đều đi qua các Design Token tập trung dưới đây.

---

## 1. Kiến Trúc CSS & Quy Tắc Layer (Tailwind CSS v4)

Để tránh lặp lại lỗi cascade khiến `* { border-color }` ghi đè toàn bộ utility classes của Tailwind v4:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

/* 1. Primitive & Semantic Tokens nằm ở :root và .dark */
/* 2. MỌI reset toàn cục BẮT BUỘC đặt trong @layer base */
@layer base {
  *,
  ::after,
  ::before {
    border-color: var(--border-subtle);
  }
  body {
    background-color: var(--surface-canvas);
    color: var(--text-primary);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}
```

---

## 2. Hệ Thống Mã Màu (Color Tokens)

### 2.1 Brand & Semantic Accents

| Token | Light Mode | Dark Mode | Mục đích sử dụng |
|---|---|---|---|
| `--brand-primary` | `#5B6AC0` | `#7483D9` | Logo, nút Brand CTA (`Continue`, `Đăng ký`, `Lưu`), trạng thái focus ring, toggle active, link chính |
| `--brand-primary-hover` | `#4E5DB3` | `#8492E3` | Trạng thái hover Brand CTA |
| `--brand-ink` | `#1E1E1E` | `#F2F2F2` | Nút hành động chính trong app (đảo cực sang sáng ở Dark Mode để đạt tương phản > 10:1) |
| `--brand-ink-fg` | `#F5F5F5` | `#111111` | Chữ trên `--brand-ink` |
| `--accent-gold` | `#F5CB00` | `#F5CB00` | Ngôi sao đánh giá, biểu tượng kỷ lục, bookmark đang bật |
| `--accent-coral` | `#E8463A` | `#F26D63` | Ưu tiên Cao, quá hạn, lỗi xác thực, hành động xóa (destructive) |
| `--accent-orange` | `#EB710E` | `#F59342` | Ngọn lửa chuỗi hoạt động (`🔥 > 0`), ưu tiên Trung bình, cảnh báo |
| `--accent-emerald` | `#43A383` | `#52B896` | Trạng thái hoàn thành tích cực, đạt mục tiêu |
| `--accent-violet` | `#764BDB` | `#9570EB` | Nhãn hệ thống, điểm nhấn chế độ hiển thị |

### 2.2 Bề Mặt & Đường Viền (3-Tier Flat Surface Architecture)

| Token | Light Mode | Dark Mode (OLED) | Vai trò kiến trúc |
|---|---|---|---|
| `--surface-rail` | `#000000` | `#000000` | Thanh điều hướng trái Desktop/Tablet (luôn đen tuyền) |
| `--surface-rail-active` | `#1C1C1C` | `#1C1C1C` | Ô tab đang chọn trên Left Rail |
| `--surface-rail-hover` | `#121212` | `#121212` | Ô tab hover trên Left Rail |
| `--surface-gutter` | `#F2F2F2` | `#000000` | Hai dải lề ngoài cột nội dung `960px` trên Desktop |
| `--surface-canvas-tinted` | `#E6E6E6` | `#141414` | Nền cột trung tâm cho màn hình danh sách thẻ (Dashboard, Habits, Tasks, Reports, Journal) |
| `--surface-canvas-plain` | `#FFFFFF` | `#141414` | Nền cột trung tâm cho màn hình chi tiết, Lịch, Timer, Cài đặt |
| `--surface-header` | `#FFFFFF` | `#000000` | Nền TopAppBar, DateStrip và MobileBottomNav |
| `--surface-card` | `#FFFFFF` | `#1E1E1E` | Bề mặt thẻ Thói quen, Tác vụ, Nhật ký, Modal, Input |
| `--surface-card-ghost` | `rgba(255,255,255,0.45)` | `rgba(255,255,255,0.03)` | Thẻ ghost placeholder cân bằng lưới 2 cột lẻ |
| `--surface-subtle` | `#EFEFEF` | `#242424` | Ô ngày chưa chọn, nút nhóm header `☰ \| 📊`, nền badge trung tính, skeleton |
| `--surface-elevated` | `#FFFFFF` | `#333333` | Ô ngày đang chọn (`Hôm nay`), dropdown menu, nút phụ nổi |
| `--surface-secondary-btn` | `#DCDCDC` | `#2E2E2E` | Nút phụ (`Quay lại`, `Hủy`, `Đặt lại`) |
| `--border-subtle` | `#DCDCDC` | `#2E2E2E` | Viền mảnh `1px` cho thẻ, cột nội dung, hàng cài đặt, lưới lịch |
| `--border-divider` | `#E5E5E5` | `#222222` | Đường kẻ ngăn cách Header, DateStrip, MobileBottomNav |
| `--border-strong` | `#7A7A7A` | `#6E6E6E` | Viền ô ngày đang chọn, viền ô checkbox/nút `+` chưa hoàn thành |
| `--backdrop-scrim` | `rgba(0,0,0,0.45)` | `rgba(0,0,0,0.68)` | Lớp nền tối phía sau Modal, Drawer và FAB Speed-Dial |

### 2.3 Màu Chữ (3-Level Text Hierarchy)

| Token | Light Mode | Dark Mode | Tỷ lệ tương phản (WCAG) | Vai trò |
|---|---|---|---|---|
| `--text-primary` | `#040404` | `#F2F2F2` | `> 18:1` | Tiêu đề, tên tác vụ, số liệu chính, nội dung nhật ký |
| `--text-secondary` | `#6A6A6A` | `#9E9E9E` | `>= 5.3:1` | Phụ đề, mô tả, metadata, nhãn ngày chưa chọn |
| `--text-tertiary` | `#8A8A8A` | `#6E6E6E` | `>= 3.5:1` (large/UI) | Giờ lưới lịch (`00:00–23:00`), placeholder input, chuỗi `0`, chú thích phụ |
| `--text-on-dark` | `#F5F5F5` | `#F5F5F5` | `> 15:1` | Chữ/icon trên nền tối `#000000` / `#1E1E1E` / `#5B6AC0` |

### 2.4 Bảng Màu Thói Quen Thích Ứng (Adaptive Swatch Tokens)

Giữ nguyên 24 swatch trong `habit-colors.ts` và chuẩn hóa công thức 5 biến cục bộ gắn trên từng thẻ (`style={{ "--habit-bg": ..., "--habit-fg": ..., "--habit-tint": ... }}`):
- **Light Mode:** Màu chuẩn (từ pastel dịu `#C8CEF0`, `#8ACDFE` đến màu đậm `#00896D`, `#7D6357`), `fg` tự động chọn `#040404` hoặc `#FFFFFF` đạt tương phản `>= 4.5:1`, `--habit-tint` độ mờ `14%` (wash nền thẻ tiến độ).
- **Dark Mode:** Tự động nâng độ sáng (lightening) các swatch trầm (ví dụ Coral `#E56B6B → #F09999`, Coffee `#7D6357 → #B7A094`) để nổi bật trên nền thẻ `#1E1E1E`, `--habit-tint` độ mờ `18%` để dễ nhìn trên nền tối.

---

## 3. Hệ Thống Kiểu Chữ (Typography Tokens)

### 3.1 Font Stack
```css
--font-sans: "InterLocal", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
```
- **Triển khai offline-safe:** Tải cục bộ 4 tệp `Inter` WOFF2 (`400`, `500`, `600`, `700`, hỗ trợ đầy đủ tiếng Việt) qua `next/font/local` hoặc `@font-face` trong `public/fonts/` — đảm bảo 0 lỗi mạng khi build và đồng nhất Windows/macOS.
- **Số liệu:** Mọi con số động (tỷ số `2 / 8 ly`, chuỗi `14`, đồng hồ Timer, Quit Ticker, ngày tháng, `%`) **bắt buộc** dùng `font-variant-numeric: tabular-nums`.

### 3.2 Thang Kiểu Chữ (Type Scale)

| Token vai trò | Kích thước | Weight | Line-Height | Letter-Spacing | Áp dụng |
|---|---|---|---|---|---|
| `type-wordmark` | `2rem` (`32px`) | `600` | `1.5` | `-0.02em` | Logo chữ `HelloHabit` (`Hello` secondary, `Habit` primary) |
| `type-timer` | `2.25rem` (`36px`) | `600` | `1.1` | `-0.02em` | Đồng hồ bấm giờ / đếm ngược (`tabular-nums`) |
| `type-kpi` | `1.5rem` (`24px`) | `700` | `1.2` | `-0.02em` | Con số KPI trên trang Thống kê / Mục tiêu |
| `type-page-title` | `1.125rem` (`18px`) | `700` | `1.3` | `-0.015em` | `<h1>` duy nhất trong `TopAppBar` (`Hôm nay`, `Lịch`, `Cài đặt`) |
| `type-section` | `0.9375rem` (`15px`) | `700` | `1.4` | `-0.01em` | `<h2>` tiêu đề nhóm (`Thói quen hằng ngày`, `Danh sách việc cần làm`) |
| `type-body` | `0.875rem` (`14px`) | `400` / `500` | `1.5` | `0` | Văn bản chính, ô nhập liệu, nội dung nhật ký, nút `md` |
| `type-pill` | `0.875rem` (`14px`) | `600` | `1.25` | `0` | Nhãn pill tên thói quen, tiêu đề tác vụ, số tiến độ `1 / 3 lần` |
| `type-meta` | `0.75rem` (`12px`) | `500` | `1.35` | `0` | Badge chuỗi, thời hạn tác vụ, timestamp, nhãn phụ |
| `type-micro` | `0.6875rem` (`11px`) | `600` | `1.2` | `0.02em` | Thứ trong tuần (`T2..CN`), nhãn giờ lịch (`08:00`), nhãn Bottom Nav |

---

## 4. Tỷ Lệ Khoảng Cách & Kích Thước Bố Cục (Spacing & Layout Tokens)

Vận hành theo lưới cơ sở **4px / 8px**:

| Token | Giá trị | Áp dụng tiêu chuẩn |
|---|---|---|
| `--space-1` | `4px` (`0.25rem`) | Khoảng cách siêu nhỏ (icon ↔ số chuỗi, ô heatmap gap) |
| `--space-2` | `8px` (`0.5rem`) | **Gap chuẩn lưới thẻ Dashboard (`8px`)**, padding dọc thẻ thói quen |
| `--space-2-5` | `10px` (`0.625rem`) | Padding ngang thẻ thói quen (`8px 10px`) |
| `--space-3` | `12px` (`0.75rem`) | Padding ngang trang Mobile, gap giữa các nút toolbar |
| `--space-4` | `16px` (`1rem`) | Padding ngang trang Desktop/Tablet, gap giữa các nhóm section |
| `--space-5` | `20px` (`1.25rem`) | Padding bên trong Modal & Card thông tin |
| `--space-6` | `24px` (`1.5rem`) | Khoảng cách giữa các cụm lớn trên Settings / Habit Detail |
| `--layout-rail-md` | `72px` | Chiều rộng Left Black Rail trên Tablet (`768–1023px`) |
| `--layout-rail-lg` | `80px` | Chiều rộng Left Black Rail trên Desktop (`>= 1024px`) |
| `--layout-topbar-h` | `56px` (mobile) / `60px` (desktop) | Chiều cao `TopAppBar` |
| `--layout-bottomnav-h` | `64px` | Chiều cao `MobileBottomNav` (+ `env(safe-area-inset-bottom)`) |
| `--layout-container-max` | `960px` (`60rem`) | Chiều rộng tối đa cột nội dung trung tâm |

---

## 5. Mã Bán Kính Viền (Border Radius Tokens)

> **Quy tắc cứng:** **Cấm** dùng `rounded-full` cho ô nhập liệu (`<input>`, `<select>`) hoặc nút văn bản CTA (Auth, Settings, Form). `rounded-full` chỉ dành riêng cho nút tròn icon (`FAB`, `-`/`+`, `Undo`, `Chevron`), Toggle Switch và chấm màu swatch.

| Token | Giá trị | Áp dụng chính xác |
|---|---|---|
| `--radius-xs` | `5px` | Ô ngày trong bản đồ nhiệt (Month/Year heatmap), khối sự kiện nhỏ trên Lịch |
| `--radius-sm` | `8px` | Nút bấm tiêu chuẩn, Ô nhập liệu, Select, Pill tên thói quen (`7–8px`), Pill chuỗi, Ô ngày DateStrip, Ô nút `+` hành động (`36×36px`), Checkbox |
| `--radius-md` | `10px` | Thẻ Thói quen (`56px`), Thẻ Tác vụ, Thẻ Nhật ký, Cụm nút Header `[☰ \| 📊]` & `[⏱]` |
| `--radius-lg` | `12px` | Thẻ Stat / KPI, Cửa sổ Modal (`Dialog`), Thẻ mini-calendar Báo cáo |
| `--radius-xl` | `16px` | Khung tiến độ vuông chi tiết thói quen, thanh công cụ nổi Rich Text |
| `--radius-full` | `9999px` | FAB `+` (`56×56px`), nút nổi `↩ Undo` / `📝 Note` (`44×44px`), Switch, nút thu gọn nhóm (`24×24px`) |

---

## 6. Mã Đổ Bóng & Độ Nổi (Shadow & Elevation Tokens)

| Token | Light Mode | Dark Mode | Áp dụng |
|---|---|---|---|
| `--shadow-flat` | `none` | `none` | Mọi thẻ Thói quen, Tác vụ, KPI, Lịch, Nút bấm, Header |
| `--shadow-selected` | `0 1px 2px rgba(0,0,0,0.06)` | `0 1px 2px rgba(0,0,0,0.35)` | Ô ngày đang chọn trên DateStrip, tab đang chọn trong SegmentedControl |
| `--shadow-floating` | `0 4px 16px rgba(0,0,0,0.12)` | `0 6px 20px rgba(0,0,0,0.50)` | Dropdown menu, Toast, nút nổi `↩ Undo` / `📝 Note`, Tooltip |
| `--shadow-overlay` | `0 10px 30px rgba(0,0,0,0.20)` | `0 14px 36px rgba(0,0,0,0.65)` | FAB `+`, FAB Speed-Dial, Modal (`Dialog`), Ngăn kéo (`Sheet`) |

---

## 7. Quy Chuẩn Kích Thước Thành Phần (Component Sizing Specs)

| Thành phần | Kích thước chuẩn | Chi tiết giải phẫu |
|---|---|---|
| **Habit Track Card** | Cao `56px` (min), rộng `100%` (cột lưới), padding `8px 10px`, bo `10px` | Trái: Pill tên thói quen text-only (`h-8`, `px-2.5`, bo `7px`) + Pill chuỗi (`h-7`, `px-2`, bo `7px`, `1px` border). Phải: Phân số tiến độ (`14px/600 tabular-nums`) + Ô hành động vuông `36×36px` bo `8px` có **viền SVG tiến độ phân đoạn** theo màu thói quen. |
| **Task Card** | Cao `56–60px`, padding `10px 12px`, bo `10px` | Trái: Hit-area `40×40px` chứa ô checkbox sắc nét `22×22px` bo `6px` + Tiêu đề `14px/600` & metadata `12px` 1 dòng. Phải: Badge/Cờ ưu tiên gọn. |
| **TopAppBar Icon Group** | Cụm trái `[☰ \| 📊]` cao `36px`, padding `2px`, bo `10px`, nền `--surface-subtle` | Hai nút `34×32px` sát nhau có vạch chia dọc mảnh; Nút phải `[⏱]` vuông `36×36px` bo `10px`, nền `--surface-subtle`. |
| **Buttons** | `sm`: `h-9` (`36px`), `md`: `h-11` (`44px`), `lg`: `h-12` (`48px`), `fab`: `56×56px` | Đạt chuẩn chạm `>= 44px` cho hành động chính; `px-3.5` (`sm`) / `px-4` (`md`) / `px-5` (`lg`). |
| **Inputs & Selects** | Cao `44px` (`h-11`), bo `8px`, `px-3`, viền `1px solid var(--border-subtle)` | `<Select>` bắt buộc `appearance-none pr-9` kèm icon Lucide `ChevronDown` cách mép phải `12px`. |
| **Reports Mini-Calendar Card** | Rộng co giãn (lưới 2/3/4–6 cột), padding `12px`, bo `12px` | Header: Tên thói quen + `%` badge; Body: `grid-cols-7 gap-1`, các ô `aspect-square rounded-[4px]`. |
| **Modal (`Dialog`)** | `max-w-[460px]` (Quick Task / Confirm) hoặc `max-w-[540px]` (Habit 2-step), `max-h-[85vh]` | Header cố định (`px-5 py-4`), thân cuộn êm, chân cố định (`px-5 py-3`). |

---

## 8. Hướng Dẫn Biểu Tượng (Icon Guidelines)

- **Thư viện:** Tiếp tục dùng `lucide-react` (đã cài sẵn, nhẹ, tree-shakeable) — không cài thêm bộ icon thứ hai.
- **Độ dày nét (Stroke Width):** `1.85px` cho trạng thái bình thường, `2.25px` cho tab điều hướng đang chọn (`active`).
- **Hệ kích thước 4 bậc:**
  - `14px`: Metadata (lửa chuỗi `🔥`, đồng hồ, cờ ưu tiên, chuông nhắc).
  - `16px`: Nút hành động (`+`, `✓`, `✎`, `🗑`), nút trong dropdown.
  - `18px`: Icon đầu mục nhóm (`Thói quen hằng ngày`, `Danh sách việc cần làm`), nút TopAppBar.
  - `20–22px`: 4 icon điều hướng chính trên `LeftBlackRail` và `MobileBottomNav`.
- **Quy tắc tiết chế:** Không đặt icon bên trong pill tên thói quen trên lưới Dashboard/Habits; giữ icon thói quen ở trang Chi tiết (`HabitDetailPage`), Modal gợi ý (`Presets`) và bảng Lời nhắc.

---

## 9. Tóm Tắt Token Chuyển Động & Điểm Ngắt (Cross-References)

- **Animation Tokens:** Chi tiết đầy đủ tại [`research/animation-specification.md`](file:///c:/project/copy_hellohabit/research/animation-specification.md) (`--duration-fast: 120ms`, `--duration-base: 180ms`, `--duration-overlay: 220ms`, `--duration-progress: 300ms`, `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`).
- **Responsive Breakpoints:** Chi tiết đầy đủ tại [`research/responsive-guidelines.md`](file:///c:/project/copy_hellohabit/research/responsive-guidelines.md) (`Mobile < 768px`, `Tablet 768–1023px`, `Desktop >= 1024px`).
