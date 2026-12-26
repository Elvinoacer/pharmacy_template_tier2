import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AtmosphericCanvas } from "@/app/components/motion";
import styles from "@/app/components/onboard/OnboardSurface.module.css";

export default function OnboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${styles.page} ${styles.onboardPage}`}>
      <AtmosphericCanvas variant="subtle" />
      <nav className={`${styles.joinNav} relative z-[1]`} aria-label="Pharmacy onboarding">
        <Link href="/for-pharmacies" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]">
          <ArrowLeft size={16} aria-hidden="true" />
          <strong>Afyvia</strong>
          <span>for pharmacies</span>
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
          <ShieldCheck size={15} className="text-[var(--brand-primary)]" aria-hidden="true" />
          Secure application
        </span>
      </nav>
      <main className="relative z-[1]">{children}</main>
    </div>
  );
}
