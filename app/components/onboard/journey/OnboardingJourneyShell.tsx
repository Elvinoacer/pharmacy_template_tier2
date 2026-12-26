"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { Stepper } from "@/app/components/ui";
import styles from "@/app/components/onboard/OnboardSurface.module.css";

type PharmacyOnboardingStage =
  | "ACCOUNT"
  | "EMAIL_VERIFICATION"
  | "PHARMACY_DETAILS"
  | "VERIFICATION_INFORMATION"
  | "VERIFICATION_PAYMENT"
  | "FINAL_REVIEW"
  | "AWAITING_ADMIN_REVIEW"
  | "NEEDS_INFORMATION"
  | "REJECTED"
  | "POST_APPROVAL_SETUP"
  | "SERVICE_ACTIVATION"
  | "READY_TO_LAUNCH"
  | "COMPLETE";

type OnboardingChapter =
  | "account"
  | "pharmacy"
  | "verification"
  | "review"
  | "launch";

type JourneyChapterMeta = {
  id: OnboardingChapter;
  label: string;
  description: string;
  stages: PharmacyOnboardingStage[];
};

type OnboardingShellSnapshot = {
  pharmacy: {
    id?: string;
    name: string;
    slug: string | null;
    city?: string | null;
    county?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  } | null;
  user?: {
    id?: string;
    email?: string;
    fullName?: string | null;
  } | null;
};

const JOURNEY_CHAPTERS: JourneyChapterMeta[] = [
  { id: "account", label: "Account", description: "Owner email", stages: ["ACCOUNT", "EMAIL_VERIFICATION"] },
  { id: "pharmacy", label: "Premises", description: "Location & phone", stages: ["PHARMACY_DETAILS"] },
  {
    id: "verification",
    label: "Verification",
    description: "Licence & fee",
    stages: ["VERIFICATION_INFORMATION", "VERIFICATION_PAYMENT", "FINAL_REVIEW"],
  },
  {
    id: "review",
    label: "Review",
    description: "PPB check",
    stages: ["AWAITING_ADMIN_REVIEW", "NEEDS_INFORMATION", "REJECTED"],
  },
  {
    id: "launch",
    label: "Launch",
    description: "Go live",
    stages: ["POST_APPROVAL_SETUP", "SERVICE_ACTIVATION", "READY_TO_LAUNCH", "COMPLETE"],
  },
];

function getChapterForStage(stage: PharmacyOnboardingStage): OnboardingChapter {
  for (const chapter of JOURNEY_CHAPTERS) {
    if (chapter.stages.includes(stage)) return chapter.id;
  }
  return "account";
}

const CHAPTER_INDEX_MAP: Record<OnboardingChapter, number> = {
  account: 0,
  pharmacy: 1,
  verification: 2,
  review: 3,
  launch: 4,
};

type Props = {
  snapshot: OnboardingShellSnapshot;
  activeStage: PharmacyOnboardingStage;
  isReviewEdit?: boolean;
  children: ReactNode;
};

export function OnboardingJourneyShell({
  snapshot,
  activeStage,
  isReviewEdit = false,
  children,
}: Props) {
  const currentChapterId = getChapterForStage(activeStage);
  const currentChapterIdx = CHAPTER_INDEX_MAP[currentChapterId];
  const pharmacy = snapshot.pharmacy;

  return (
    <div className={styles.narrow}>
      {/* Context bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        {pharmacy?.name ? (
          <p className={styles.kicker}>
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{pharmacy.name}</span>
            {pharmacy.slug ? (
              <span className={styles.kickerPath}>· /p/{pharmacy.slug}</span>
            ) : null}
          </p>
        ) : (
          <p className={styles.kicker}>
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Pharmacy verification
          </p>
        )}

        {isReviewEdit ? (
          <Link href="/onboard?stage=review" className={styles.quietLink}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to review
          </Link>
        ) : null}
      </div>

      {/* Clear Stepper Progress (uses canonical UI primitive) */}
      <div className="mb-5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)]">
        <Stepper
          steps={JOURNEY_CHAPTERS.map((chapter) => ({
            id: chapter.id,
            label: chapter.label,
            description: chapter.description,
          }))}
          currentStep={currentChapterIdx}
        />
      </div>

      {/* Active step form */}
      <div id="pharmacy-application" className={styles.work}>
        {children}
      </div>

      {/* Quiet draft reassurance footer */}
      <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-[var(--text-tertiary)]">
        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
        Progress saves automatically. Your pharmacy stays private until approved.
      </p>
    </div>
  );
}
