import { describe, expect, it } from "vitest";
import { contrastRatio, HABIT_SWATCHES, resolveHabitColors } from "@/lib/habit-colors";

describe("Adaptive Habit Swatch Palette (WCAG 2.1 AA)", () => {
  it("provides at least 24 unique swatches with >= 4.5:1 contrast in Light and Dark modes", () => {
    expect(HABIT_SWATCHES.length).toBeGreaterThanOrEqual(24);
    const ids = new Set(HABIT_SWATCHES.map((s) => s.id));
    expect(ids.size).toBe(HABIT_SWATCHES.length);

    for (const swatch of HABIT_SWATCHES) {
      const light = resolveHabitColors(swatch.id, false);
      const dark = resolveHabitColors(swatch.id, true);

      expect(
        contrastRatio(light.bg, light.fg),
        `${swatch.id} light contrast (${light.bg} on ${light.fg})`,
      ).toBeGreaterThanOrEqual(4.5);

      expect(
        contrastRatio(dark.bg, dark.fg),
        `${swatch.id} dark contrast (${dark.bg} on ${dark.fg})`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("falls back safely to the first swatch for unknown ids", () => {
    const resolved = resolveHabitColors("non-existent-color", false);
    expect(resolved.bg).toBe(HABIT_SWATCHES[0]!.lightBg);
  });
});
