import { AuthCard } from "@/features/auth/components/AuthCard";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthCard
      title="Tạo tài khoản"
      subtitle="Tập trung, phát triển và sống tốt hơn cùng HelloHabit"
      footerText="Đã có tài khoản?"
      footerLinkLabel="Đăng nhập"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthCard>
  );
}
