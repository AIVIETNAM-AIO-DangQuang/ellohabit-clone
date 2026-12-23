import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider, useToast } from "@/components/feedback/Toaster";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stepper } from "@/components/ui/stepper";
import { Switch } from "@/components/ui/switch";

function ToastHarness() {
  const { toast } = useToast();
  return (
    <Button onClick={() => toast({ title: "Lưu thành công", variant: "success" })}>
      Trigger Toast
    </Button>
  );
}

describe("UI Primitives (Button, Input, Stepper, Switch, Dropdown, Toast)", () => {
  it("renders Button loading state as disabled and aria-busy", () => {
    render(<Button isLoading>Đang lưu</Button>);
    const btn = screen.getByRole("button", { name: "Đang lưu" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("supports Input error display and clearable action", () => {
    const onClear = vi.fn();
    render(
      <Input
        label="Tên"
        value="Uống nước"
        onChange={() => {}}
        clearable
        onClear={onClear}
        error="Bắt buộc"
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Bắt buộc");
    fireEvent.click(screen.getByRole("button", { name: "Xóa nội dung" }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("clamps Stepper within min/max bounds and toggles Switch & SegmentedControl", () => {
    function InteractiveHarness() {
      const [qty, setQty] = useState(1);
      const [enabled, setEnabled] = useState(false);
      const [mode, setMode] = useState<"week" | "month">("week");
      return (
        <div>
          <Stepper value={qty} onChange={setQty} min={1} max={2} unit="cốc" />
          <Switch checked={enabled} onCheckedChange={setEnabled} ariaLabel="Nhắc nhở" />
          <SegmentedControl
            ariaLabel="Chu kỳ"
            value={mode}
            onChange={setMode}
            options={[
              { value: "week", label: "Tuần" },
              { value: "month", label: "Tháng" },
            ]}
          />
        </div>
      );
    }

    render(<InteractiveHarness />);
    expect(screen.getByRole("button", { name: "Giảm" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Tăng" }));
    expect(screen.getByRole("button", { name: "Tăng" })).toBeDisabled();

    const toggle = screen.getByRole("switch", { name: "Nhắc nhở" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");

    const monthOpt = screen.getByRole("radio", { name: "Tháng" });
    fireEvent.click(monthOpt);
    expect(monthOpt).toHaveAttribute("aria-checked", "true");
  });

  it("navigates DropdownMenu items and triggers selection", () => {
    const onEdit = vi.fn();
    render(
      <DropdownMenu
        trigger={<span>Tùy chọn</span>}
        triggerAriaLabel="Mở menu"
        items={[{ id: "edit", label: "Chỉnh sửa", onSelect: onEdit }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mở menu" }));
    const item = screen.getByRole("menuitem", { name: "Chỉnh sửa" });
    fireEvent.click(item);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("shows and dismisses pop-up Toast notifications", () => {
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Trigger Toast" }));
    expect(screen.getByText("Lưu thành công")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Đóng thông báo" }));
    expect(screen.queryByText("Lưu thành công")).not.toBeInTheDocument();
  });
});
