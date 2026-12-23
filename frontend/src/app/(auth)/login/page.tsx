import { Suspense } from "react";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { LoginForm } from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthCard
      title="Đăng nhập"
      subtitle="Tiếp tục hành trình xây dựng thói quen mỗi ngày"
      footerText="Chưa có tài khoản?"
      footerLinkLabel="Đăng ký ngay"
      footerLinkHref="/register"
    >
      <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
