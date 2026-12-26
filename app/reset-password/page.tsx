import Link from "next/link";
import { resetPasswordAction } from "@/app/actions/auth";
import AuthForm from "@/app/components/AuthForm";
import { AtmosphericCanvas } from "@/app/components/motion";
import ResetPasswordFields from "@/app/components/ResetPasswordFields";
import { isSafeInternalPath } from "@/app/lib/session-claim";

export const metadata = { title: "Set new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; next?: string }>;
}) {
  const sp = await searchParams;
  const token = sp.token || "";
  const safeNext = isSafeInternalPath(sp.next) ? sp.next : "";
  const loginHref = safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : "/login";

  return (
    <div className="relative isolate flex min-h-[100dvh] items-center justify-center overflow-x-clip bg-[var(--bg-canvas)] px-3 py-5 text-[var(--text-primary)] sm:px-6 sm:py-12">
      <AtmosphericCanvas variant="subtle" />
      <AuthForm
        action={resetPasswordAction}
        title="Choose a new password"
        subtitle="Your reset link is single-use and expires after two hours."
        submitLabel="Update password"
        hiddenFields={safeNext ? { token, next: safeNext } : { token }}
        highlights={[
          "Meet every password requirement in real time",
          "Toggle visibility to avoid typing mistakes",
          "Sign in again once your new password is saved",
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
        {!token && (
          <p
            role="alert"
            className="rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--status-danger)_35%,transparent)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm font-medium text-[var(--status-danger)]"
          >
            Missing reset token. Use the link from your email.
          </p>
        )}
        <ResetPasswordFields />
      </AuthForm>
    </div>
  );
}
