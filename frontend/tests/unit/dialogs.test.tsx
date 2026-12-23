import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Sheet } from "@/components/ui/sheet";

describe("Dialogs & Sheets (Accessibility & Keyboard)", () => {
  it("closes Dialog when Escape is pressed", () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="Tạo mới">
        <p>Nội dung hộp thoại</p>
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("invokes confirm and cancel callbacks on ConfirmDialog", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Xóa thói quen?"
        description="Hành động không thể hoàn tác"
        confirmLabel="Xóa"
        destructive
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Xóa" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Hủy" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders Sheet drawer and closes via button", () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Bộ lọc">
        <p>Danh sách</p>
      </Sheet>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Đóng ngăn kéo" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
