import styles from "./LandingEditorial.module.css";

const TICKER_ITEMS = [
  "PPB-licensed pharmacies",
  "Live shelf availability",
  "Clear KES pricing",
  "M-Pesa checkout",
  "Pickup or doorstep delivery",
  "Refill reminders",
  "WhatsApp pharmacist handoff",
] as const;

/**
 * Calm infinite trust ticker between the hero and the pathway bento.
 * Pure CSS motion — no client JavaScript. The moving strips are hidden
 * from assistive tech; the semantics live in the static list below.
 */
export default function TrustMarquee() {
  return (
    <div className={styles.marqueeBand} aria-hidden="true">
      <div className={`${styles.marqueeTrack} py-3.5`}>
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            className="flex items-center gap-7 pr-7"
            aria-hidden="true"
          >
            {TICKER_ITEMS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-7 whitespace-nowrap"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                  {item}
                </span>
                <span className={styles.tickDot} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
