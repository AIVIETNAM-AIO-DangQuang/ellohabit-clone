"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { authApi } from "@/features/auth/api";
import { AUTH_ME_QUERY_KEY } from "@/features/auth/hooks/useAuth";
import { updateProfileSchema, type UpdateProfileFormValues } from "@/features/auth/schemas";
import type { AuthMeResponse, UserProfile } from "@/features/auth/types";
import { ApiRequestError } from "@/types/api";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function ProfileCard({ user }: { user: UserProfile }) {
  const queryClient = useQueryClient();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    values: {
      display_name: user.display_name,
      avatar_url: user.avatar_url ?? "",
    },
  });

  const onSubmit = async (values: UpdateProfileFormValues) => {
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await authApi.updateProfile({
        display_name: values.display_name,
        avatar_url: values.avatar_url === "" ? null : values.avatar_url,
      });
      queryClient.setQueryData<AuthMeResponse | undefined>(AUTH_ME_QUERY_KEY, (prev) =>
        prev ? { ...prev, user: res.data } : prev,
      );
      setStatusMsg("Đã cập nhật hồ sơ thành công.");
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setErrorMsg(error.message);
      } else {
        setErrorMsg("Không thể cập nhật hồ sơ. Vui lòng thử lại.");
      }
    }
  };

  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
      <div className="mb-6 flex items-center gap-4">
        <div
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-lg font-semibold text-white"
        >
          {getInitials(user.display_name)}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">{user.display_name}</h2>
          <p className="truncate text-sm text-[var(--text-secondary)]">{user.email}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {errorMsg && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {statusMsg}
          </div>
        )}

        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium">
            Tên hiển thị
          </label>
          <input
            id="profile-name"
            type="text"
            aria-invalid={Boolean(errors.display_name)}
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm outline-none transition-colors focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            {...register("display_name")}
          />
          {errors.display_name && (
            <p className="mt-1 text-xs text-red-600">{errors.display_name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="profile-avatar" className="mb-1.5 block text-sm font-medium">
            URL ảnh đại diện (không bắt buộc)
          </label>
          <input
            id="profile-avatar"
            type="url"
            placeholder="https://example.com/avatar.png"
            aria-invalid={Boolean(errors.avatar_url)}
            className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm outline-none transition-colors focus:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            {...register("avatar_url")}
          />
          {errors.avatar_url && (
            <p className="mt-1 text-xs text-red-600">{errors.avatar_url.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="flex h-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-ink)] px-5 text-sm font-semibold text-[var(--brand-ink-fg)] transition-opacity hover:opacity-88 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </form>
    </section>
  );
}
