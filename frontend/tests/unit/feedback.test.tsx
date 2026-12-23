import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { DashboardSkeleton } from "@/components/feedback/LoadingSkeleton";

describe("Feedback Components (Skeleton, EmptyState, ErrorState)", () => {
  it("renders DashboardSkeleton with aria-busy", () => {
    render(<DashboardSkeleton />);
    expect(screen.getByLabelText("Đang tải bảng điều khiển")).toHaveAttribute("aria-busy", "true");
  });

  it("renders EmptyState and triggers CTA action", () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        title="Chưa có dữ liệu"
        description="Tạo mục đầu tiên"
        actionLabel="Tạo ngay"
        onAction={onAction}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tạo ngay" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("renders ErrorState alert and triggers retry callback", () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Mất kết nối máy chủ" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Mất kết nối máy chủ");
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
