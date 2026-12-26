import type { Metadata } from "next";
import Link from "next/link";
import { ScrollProgressRail } from "@/app/components/motion";
import PageHero from "../components/PageHero";
import { platform } from "../lib/data";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service for ${platform.legalName}.`,
  alternates: { canonical: "/terms" },
};

const sections = [
  { id: "acceptance", label: "Acceptance" },
  { id: "informational-purpose", label: "Informational purpose" },
  { id: "orders-payments", label: "Orders & payments" },
  { id: "form-submissions", label: "Form submissions" },
  { id: "intellectual-property", label: "Intellectual property" },
  { id: "warranties", label: "Warranties" },
  { id: "liability", label: "Liability" },
  { id: "changes", label: "Changes" },
  { id: "contact", label: "Contact" },
] as const;

const sectionClass =
  "scroll-mt-28 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:p-7";
const headingClass =
  "text-lg font-semibold leading-snug text-[var(--text-primary)]";
const bodyClass =
  "mt-2.5 max-w-[68ch] text-[15px] leading-[1.65] text-[var(--text-secondary)]";

export default function TermsPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <ScrollProgressRail />
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
        description="Please read these terms before using this website."
        crumbs={[{ label: "Terms of Service" }]}
      />

      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto w-full max-w-[72ch] space-y-6">
          <div className="flex flex-col gap-3 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-[var(--text-tertiary)]">
              Last updated: August 24, 2026
            </p>
            <Link
              href="/privacy"
              className="afyvia-focus-ring afyvia-tactile inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] sm:w-auto"
            >
              View Privacy Policy
            </Link>
          </div>

          <nav aria-label="Terms sections">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
              Jump to a section
            </p>
            <div className="flex flex-wrap gap-2">
              {sections.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="afyvia-focus-ring inline-flex min-h-10 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)]"
                >
                  {index + 1}. {section.label}
                </a>
              ))}
            </div>
          </nav>

          <div className="space-y-4">
            <section id="acceptance" className={sectionClass}>
              <h2 className={headingClass}>1. Acceptance</h2>
              <p className={bodyClass}>
                By accessing this website you agree to these Terms of Service and our{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-[var(--brand-primary)] underline-offset-4 hover:underline"
                >
                  Privacy Policy
                </Link>
                . If you do not agree, please do not use the site.
              </p>
            </section>

            <section id="informational-purpose" className={sectionClass}>
              <h2 className={headingClass}>2. Informational purpose</h2>
              <p className={bodyClass}>
                Content on this website is for general information and education. It is not medical advice, diagnosis,
                or treatment. Always consult a licensed pharmacist or physician for decisions about your health. In an
                emergency in Kenya, call {platform.emergency} or {platform.emergencyAlt}.
              </p>
            </section>

            <section id="orders-payments" className={sectionClass}>
              <h2 className={headingClass}>3. Orders, reservations and payments</h2>
              <p className={bodyClass}>
                Participating pharmacies may offer online reservations and M-Pesa payments for non-prescription items
                through this website. Prescription medicines require a valid prescription and are fulfilled by the
                pharmacy after pharmacist review. Refill and delivery forms are requests and do not guarantee
                fulfilment, pricing, or insurance coverage. Payments for reservations may be refunded per the
                cancelling pharmacy&apos;s policy.
              </p>
            </section>

            <section id="form-submissions" className={sectionClass}>
              <h2 className={headingClass}>4. Form submissions</h2>
              <p className={bodyClass}>
                You agree to provide accurate information on contact, refill, delivery, and career forms. Misuse,
                spam, or fraudulent submissions are prohibited. We may refuse or ignore abusive requests.
              </p>
            </section>

            <section id="intellectual-property" className={sectionClass}>
              <h2 className={headingClass}>5. Intellectual property</h2>
              <p className={bodyClass}>
                Site design, text, and branding are owned by {platform.legalName} or its licensors. Stock photographs are
                used under their respective licences (e.g. Unsplash). You may not copy or redistribute site content for
                commercial purposes without permission.
              </p>
            </section>

            <section id="warranties" className={sectionClass}>
              <h2 className={headingClass}>6. Disclaimer of warranties</h2>
              <p className={bodyClass}>
                The website is provided “as is”. We do not warrant uninterrupted availability or error-free content.
                Service descriptions and hours may change without notice.
              </p>
            </section>

            <section id="liability" className={sectionClass}>
              <h2 className={headingClass}>7. Limitation of liability</h2>
              <p className={bodyClass}>
                To the fullest extent permitted by law, {platform.legalName} is not liable for indirect or consequential
                damages arising from use of this website. Nothing in these terms limits liability that cannot be limited
                under applicable law.
              </p>
            </section>

            <section id="changes" className={sectionClass}>
              <h2 className={headingClass}>8. Changes</h2>
              <p className={bodyClass}>
                We may update these terms from time to time. Continued use of the site after changes constitutes
                acceptance of the revised terms.
              </p>
            </section>

            <section id="contact" className={sectionClass}>
              <h2 className={headingClass}>9. Contact</h2>
              <p className={bodyClass}>
                Questions about these terms can be sent to our platform team.
              </p>
              <a
                href={`mailto:${platform.email}`}
                className="afyvia-focus-ring afyvia-tactile mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:w-auto"
              >
                Email {platform.email}
              </a>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
