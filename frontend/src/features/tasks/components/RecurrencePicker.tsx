"use client";

import { Repeat } from "lucide-react";
import { Input } from "@/components/ui/input";
import { WEEKDAY_OPTIONS } from "@/features/habits/constants/presets";
import { cn } from "@/lib/utils";
import type { RecurrenceEndType, RecurrenceType, TaskRecurrenceInput } from "../types";

export const RECURRENCE_LABELS: Record<RecurrenceType, string> = {
  daily: "Hàng ngày",
  weekly: "Hàng tuần",
  monthly: "Hàng tháng",
  yearly: "Hàng năm",
  custom_interval: "Mỗi N ngày",
  custom_weekdays: "Các thứ cụ thể",
};

interface RecurrencePickerProps {
  value: TaskRecurrenceInput | null;
  onChange: (next: TaskRecurrenceInput | null) => void;
}

export function RecurrencePicker({ value, onChange }: RecurrencePickerProps) {
  const currentType = value?.recurrence_type ?? "none";

  const handleTypeChange = (nextType: string) => {
    if (nextType === "none") {
      onChange(null);
      return;
    }
    const rType = nextType as RecurrenceType;
    onChange({
      recurrence_type: rType,
      interval_value: rType === "custom_interval" ? 2 : 1,
      weekdays: rType === "custom_weekdays" ? [0, 2, 4] : null,
      day_of_month: null,
      end_type: value?.end_type ?? "never",
      end_date: value?.end_date ?? null,
      max_occurrences: value?.max_occurrences ?? null,
    });
  };

  const toggleWeekday = (day: number) => {
    if (!value) return;
    const prev = value.weekdays ?? [];
    const next = prev.includes(day)
      ? prev.filter((d) => d !== day)
      : [...prev, day].sort((a, b) => a - b);
    onChange({ ...value, weekdays: next });
  };

  return (
    <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="task-recurrence-type"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]"
        >
          <Repeat className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Lặp lại công việc</span>
        </label>

        <select
          id="task-recurrence-type"
          value={currentType}
          onChange={(e) => handleTypeChange(e.target.value)}
          className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <option value="none">Không lặp lại</option>
          {(Object.keys(RECURRENCE_LABELS) as RecurrenceType[]).map((key) => (
            <option key={key} value={key}>
              {RECURRENCE_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      {value && (
        <div className="space-y-3 pt-1">
          {value.recurrence_type === "custom_interval" && (
            <Input
              type="number"
              min={1}
              max={365}
              label="Khoảng cách lặp (ngày)"
              value={String(value.interval_value)}
              onChange={(e) =>
                onChange({
                  ...value,
                  interval_value: Math.max(1, Number(e.target.value) || 1),
                })
              }
            />
          )}

          {value.recurrence_type === "custom_weekdays" && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Chọn các thứ lặp lại
              </p>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_OPTIONS.map((w) => {
                  const active = (value.weekdays ?? []).includes(w.value);
                  return (
                    <button
                      key={w.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleWeekday(w.value)}
                      className={cn(
                        "h-8 w-9 rounded-[var(--radius-sm)] border text-xs font-semibold transition-colors",
                        active
                          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                          : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)]",
                      )}
                    >
                      {w.short}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="task-recurrence-end"
                className="text-xs font-medium text-[var(--text-secondary)]"
              >
                Kết thúc lặp
              </label>
              <select
                id="task-recurrence-end"
                value={value.end_type}
                onChange={(e) => {
                  const endType = e.target.value as RecurrenceEndType;
                  onChange({
                    ...value,
                    end_type: endType,
                    end_date: endType === "on_date" ? value.end_date ?? "" : null,
                    max_occurrences: endType === "after_count" ? value.max_occurrences ?? 5 : null,
                  });
                }}
                className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="never">Không bao giờ</option>
                <option value="on_date">Vào ngày cụ thể</option>
                <option value="after_count">Sau N lần lặp</option>
              </select>
            </div>

            {value.end_type === "on_date" && (
              <Input
                type="date"
                label="Ngày kết thúc lặp"
                value={value.end_date ?? ""}
                onChange={(e) => onChange({ ...value, end_date: e.target.value || null })}
              />
            )}

            {value.end_type === "after_count" && (
              <Input
                type="number"
                min={1}
                max={1000}
                label="Số lần lặp tối đa"
                value={String(value.max_occurrences ?? 5)}
                onChange={(e) =>
                  onChange({
                    ...value,
                    max_occurrences: Math.max(1, Number(e.target.value) || 1),
                  })
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
