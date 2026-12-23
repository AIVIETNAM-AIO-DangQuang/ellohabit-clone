import { AuthCard } from "@/features/auth/components/AuthCard";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Khôi phục mật khẩu"
      subtitle="Nhập email tài khoản để nhận liên kết đặt lại mật khẩu"
      footerText="Nhớ lại mật khẩu rồi?"
      footerLinkLabel="Quay lại đăng nhập"
      footerLinkHref="/login"
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
