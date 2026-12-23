"use client";

import {
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  Edit3,
  Flame,
  Menu,
  MoreHorizontal,
  Plus,
  Sparkles,
  Timer,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { DashboardSkeleton, StatCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { AppShell } from "@/components/layout/AppShell";
import { DateStrip } from "@/components/layout/DateStrip";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ViewsDrawer, type HabitDisplayMode } from "@/components/layout/ViewsDrawer";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { BrandMark } from "@/components/ui/brand-mark";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, ProgressCard } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stepper } from "@/components/ui/stepper";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { HABIT_SWATCHES, resolveHabitColors } from "@/lib/habit-colors";

const DEMO_TODAY = "2026-12-23";

export default function DesignSystemShowcasePage() {
  const { resolvedTheme } = useTheme();
  const { toast } = useToast();
  const isDark = resolvedTheme === "dark";

  const [selectedDate, setSelectedDate] = useState(DEMO_TODAY);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeView, setActiveView] = useState("today");
  const [displayMode, setDisplayMode] = useState<HabitDisplayMode>("compact");
  const [segment, setSegment] = useState<"week" | "month" | "year">("month");
  const [textValue, setTextValue] = useState("Uống nước");
  const [stepperValue, setStepperValue] = useState(6);
  const [switchOn, setSwitchOn] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedSwatchId, setSelectedSwatchId] = useState("lavender");

  const activeColors = resolveHabitColors(selectedSwatchId, isDark);

  return (
    <>
      <AppShell
        title="Hệ Thống Thiết Kế (UI Showcase)"
        subtitle="Trưng bày trực quan 15 nhóm thành phần — Light & Dark Mode"
        activePath="/dashboard"
        topLeftSlot={
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Mở ngăn kéo chế độ xem"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        }
        topRightSlot={<ThemeToggle />}
        subHeaderSlot={
          <DateStrip
            selectedDate={selectedDate}
            todayDate={DEMO_TODAY}
            onSelectDate={setSelectedDate}
            daysToShow={7}
          />
        }
      >
        <div className="space-y-10">
          {/* 1. Bảng màu & Adaptive Habit Swatches */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">1. Bảng màu &amp; Màu thói quen thích ứng</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Toàn bộ 24 sắc độ tự động đổi màu chữ (đen/trắng) và nâng độ sáng trong Dark Mode để
                luôn đạt tương phản WCAG 2.1 AA (&gt;= 4.5:1).
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {HABIT_SWATCHES.map((swatch) => {
                const resolved = resolveHabitColors(swatch.id, isDark);
                const isSelected = swatch.id === selectedSwatchId;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setSelectedSwatchId(swatch.id)}
                    style={{ backgroundColor: resolved.bg, color: resolved.fg }}
                    className={`flex h-11 items-center justify-center rounded-[var(--radius-sm)] px-2 text-xs font-semibold transition-transform active:scale-95 ${
                      isSelected ? "ring-2 ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--surface-canvas)]" : ""
                    }`}
                  >
                    {swatch.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Kiểu chữ, Khoảng cách, Bo góc & Bóng đổ */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>2. Kiểu chữ (Typography)</CardTitle>
                <CardDescription>Phân cấp rõ ràng + tabular-nums cho đồng hồ/số đếm</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-3xl font-semibold tracking-tight">Tiêu đề thương hiệu 30px</p>
                <p className="text-lg font-semibold">Tiêu đề màn hình 18px</p>
                <p className="text-sm font-medium">Nhãn thẻ &amp; nút bấm 14px</p>
                <p className="text-xs text-[var(--text-secondary)]">Siêu dữ liệu &amp; mốc thời gian 12px</p>
                <div className="tabular-nums inline-flex rounded-[var(--radius-sm)] bg-[var(--brand-ink-dark)] px-4 py-2 text-2xl font-semibold text-white">
                  00:24:59.42
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>3–5. Khoảng cách, Bo góc &amp; Bóng đổ</CardTitle>
                <CardDescription>Lưới cơ sở 4px/8px, bề mặt phẳng + độ nổi tinh tế</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-[var(--radius-xs)] border px-3 py-2 text-xs">xs (5px)</div>
                  <div className="rounded-[var(--radius-sm)] border px-3 py-2 text-xs">sm (8px)</div>
                  <div className="rounded-[var(--radius-md)] border px-3 py-2 text-xs">md (12px)</div>
                  <div className="rounded-[var(--radius-lg)] border px-3 py-2 text-xs">lg (16px)</div>
                  <div className="rounded-full border px-3 py-2 text-xs">full</div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center text-xs">
                  <div className="rounded-[var(--radius-md)] border bg-[var(--surface-card)] p-3">
                    Level 0 (Flat)
                  </div>
                  <div className="rounded-[var(--radius-md)] border bg-[var(--surface-card)] p-3 shadow-[var(--shadow-floating)]">
                    Level 2 (Floating)
                  </div>
                  <div className="rounded-[var(--radius-md)] border bg-[var(--surface-card)] p-3 shadow-[var(--shadow-modal)]">
                    Level 3 (Modal)
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* 6 & 7. Biểu tượng, Nút bấm & Segmented Control */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">6–7. Biểu tượng, Nút bấm &amp; Bộ chọn phân đoạn</h2>
            <Card>
              <CardContent className="space-y-5 pt-5">
                <div className="flex flex-wrap items-center gap-4 text-[var(--text-primary)]">
                  <BrandMark size="md" className="text-[var(--brand-primary)]" />
                  <Icon icon={Flame} size="md" className="text-[var(--accent-orange)]" />
                  <Icon icon={CalendarDays} size="md" />
                  <Icon icon={BarChart3} size="md" />
                  <Icon icon={Timer} size="md" />
                  <Icon icon={Bell} size="md" />
                  <Icon icon={Sparkles} size="md" className="text-[var(--accent-violet)]" />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button variant="brand">Brand Primary</Button>
                  <Button variant="primary">Primary Dark</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Xóa</Button>
                  <Button variant="primary" isLoading>
                    Đang lưu
                  </Button>
                  <Button variant="fab" size="fab" aria-label="Tạo mới">
                    <Plus className="h-6 w-6" aria-hidden="true" />
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <SegmentedControl
                    ariaLabel="Chọn chu kỳ báo cáo"
                    value={segment}
                    onChange={setSegment}
                    options={[
                      { value: "week", label: "Tuần" },
                      { value: "month", label: "Tháng" },
                      { value: "year", label: "Năm" },
                    ]}
                  />
                  <Badge variant="neutral">0 🔥</Badge>
                  <Badge variant="brand">P0 MVP</Badge>
                  <Badge variant="success">Hoàn thành</Badge>
                  <Badge variant="warning">Sắp đến hạn</Badge>
                  <Badge variant="danger">Quá hạn</Badge>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* 8. Ô nhập liệu, Stepper & Switch */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">8. Ô nhập liệu, Stepper &amp; Công tắc</h2>
            <Card>
              <CardContent className="grid grid-cols-1 gap-4 pt-5 md:grid-cols-2">
                <Input
                  label="Tên mục mẫu (có nút xóa nhanh)"
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  clearable
                  onClear={() => setTextValue("")}
                  hint="Gõ nội dung để kiểm tra nút xóa nhanh và viền focus."
                />
                <Input
                  label="Trạng thái lỗi kiểm chứng"
                  defaultValue=""
                  placeholder="Nhập giá trị hợp lệ..."
                  error="Trường này không được để trống."
                />
                <Textarea
                  label="Ghi chú mô tả"
                  placeholder="Viết mô tả ngắn gọn (không bắt buộc)..."
                />
                <div className="flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="block text-sm font-medium">Stepper số lượng</span>
                    <Stepper
                      value={stepperValue}
                      onChange={setStepperValue}
                      min={0}
                      max={10}
                      unit="cốc"
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2.5">
                    <span className="text-sm font-medium">Bật thông báo cột mốc</span>
                    <Switch
                      checked={switchOn}
                      onCheckedChange={setSwitchOn}
                      ariaLabel="Bật thông báo cột mốc"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* 9. Thẻ tiến độ ngữ cảnh (Contextual Progress Card) */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">9. Thẻ tiến độ theo màu ngữ cảnh</h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <ProgressCard progress={stepperValue / 10} tintColor={activeColors.tint}>
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-semibold"
                    style={{ backgroundColor: activeColors.bg, color: activeColors.fg }}
                  >
                    {textValue || "Thói quen mẫu"}
                  </span>
                  <Badge variant="neutral">5 🔥</Badge>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="tabular-nums text-sm font-semibold">
                    {stepperValue} / 10 cốc
                  </span>
                  <button
                    type="button"
                    aria-label="Tăng tiến độ mẫu"
                    onClick={() => setStepperValue((v) => (v >= 10 ? 0 : v + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border-2 border-dashed transition-colors"
                    style={
                      stepperValue >= 10
                        ? {
                            backgroundColor: activeColors.bg,
                            color: activeColors.fg,
                            borderColor: activeColors.bg,
                            borderStyle: "solid",
                          }
                        : { borderColor: activeColors.bg }
                    }
                  >
                    {stepperValue >= 10 ? (
                      <Check className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Plus className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </ProgressCard>
            </div>
          </section>

          {/* 10–13. Hộp thoại, Menu thả xuống & Thông báo pop-up (Toasts) */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">
              10–13. Hộp thoại, Ngăn kéo, Menu thả xuống &amp; Pop-up Toast
            </h2>
            <Card>
              <CardContent className="flex flex-wrap items-center gap-3 pt-5">
                <Button variant="outline" onClick={() => setDialogOpen(true)}>
                  Mở Dialog ngữ cảnh
                </Button>
                <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                  Mở Confirm Dialog
                </Button>
                <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                  Mở Views Drawer ({activeView} / {displayMode})
                </Button>
                <DropdownMenu
                  triggerAriaLabel="Mở menu tùy chọn"
                  trigger={
                    <span className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 text-sm font-medium hover:bg-[var(--surface-subtle)]">
                      <span>Menu thả xuống</span>
                      <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                    </span>
                  }
                  items={[
                    {
                      id: "edit",
                      label: "Chỉnh sửa mục",
                      icon: <Edit3 className="h-4 w-4" aria-hidden="true" />,
                      onSelect: () => toast({ title: "Đã chọn Chỉnh sửa", variant: "info" }),
                    },
                    {
                      id: "delete",
                      label: "Xóa vĩnh viễn",
                      icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                      destructive: true,
                      onSelect: () => setConfirmOpen(true),
                    },
                  ]}
                />
                <Button
                  variant="brand"
                  onClick={() =>
                    toast({
                      title: "Đã ghi nhận thành công",
                      description: "Tiến độ của bạn vừa được cập nhật tức thì.",
                      variant: "success",
                      actionLabel: "Hoàn tác",
                      onAction: () => toast({ title: "Đã hoàn tác thao tác", variant: "warning" }),
                    })
                  }
                >
                  Kích hoạt Toast Pop-up
                </Button>
              </CardContent>
            </Card>
          </section>

          {/* 14 & 15. Khung sườn tải, Trạng thái trống & Lỗi */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">
              14–15. Khung sườn tải (Skeletons), Trạng thái trống &amp; Lỗi
            </h2>
            <DashboardSkeleton />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <StatCardSkeleton />
              <EmptyState
                icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
                title="Chưa có mục nào"
                description="Bắt đầu hành trình của bạn bằng cách tạo mục đầu tiên."
                actionLabel="Tạo mới"
                onAction={() => toast({ title: "Nút CTA trạng thái trống hoạt động", variant: "info" })}
              />
              <ErrorState
                message="Không thể tải dữ liệu lúc này. Vui lòng kiểm tra kết nối và thử lại."
                onRetry={() => toast({ title: "Đang thử tải lại...", variant: "info" })}
              />
            </div>
          </section>
        </div>
      </AppShell>

      <ViewsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeViewId={activeView}
        onSelectView={setActiveView}
        displayMode={displayMode}
        onSelectDisplayMode={setDisplayMode}
      />

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Hộp thoại theo màu ngữ cảnh"
        description="Thanh tiêu đề tự động đổi màu theo sắc độ bạn chọn ở mục 1."
        headerBg={activeColors.bg}
        headerFg={activeColors.fg}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Đóng
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setDialogOpen(false);
                toast({ title: "Đã lưu cấu hình mẫu", variant: "success" });
              }}
            >
              Lưu mẫu
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">
          Hỗ trợ đóng bằng phím Escape, bấm vùng mờ ngoài hộp thoại và khôi phục tiêu điểm bàn phím
          khi đóng.
        </p>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          toast({ title: "Đã xác nhận hành động hủy diệt", variant: "error" });
        }}
        title="Xác nhận xóa mục mẫu?"
        description="Mọi hành động hủy diệt đều đi qua bước xác nhận 2 lớp."
        confirmLabel="Xóa ngay"
        destructive
      />
    </>
  );
}
