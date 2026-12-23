"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { authApi } from "@/features/auth/api";
import { AUTH_ME_QUERY_KEY } from "@/features/auth/hooks/useAuth";
import { registerSchema, type RegisterFormValues } from "@/features/auth/schemas";
import { detectBrowserTimezone } from "@/lib/date-tz";
import { ApiRequestError } from "@/types/api";

export function RegisterForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      display_name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const response = await authApi.register({
        display_name: values.display_name,
        email: values.email,
        password: values.password,
        timezone: detectBrowserTimezone(),
      });
      queryClient.setQueryData(AUTH_ME_QUERY_KEY, response.data);
      router.replace("/dashboard");
    } catch (error) {
      if (error instanceof ApiRequestError) {
        for (const detail of error.details) {
          if (
            detail.field === "display_name" ||
            detail.field === "email" ||
            detail.field === "password"
          ) {
            setError(detail.field, { message: detail.reason });
          }
        }
        setServerError(error.message);
      } else {
        setServerError("Không thể kết nối tới máy chủ. Vui lòng thử lại.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {serverError}
        </div>
      )}

      <div>
        <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium">
          Tên hiển thị
        </label>
        <input
          id="reg-name"
          type="text"
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          aria-invalid={Boolean(errors.display_name)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm outline-none transition-colors focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          {...register("display_name")}
        />
        {errors.display_name && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {errors.display_name.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium">
          Email
        </label>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          placeholder="ban@example.com"
          aria-invalid={Boolean(errors.email)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm outline-none transition-colors focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          {...register("email")}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium">
          Mật khẩu
        </label>
        <input
          id="reg-password"
          type="password"
          autoComplete="new-password"
          placeholder="Ít nhất 8 ký tự (gồm chữ & số)"
          aria-invalid={Boolean(errors.password)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm outline-none transition-colors focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          {...register("password")}
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-confirm" className="mb-1.5 block text-sm font-medium">
          Xác nhận mật khẩu
        </label>
        <input
          id="reg-confirm"
          type="password"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          aria-invalid={Boolean(errors.confirm_password)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm outline-none transition-colors focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          {...register("confirm_password")}
        />
        {errors.confirm_password && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {errors.confirm_password.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-88 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
      </button>
    </form>
  );
}
