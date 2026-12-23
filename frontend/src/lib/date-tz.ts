/**
 * Timezone-safe local calendar date utilities (`YYYY-MM-DD`).
 */

export function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function formatLocalDate(date: Date, timeZone: string = detectBrowserTimezone()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date);
}

export function getTodayLocalDate(timeZone?: string): string {
  return formatLocalDate(new Date(), timeZone);
}
