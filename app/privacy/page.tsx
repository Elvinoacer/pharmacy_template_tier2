import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";
import {
  AtmosphericCanvas,
  GlimmerCard,
  ScrollProgressRail,
} from "@/app/components/motion";
import PageHero from "../components/PageHero";
import { platform } from "../lib/data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${platform.legalName}.`,
  alternates: { canonical: "/privacy" },
};

const sections = [
  ["responsibility", "Who is responsible"],
  ["information", "Information we process"],
  ["use", "How we use information"],
  ["health", "Health information"],
  ["ai", "AI-assisted features"],
  ["sharing", "Service providers"],
  ["retention", "Retention & deletion"],
  ["security", "Security"],
  ["rights", "Your rights"],
  ["cookies", "Cookies & analytics"],
  ["contact", "Contact"],
] as const;

const sectionClass =
  "scroll-mt-28 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--elev-1)] sm:p-7";
const headingClass =
  "text-lg font-semibold leading-snug text-[var(--text-primary)]";
const bodyClass =
  "mt-2.5 max-w-[68ch] text-[15px] leading-[1.65] text-[var(--text-secondary)]";

export default function PrivacyPage() {
  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AtmosphericCanvas variant="subtle" />
      <ScrollProgressRail />
      <div className="relative z-10">
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="How information is handled across the Afyvia pharmacy network."
        crumbs={[{ label: "Privacy Policy" }]}
      />

      <section className="px-4 pb-10 sm:px-6 sm:pb-16">
        <div className="mx-auto w-full max-w-[72ch] space-y-5">
          <GlimmerCard>
            <div className="flex items-start gap-3.5 p-4 sm:p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-soft)] text-[var(--brand-primary)]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold text-[var(--text-primary)]">
                  Your privacy across Afyvia
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  This policy explains what information may be processed, why it
                  is used, how it is protected, and the choices available to you.
                </p>
                <p className="mt-2 text-xs font-medium text-[var(--text-tertiary)]">
                  Last updated: September 5, 2026
                </p>
              </div>
            </div>
          </GlimmerCard>

          <nav aria-label="Privacy policy sections">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
              Jump to a section
            </p>
            <div
              data-lenis-prevent-horizontal
              className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:gap-2 sm:overflow-visible"
            >
              {sections.map(([id, label], index) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="afyvia-focus-ring inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-primary)] sm:px-3.5"
                >
                  {index + 1}. {label}
                </a>
              ))}
            </div>
          </nav>

          <div className="space-y-3.5 sm:space-y-4">
            <section id="responsibility" className={sectionClass}>
              <h2 className={headingClass}>1. Who is responsible for your information</h2>
              <p className={bodyClass}>
                {platform.legalName} operates the Afyvia multi-tenant pharmacy platform. Each listed pharmacy controls
                the pharmacy-specific records it creates or receives through its storefront and staff workspace, while
                Afyvia operates the shared platform, security, account, infrastructure and support services. Questions
                can be sent to {platform.email} or {platform.phone}.
              </p>
            </section>

            <section id="information" className={sectionClass}>
              <h2 className={headingClass}>2. Information we may process</h2>
              <ul className="mt-3 max-w-[68ch] space-y-2.5 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
                {[
                  "Account, identity and contact details, including name, email and phone.",
                  "Pharmacy relationships, caregiver relationships and account preferences.",
                  "Prescription, refill, order, dispensing, adherence, screening and vaccination records.",
                  "Symptom check-in messages and optional health-related photos you choose to upload.",
                  "Delivery details, approximate service location and booking information.",
                  "Payment status, M-Pesa transaction references and reconciliation information; we do not need your M-Pesa PIN.",
                  "Customer-support, pharmacist, AI-assistant and other messaging records.",
                  "Loyalty activity, notifications, consent/preferences and audit/security events.",
                  "Technical information needed for security and service operation, such as IP address, browser/device information and logs.",
                ].map((item) => (
                  <li key={item} className="flex min-w-0 items-start gap-2.5">
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section id="use" className={sectionClass}>
              <h2 className={headingClass}>3. How we use information</h2>
              <p className={bodyClass}>
                Information is used to provide pharmacy services; authenticate accounts; process prescriptions,
                refills, orders, bookings and payments; support medication adherence and caregiver features; provide
                customer/pharmacist communication; detect abuse and security incidents; maintain audit records; improve
                reliability; and comply with applicable legal, professional and regulatory obligations.
              </p>
            </section>

            <section id="health" className={sectionClass}>
              <h2 className={headingClass}>4. Health information and emergencies</h2>
              <p className={bodyClass}>
                Prescription, adherence, screening, vaccination, symptom and related records may be sensitive health
                information. Access is restricted by account, pharmacy and role permissions. Optional symptom images
                are stored in private object storage and are served through short-lived application-authorised access.
                Do not use the website or AI assistant as an emergency service. In Kenya call {platform.emergency} or{" "}
                {platform.emergencyAlt} when urgent emergency help is required.
              </p>
            </section>

            <section id="ai" className={sectionClass}>
              <h2 className={headingClass}>5. AI-assisted features</h2>
              <p className={bodyClass}>
                Some features use an external AI model provider to generate educational or support responses. The
                platform is designed to minimise the information sent. Detailed caregiver clinical context is disabled
                by default unless the deployment has explicitly enabled that processing. AI does not replace a
                pharmacist or doctor and must not be used to make emergency, diagnostic or prescribing decisions.
              </p>
            </section>

            <section id="sharing" className={sectionClass}>
              <h2 className={headingClass}>6. Service providers and sharing</h2>
              <p className={bodyClass}>
                We do not sell personal information. Information may be processed by infrastructure, database, object
                storage, communications, push-notification, payment and AI service providers where required to operate
                the service. Pharmacy-specific information is available only to the relevant pharmacy and authorised
                users except where disclosure is required by law, needed to protect safety, or expressly authorised.
              </p>
            </section>

            <section id="retention" className={sectionClass}>
              <h2 className={headingClass}>7. Retention and deletion</h2>
              <p className={bodyClass}>
                Different records have different operational, clinical, financial, security and legal retention needs.
                We retain information only for the applicable purpose and required period, then delete or anonymise it
                where appropriate. Some records may need to be preserved for legal, professional, accounting, fraud or
                audit requirements even after an account is closed.
              </p>
            </section>

            <section id="security" className={sectionClass}>
              <h2 className={headingClass}>8. Security</h2>
              <p className={bodyClass}>
                Controls include tenant isolation, role-based access, database row-level security, protected sessions,
                encrypted integration credentials, private health-media storage, rate limiting and audit logging.
                Security reduces risk but no internet service can guarantee absolute security.
              </p>
            </section>

            <section id="rights" className={sectionClass}>
              <h2 className={headingClass}>9. Your choices and rights</h2>
              <p className={bodyClass}>
                Subject to applicable law and record-retention obligations, you may request access, correction,
                deletion or other available controls over personal information. You can also manage communication
                preferences in the product. Requests may require identity verification before information is disclosed
                or changed.
              </p>
            </section>

            <section id="cookies" className={sectionClass}>
              <h2 className={headingClass}>10. Cookies and analytics</h2>
              <p className={bodyClass}>
                Essential cookies are used for security and signed-in functionality. Optional analytics may be used
                when configured to understand product usage and reliability. Browser controls can be used to manage
                non-essential cookies where applicable.
              </p>
            </section>

            <section id="contact" className={sectionClass}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 className={headingClass}>11. Contact</h2>
                  <p className={bodyClass}>
                    Privacy questions or rights requests can be sent directly to our privacy contact.
                  </p>
                </div>
                <a
                  href={`mailto:${platform.email}`}
                  className="afyvia-focus-ring afyvia-tactile inline-flex min-h-10 w-auto shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-on-primary)] transition-colors hover:bg-[var(--brand-primary-hover)] sm:self-center"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email privacy team
                </a>
              </div>
              <p className="mt-3 break-all text-xs text-[var(--text-tertiary)]">
                {platform.email}
              </p>
            </section>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
