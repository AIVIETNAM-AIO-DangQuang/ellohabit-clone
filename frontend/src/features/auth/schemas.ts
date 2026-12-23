import { z } from "zod";

const passwordPolicy = z
  .string()
  .min(8, "Mật khẩu phải có ít nhất 8 ký tự.")
  .max(128, "Mật khẩu tối đa 128 ký tự.")
  .refine(
    (val) => /[A-Za-z]/.test(val) && /\d/.test(val),
    "Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.",
  );

export const loginSchema = z.object({
  email: z.string().trim().email("Địa chỉ email không đúng định dạng.").max(254),
  password: z.string().min(1, "Vui lòng nhập mật khẩu.").max(128),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    display_name: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập tên hiển thị.")
      .max(80, "Tên hiển thị tối đa 80 ký tự."),
    email: z.string().trim().email("Địa chỉ email không đúng định dạng.").max(254),
    password: passwordPolicy,
    confirm_password: z.string().min(1, "Vui lòng xác nhận mật khẩu."),
  })
  .refine((data) => data.password === data.confirm_password, {
    path: ["confirm_password"],
    message: "Mật khẩu xác nhận không khớp.",
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Địa chỉ email không đúng định dạng.").max(254),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, "Mã khôi phục không hợp lệ."),
    new_password: passwordPolicy,
    confirm_password: z.string().min(1, "Vui lòng xác nhận mật khẩu mới."),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    path: ["confirm_password"],
    message: "Mật khẩu xác nhận không khớp.",
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const updateProfileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, "Tên hiển thị không được để trống.")
    .max(80, "Tên hiển thị tối đa 80 ký tự."),
  avatar_url: z
    .string()
    .trim()
    .max(512, "Đường dẫn tối đa 512 ký tự.")
    .refine(
      (val) => val === "" || /^https?:\/\/.+/.test(val),
      "Đường dẫn ảnh phải bắt đầu bằng http:// hoặc https://.",
    ),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
