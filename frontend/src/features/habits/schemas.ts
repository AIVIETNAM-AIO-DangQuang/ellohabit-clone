import { z } from "zod";

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên danh mục.")
    .max(40, "Tên danh mục tối đa 40 ký tự."),
  icon: z.string().min(1).max(40),
  color: z.string().min(1).max(32),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const habitReminderFormSchema = z.object({
  reminder_time: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Định dạng giờ không hợp lệ (HH:MM)."),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1, "Chọn ít nhất 1 ngày."),
  enabled: z.boolean(),
});

export const habitFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập tên thói quen.")
      .max(80, "Tên thói quen tối đa 80 ký tự."),
    description: z.string().max(500, "Mô tả tối đa 500 ký tự.").optional(),
    category_id: z.string().nullable().optional(),
    icon: z.string().min(1),
    color: z.string().min(1),
    tracking_type: z.enum(["binary", "count"]),
    goal_direction: z.enum(["positive", "reduce"]),
    target_value: z.coerce
      .number()
      .positive("Mục tiêu phải lớn hơn 0.")
      .max(1_000_000, "Mục tiêu tối đa 1.000.000."),
    unit: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập đơn vị.")
      .max(20, "Đơn vị tối đa 20 ký tự."),
    increment_step: z.coerce
      .number()
      .positive("Bước tăng phải lớn hơn 0.")
      .max(1_000_000, "Bước tăng quá lớn."),
    goal_period: z.enum(["daily", "weekly", "monthly", "yearly"]),
    frequency_type: z.enum([
      "every_day",
      "specific_weekdays",
      "days_per_week",
      "custom_interval",
    ]),
    schedule_weekdays: z.array(z.number().int().min(0).max(6)).optional(),
    schedule_days_per_week: z.coerce.number().int().min(1).max(7).nullable().optional(),
    custom_interval_days: z.coerce.number().int().min(2).max(365).nullable().optional(),
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày bắt đầu không hợp lệ."),
  })
  .superRefine((data, ctx) => {
    if (data.frequency_type === "specific_weekdays" && (!data.schedule_weekdays || data.schedule_weekdays.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["schedule_weekdays"],
        message: "Vui lòng chọn ít nhất 1 thứ trong tuần.",
      });
    }
    if (data.frequency_type === "days_per_week" && !data.schedule_days_per_week) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["schedule_days_per_week"],
        message: "Vui lòng nhập số ngày mỗi tuần (1–7).",
      });
    }
    if (data.frequency_type === "custom_interval" && !data.custom_interval_days) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["custom_interval_days"],
        message: "Vui lòng nhập chu kỳ lặp (2–365 ngày).",
      });
    }
  });

export type HabitFormValues = z.infer<typeof habitFormSchema>;

export const manualEntrySchema = z.object({
  amount: z.coerce
    .number()
    .positive("Số lượng phải lớn hơn 0.")
    .max(1_000_000, "Số lượng tối đa 1.000.000."),
  note: z.string().max(500, "Ghi chú tối đa 500 ký tự.").optional(),
});

export type ManualEntryFormValues = z.infer<typeof manualEntrySchema>;
