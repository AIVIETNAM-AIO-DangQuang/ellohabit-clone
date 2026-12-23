import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/layout/AppShell";
import { buildDateStripDays, DateStrip } from "@/components/layout/DateStrip";
import { ViewsDrawer } from "@/components/layout/ViewsDrawer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

describe("Responsive AppShell, DateStrip, ViewsDrawer & ThemeProvider", () => {
  it("builds 7-day DateStrip respecting monday vs sunday week start", () => {
    // 2026-12-23 is Wednesday
    const monWeek = buildDateStripDays("2026-12-23", 7, "monday");
    expect(monWeek[0]!.toISOString().slice(0, 10)).toBe("2026-12-21"); // Monday
    expect(monWeek[6]!.toISOString().slice(0, 10)).toBe("2026-12-27"); // Sunday

    const sunWeek = buildDateStripDays("2026-12-23", 7, "sunday");
    expect(sunWeek[0]!.toISOString().slice(0, 10)).toBe("2026-12-20"); // Sunday
    expect(sunWeek[6]!.toISOString().slice(0, 10)).toBe("2026-12-26"); // Saturday
  });

  it("renders AppShell with desktop rail, mobile nav, and toggles Dark Mode", () => {
    render(
      <ThemeProvider defaultTheme="light">
        <AppShell title="Hôm nay">
          <p>Nội dung chính</p>
        </AppShell>
      </ThemeProvider>,
    );

    expect(screen.getByRole("heading", { name: "Hôm nay" })).toBeInTheDocument();
    expect(screen.getByLabelText("Thanh điều hướng chính")).toBeInTheDocument();
    expect(screen.getByLabelText("Thanh điều hướng di động")).toBeInTheDocument();

    const toggle = screen.getByRole("switch", { name: "Chuyển sang chế độ tối" });
    fireEvent.click(toggle);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("allows selecting dates in DateStrip and switching views in ViewsDrawer", () => {
    const onSelectDate = vi.fn();
    const onSelectView = vi.fn();
    const onSelectDisplayMode = vi.fn();
    const onClose = vi.fn();

    render(
      <div>
        <DateStrip
          selectedDate="2026-12-23"
          todayDate="2026-12-23"
          onSelectDate={onSelectDate}
          daysToShow={7}
        />
        <ViewsDrawer
          open
          onClose={onClose}
          activeViewId="today"
          onSelectView={onSelectView}
          displayMode="compact"
          onSelectDisplayMode={onSelectDisplayMode}
        />
      </div>,
    );

    fireEvent.click(screen.getByRole("option", { name: /2026-12-24/ }));
    expect(onSelectDate).toHaveBeenCalledWith("2026-12-24");

    fireEvent.click(screen.getByRole("button", { name: "Hằng tuần" }));
    expect(onSelectDisplayMode).toHaveBeenCalledWith("weekly");
  });
});
