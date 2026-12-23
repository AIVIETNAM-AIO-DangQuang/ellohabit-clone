import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Đặt lại mật khẩu mới"
      subtitle="Nhập mã khôi phục và mật khẩu mới đạt chuẩn bảo mật"
      footerText="Quay lại trang đăng nhập?"
      footerLinkLabel="Đăng nhập"
      footerLinkHref="/login"
    >
      <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
