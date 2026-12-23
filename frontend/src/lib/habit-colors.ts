/**
 * Adaptive Habit Swatch Palette inspired by HelloHabit's contextual color system.
 * Every swatch guarantees WCAG 2.1 AA contrast (>= 4.5:1) for its label in both
 * Light Mode and Dark Mode, and automatically lightens deep swatches in Dark Mode.
 */

export interface HabitSwatch {
  id: string;
  label: string;
  lightBg: string;
  lightFg: "#040404" | "#FFFFFF";
  darkBg: string;
  darkFg: "#040404" | "#FFFFFF";
  tintLight: string;
  tintDark: string;
}

export const HABIT_SWATCHES: readonly HabitSwatch[] = [
  { id: "lavender", label: "Lavender", lightBg: "#C8CEF0", lightFg: "#040404", darkBg: "#A8B2E8", darkFg: "#040404", tintLight: "rgba(200, 206, 240, 0.28)", tintDark: "rgba(168, 178, 232, 0.22)" },
  { id: "indigo", label: "Indigo", lightBg: "#4F5FC4", lightFg: "#FFFFFF", darkBg: "#8B98E8", darkFg: "#040404", tintLight: "rgba(79, 95, 196, 0.16)", tintDark: "rgba(139, 152, 232, 0.20)" },
  { id: "sky", label: "Sky", lightBg: "#8ACDFE", lightFg: "#040404", darkBg: "#7EC4FA", darkFg: "#040404", tintLight: "rgba(138, 205, 254, 0.25)", tintDark: "rgba(126, 196, 250, 0.20)" },
  { id: "cobalt", label: "Cobalt", lightBg: "#2563EB", lightFg: "#FFFFFF", darkBg: "#7CB0FF", darkFg: "#040404", tintLight: "rgba(37, 99, 235, 0.14)", tintDark: "rgba(124, 176, 255, 0.20)" },
  { id: "cyan", label: "Cyan", lightBg: "#67E8F9", lightFg: "#040404", darkBg: "#5CDCF0", darkFg: "#040404", tintLight: "rgba(103, 232, 249, 0.25)", tintDark: "rgba(92, 220, 240, 0.20)" },
  { id: "teal", label: "Deep Teal", lightBg: "#007A62", lightFg: "#FFFFFF", darkBg: "#5FD1B8", darkFg: "#040404", tintLight: "rgba(0, 122, 98, 0.16)", tintDark: "rgba(95, 209, 184, 0.20)" },
  { id: "mint", label: "Mint", lightBg: "#B9ECBE", lightFg: "#040404", darkBg: "#9EE3A6", darkFg: "#040404", tintLight: "rgba(185, 236, 190, 0.30)", tintDark: "rgba(158, 227, 166, 0.20)" },
  { id: "sage", label: "Sage", lightBg: "#7DD882", lightFg: "#040404", darkBg: "#7ED984", darkFg: "#040404", tintLight: "rgba(125, 216, 130, 0.24)", tintDark: "rgba(126, 217, 132, 0.20)" },
  { id: "forest", label: "Forest", lightBg: "#1F7A3F", lightFg: "#FFFFFF", darkBg: "#6ED08E", darkFg: "#040404", tintLight: "rgba(31, 122, 63, 0.16)", tintDark: "rgba(110, 208, 142, 0.20)" },
  { id: "olive", label: "Olive", lightBg: "#CFC444", lightFg: "#040404", darkBg: "#D8CE5C", darkFg: "#040404", tintLight: "rgba(207, 196, 68, 0.24)", tintDark: "rgba(216, 206, 92, 0.20)" },
  { id: "butter", label: "Butter", lightBg: "#FCE09B", lightFg: "#040404", darkBg: "#F7D684", darkFg: "#040404", tintLight: "rgba(252, 224, 155, 0.30)", tintDark: "rgba(247, 214, 132, 0.22)" },
  { id: "amber", label: "Amber", lightBg: "#FBBF24", lightFg: "#040404", darkBg: "#F6BE38", darkFg: "#040404", tintLight: "rgba(251, 191, 36, 0.24)", tintDark: "rgba(246, 190, 56, 0.20)" },
  { id: "peach", label: "Peach", lightBg: "#FF9F6E", lightFg: "#040404", darkBg: "#FFA678", darkFg: "#040404", tintLight: "rgba(255, 159, 110, 0.24)", tintDark: "rgba(255, 166, 120, 0.20)" },
  { id: "rust", label: "Rust", lightBg: "#AF320C", lightFg: "#FFFFFF", darkBg: "#F29172", darkFg: "#040404", tintLight: "rgba(175, 50, 12, 0.16)", tintDark: "rgba(242, 145, 114, 0.20)" },
  { id: "coral", label: "Coral", lightBg: "#C93535", lightFg: "#FFFFFF", darkBg: "#F58A8A", darkFg: "#040404", tintLight: "rgba(201, 53, 53, 0.16)", tintDark: "rgba(245, 138, 138, 0.20)" },
  { id: "rose", label: "Rose", lightBg: "#F8BBD0", lightFg: "#040404", darkBg: "#F4A9C4", darkFg: "#040404", tintLight: "rgba(248, 187, 208, 0.30)", tintDark: "rgba(244, 169, 196, 0.22)" },
  { id: "berry", label: "Berry", lightBg: "#880E4F", lightFg: "#FFFFFF", darkBg: "#E682B5", darkFg: "#040404", tintLight: "rgba(136, 14, 79, 0.16)", tintDark: "rgba(230, 130, 181, 0.20)" },
  { id: "orchid", label: "Orchid", lightBg: "#E0A8F0", lightFg: "#040404", darkBg: "#DBA0EC", darkFg: "#040404", tintLight: "rgba(224, 168, 240, 0.28)", tintDark: "rgba(219, 160, 236, 0.20)" },
  { id: "violet", label: "Violet", lightBg: "#654FDA", lightFg: "#FFFFFF", darkBg: "#B1A2FA", darkFg: "#040404", tintLight: "rgba(101, 79, 218, 0.16)", tintDark: "rgba(177, 162, 250, 0.20)" },
  { id: "plum", label: "Plum", lightBg: "#5B21B6", lightFg: "#FFFFFF", darkBg: "#C09EF8", darkFg: "#040404", tintLight: "rgba(91, 33, 182, 0.16)", tintDark: "rgba(192, 158, 248, 0.20)" },
  { id: "coffee", label: "Coffee", lightBg: "#7D6357", lightFg: "#FFFFFF", darkBg: "#B7A094", darkFg: "#040404", tintLight: "rgba(125, 99, 87, 0.16)", tintDark: "rgba(183, 160, 148, 0.22)" },
  { id: "sand", label: "Sand", lightBg: "#D8C8B4", lightFg: "#040404", darkBg: "#D0BFA8", darkFg: "#040404", tintLight: "rgba(216, 200, 180, 0.28)", tintDark: "rgba(208, 191, 168, 0.20)" },
  { id: "slate", label: "Slate", lightBg: "#475569", lightFg: "#FFFFFF", darkBg: "#A3B4C8", darkFg: "#040404", tintLight: "rgba(71, 85, 105, 0.16)", tintDark: "rgba(163, 180, 200, 0.20)" },
  { id: "charcoal", label: "Charcoal", lightBg: "#333333", lightFg: "#FFFFFF", darkBg: "#B8B8B8", darkFg: "#040404", tintLight: "rgba(51, 51, 51, 0.14)", tintDark: "rgba(184, 184, 184, 0.18)" },
] as const;

const SWATCH_BY_ID = new Map<string, HabitSwatch>(HABIT_SWATCHES.map((s) => [s.id, s]));

export function getHabitSwatch(id: string): HabitSwatch {
  return SWATCH_BY_ID.get(id) ?? HABIT_SWATCHES[0]!;
}

export function resolveHabitColors(id: string, isDark: boolean): { bg: string; fg: string; tint: string } {
  const swatch = getHabitSwatch(id);
  return isDark
    ? { bg: swatch.darkBg, fg: swatch.darkFg, tint: swatch.tintDark }
    : { bg: swatch.lightBg, fg: swatch.lightFg, tint: swatch.tintLight };
}

/** WCAG 2.1 relative luminance calculation for automated contrast verification. */
export function hexToRelativeLuminance(hex: string): number {
  const cleaned = hex.replace("#", "");
  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;
  const linearize = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = hexToRelativeLuminance(hexA);
  const lumB = hexToRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
