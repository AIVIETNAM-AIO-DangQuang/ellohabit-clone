import type { CalendarEvent, CalendarView } from "../types";

export interface PositionedTimedEvent {
  event: CalendarEvent;
  startMinutes: number;
  endMinutes: number;
  column: number;
  totalColumns: number;
  hiddenOverflowCount: number;
  overflowEvents: CalendarEvent[];
}

export function timeToMinutes(hhmmss: string | null): number {
  if (!hhmmss) return 0;
  const [hStr, mStr] = hhmmss.split(":");
  const h = Math.max(0, Math.min(23, Number(hStr) || 0));
  const m = Math.max(0, Math.min(59, Number(mStr) || 0));
  return h * 60 + m;
}

export function addDaysIso(isoDate: string, delta: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

export function shiftAnchorDate(anchorDate: string, view: CalendarView, direction: -1 | 1): string {
  if (view === "day") return addDaysIso(anchorDate, direction);
  if (view === "week") return addDaysIso(anchorDate, direction * 7);
  const [y, m] = anchorDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1 + direction, 1));
  return dt.toISOString().slice(0, 10);
}

/**
 * Splits any timed event whose end_time wraps past midnight (`end_time < start_time`)
 * into two consecutive day segments: `[start_time..23:59]` and `[00:00..end_time]` on date+1.
 */
export function splitOvernightEvents(events: CalendarEvent[]): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  for (const evt of events) {
    if (!evt.start_time || !evt.end_time) {
      out.push(evt);
      continue;
    }
    const sMin = timeToMinutes(evt.start_time);
    const eMin = timeToMinutes(evt.end_time);
    if (eMin >= sMin) {
      out.push(evt);
      continue;
    }
    out.push({
      ...evt,
      id: `${evt.id}:part1`,
      end_time: "23:59:00",
    });
    out.push({
      ...evt,
      id: `${evt.id}:part2`,
      date: addDaysIso(evt.date, 1),
      start_time: "00:00:00",
    });
  }
  return out;
}

/**
 * Sweep-line overlap column layout algorithm (BR-08.2):
 * Assigns non-overlapping columns within each overlap cluster and caps visible columns
 * at `maxVisibleCols` (2 on Mobile, 3 on Desktop), bundling overflow items for "+N khác".
 */
export function layoutTimedEvents(
  events: CalendarEvent[],
  maxVisibleCols = 3,
): PositionedTimedEvent[] {
  if (events.length === 0) return [];

  const normalized = events
    .map((event) => {
      const startMinutes = timeToMinutes(event.start_time);
      const rawEnd = event.end_time ? timeToMinutes(event.end_time) : startMinutes + 30;
      const endMinutes = Math.max(startMinutes + 30, Math.min(24 * 60, rawEnd));
      return { event, startMinutes, endMinutes };
    })
    .sort((a, b) => a.startMinutes - b.startMinutes || b.endMinutes - a.endMinutes);

  // Build connected overlap clusters
  const clusters: (typeof normalized)[] = [];
  let currentCluster: typeof normalized = [];
  let clusterEnd = -1;

  for (const item of normalized) {
    if (currentCluster.length === 0 || item.startMinutes < clusterEnd) {
      currentCluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.endMinutes);
    } else {
      clusters.push(currentCluster);
      currentCluster = [item];
      clusterEnd = item.endMinutes;
    }
  }
  if (currentCluster.length > 0) clusters.push(currentCluster);

  const positioned: PositionedTimedEvent[] = [];

  for (const cluster of clusters) {
    const colEndTimes: number[] = [];
    const assigned: { item: (typeof normalized)[number]; col: number }[] = [];

    for (const item of cluster) {
      let chosenCol = colEndTimes.findIndex((endT) => endT <= item.startMinutes);
      if (chosenCol === -1) {
        chosenCol = colEndTimes.length;
        colEndTimes.push(item.endMinutes);
      } else {
        colEndTimes[chosenCol] = item.endMinutes;
      }
      assigned.push({ item, col: chosenCol });
    }

    const actualCols = Math.max(1, colEndTimes.length);
    const visibleCols = Math.min(actualCols, maxVisibleCols);
    const overflowItems = assigned.filter((a) => a.col >= maxVisibleCols).map((a) => a.item.event);

    for (const entry of assigned) {
      if (entry.col >= maxVisibleCols) continue;
      const isLastVisibleSlot = entry.col === visibleCols - 1 && overflowItems.length > 0;
      positioned.push({
        event: entry.item.event,
        startMinutes: entry.item.startMinutes,
        endMinutes: entry.item.endMinutes,
        column: entry.col,
        totalColumns: visibleCols,
        hiddenOverflowCount: isLastVisibleSlot ? overflowItems.length : 0,
        overflowEvents: isLastVisibleSlot ? overflowItems : [],
      });
    }
  }

  return positioned;
}
