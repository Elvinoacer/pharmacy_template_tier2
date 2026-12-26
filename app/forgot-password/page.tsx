import Link from "next/link";
import { forgotPasswordAction } from "@/app/actions/auth";
import AuthForm, { AuthField } from "@/app/components/AuthForm";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--bg-canvas)] px-4 py-8 text-[var(--text-primary)] sm:py-12">
      <AuthForm
        action={forgotPasswordAction}
        title="Reset password"
        subtitle="Enter your email and we will send a secure, single-use reset link."
        submitLabel="Send reset link"
        highlights={[
          "Reset links expire after two hours",
          "Your existing sessions stay protected",
          "Contact support if you need help signing in",
        ]}
        footer={
          <p>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-sm px-2 font-semibold text-[var(--brand-primary)] underline-offset-2 hover:text-[var(--brand-primary-hover)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
            >
              Back to sign in
            </Link>
          </p>
        }
      >
        <AuthField label="Email address" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
      </AuthForm>
    </div>
  );
}
