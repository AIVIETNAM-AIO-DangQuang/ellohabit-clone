import { describe, expect, it } from "vitest";
import type { CalendarEvent } from "@/features/calendar/types";
import {
  layoutTimedEvents,
  shiftAnchorDate,
  splitOvernightEvents,
} from "@/features/calendar/utils/calendar-layout";

function makeTimedEvent(id: string, start: string, end: string, date = "2026-04-06"): CalendarEvent {
  return {
    id,
    kind: "task",
    source_id: id,
    title: `Event ${id}`,
    description: null,
    date,
    span_start_date: date,
    span_end_date: date,
    is_multi_day: false,
    is_all_day: false,
    start_time: start,
    end_time: end,
    color: "indigo",
    icon: "check-square",
    status: "pending",
    is_completed: false,
    is_overdue: false,
    is_virtual: false,
    priority: "none",
    category: null,
    progress_text: null,
    recurrence_id: null,
  };
}

describe("Calendar Layout Utilities (Overlap Packing & Midnight Splitting)", () => {
  it("packs 2 overlapping events side-by-side without overflow", () => {
    const events = [
      makeTimedEvent("e1", "09:00:00", "10:00:00"),
      makeTimedEvent("e2", "09:30:00", "10:30:00"),
    ];
    const positioned = layoutTimedEvents(events, 3);
    expect(positioned).toHaveLength(2);
    expect(positioned[0]!.totalColumns).toBe(2);
    expect(positioned[0]!.column).toBe(0);
    expect(positioned[1]!.column).toBe(1);
    expect(positioned[1]!.hiddenOverflowCount).toBe(0);
  });

  it("caps 5 concurrent events at maxVisibleCols=3 and reports +2 overflow", () => {
    const events = [
      makeTimedEvent("e1", "14:00:00", "15:00:00"),
      makeTimedEvent("e2", "14:00:00", "15:00:00"),
      makeTimedEvent("e3", "14:00:00", "15:00:00"),
      makeTimedEvent("e4", "14:00:00", "15:00:00"),
      makeTimedEvent("e5", "14:00:00", "15:00:00"),
    ];
    const positioned = layoutTimedEvents(events, 3);
    expect(positioned).toHaveLength(3);
    const lastCol = positioned.find((p) => p.column === 2);
    expect(lastCol?.hiddenOverflowCount).toBe(2);
    expect(lastCol?.overflowEvents).toHaveLength(2);
  });

  it("splits overnight timed event across midnight into two consecutive days", () => {
    const overnight = makeTimedEvent("night", "23:00:00", "01:30:00", "2026-12-31");
    const split = splitOvernightEvents([overnight]);
    expect(split).toHaveLength(2);
    expect(split[0]!.date).toBe("2026-12-31");
    expect(split[0]!.end_time).toBe("23:59:00");
    expect(split[1]!.date).toBe("2027-01-01");
    expect(split[1]!.start_time).toBe("00:00:00");
    expect(split[1]!.end_time).toBe("01:30:00");
  });

  it("shifts anchor dates accurately across day, week, month, and year boundaries", () => {
    expect(shiftAnchorDate("2026-12-31", "day", 1)).toBe("2027-01-01");
    expect(shiftAnchorDate("2026-12-28", "week", 1)).toBe("2027-01-04");
    expect(shiftAnchorDate("2026-12-15", "month", 1)).toBe("2027-01-01");
    expect(shiftAnchorDate("2026-01-15", "month", -1)).toBe("2025-12-01");
  });
});
