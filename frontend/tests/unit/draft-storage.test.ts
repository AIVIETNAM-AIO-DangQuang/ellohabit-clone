import { beforeEach, describe, expect, it } from "vitest";
import { formatLocalDate } from "@/lib/date-tz";
import { clearAllDrafts, loadUserDraft, saveUserDraft } from "@/lib/draft-storage";

describe("draft-storage & date-tz", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves and restores drafts scoped strictly to the owning user", () => {
    saveUserDraft("user-a", "journal:new", { text: "Private reflection" });
    expect(loadUserDraft<{ text: string }>("user-a", "journal:new")).toEqual({
      text: "Private reflection",
    });

    // Another user on the same shared browser must not read user-a's draft
    expect(loadUserDraft<{ text: string }>("user-b", "journal:new")).toBeNull();
    expect(loadUserDraft<{ text: string }>("user-a", "journal:new")).toBeNull();
  });

  it("clears all drafts on explicit logout", () => {
    saveUserDraft("user-a", "journal:new", { text: "Draft 1" });
    saveUserDraft("user-a", "habit:new", { name: "Drink water" });
    window.localStorage.setItem("unrelated_key", "keep");

    clearAllDrafts();

    expect(loadUserDraft("user-a", "journal:new")).toBeNull();
    expect(loadUserDraft("user-a", "habit:new")).toBeNull();
    expect(window.localStorage.getItem("unrelated_key")).toBe("keep");
  });

  it("formats calendar dates in explicit IANA timezones", () => {
    const utcMoment = new Date("2026-12-22T20:00:00.000Z");
    expect(formatLocalDate(utcMoment, "UTC")).toBe("2026-12-22");
    expect(formatLocalDate(utcMoment, "Asia/Ho_Chi_Minh")).toBe("2026-12-23");
  });
});
