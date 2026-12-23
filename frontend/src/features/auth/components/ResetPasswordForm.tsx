"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { authApi } from "@/features/auth/api";
import { resetPasswordSchema, type ResetPasswordFormValues } from "@/features/auth/schemas";
import { ApiRequestError } from "@/types/api";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: searchParams.get("token") ?? "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    try {
      const res = await authApi.confirmPasswordReset({
        token: values.token,
        new_password: values.new_password,
      });
      setSuccessMessage(res.data.message);
      setTimeout(() => router.replace("/login"), 1200);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setServerError(error.message);
      } else {
        setServerError("Không thể đặt lại mật khẩu. Vui lòng thử lại.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}
      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
        >
          {successMessage}
        </div>
      )}

      <div>
        <label htmlFor="reset-token" className="mb-1.5 block text-sm font-medium">
          Mã khôi phục
        </label>
        <input
          id="reset-token"
          type="text"
          aria-invalid={Boolean(errors.token)}
          className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 text-sm outline-none focus:border-[var(--brand-primary)]"
          {...register("token")}
        />
        {errors.token && <p className="mt-1 text-xs text-red-600">{errors.token.message}</p>}
      </div>

      <div>
        <label htmlFor="reset-pw" className="mb-1.5 block text-sm font-medium">
          Mật khẩu mới
        </label>
        <input
          id="reset-pw"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.new_password)}
          className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 text-sm outline-none focus:border-[var(--brand-primary)]"
          {...register("new_password")}
        />
        {errors.new_password && (
          <p className="mt-1 text-xs text-red-600">{errors.new_password.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="reset-confirm" className="mb-1.5 block text-sm font-medium">
          Xác nhận mật khẩu mới
        </label>
        <input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirm_password)}
          className="h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 text-sm outline-none focus:border-[var(--brand-primary)]"
          {...register("confirm_password")}
        />
        {errors.confirm_password && (
          <p className="mt-1 text-xs text-red-600">{errors.confirm_password.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
      </button>
    </form>
  );
}
