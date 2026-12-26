import Link from "next/link";
import { forgotPasswordAction } from "@/app/actions/auth";
import AuthForm, { AuthField } from "@/app/components/AuthForm";
import { AtmosphericCanvas } from "@/app/components/motion";
import { isSafeInternalPath } from "@/app/lib/session-claim";

export const metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; email?: string }>;
}) {
  const sp = await searchParams;
  const safeNext = isSafeInternalPath(sp.next) ? sp.next : "";
  const initialEmail = typeof sp.email === "string" ? sp.email.trim().slice(0, 254) : "";
  const loginParams = new URLSearchParams();
  if (safeNext) loginParams.set("next", safeNext);
  if (initialEmail) loginParams.set("email", initialEmail);
  const loginHref = loginParams.toString() ? `/login?${loginParams.toString()}` : "/login";

  return (
    <div className="relative isolate flex min-h-[100dvh] items-center justify-center overflow-x-clip bg-[var(--bg-canvas)] px-3 py-5 text-[var(--text-primary)] sm:px-6 sm:py-12">
      <AtmosphericCanvas variant="subtle" />
      <AuthForm
        action={forgotPasswordAction}
        title="Reset password"
        subtitle="Enter your email and we will send a secure, single-use reset link."
        submitLabel="Send reset link"
        hiddenFields={safeNext ? { next: safeNext } : undefined}
        highlights={[
          "Reset links expire after two hours",
          "Your existing sessions stay protected",
          "Contact support if you need help signing in",
        ]}
        footer={
          <p>
            <Link
              href={loginHref}
              className="inline-flex min-h-11 items-center rounded-sm px-2 font-semibold text-[var(--brand-primary)] underline-offset-2 hover:text-[var(--brand-primary-hover)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
            >
              Back to sign in
            </Link>
          </p>
        }
      >
        <AuthField
          label="Email address"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={initialEmail}
        />
      </AuthForm>
    </div>
  );
}
