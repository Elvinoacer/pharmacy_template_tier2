import Image from "next/image";
import Link from "next/link";
import { FileUp, HeartPulse, Pill, RotateCw, ShieldCheck } from "lucide-react";
import { AtmosphericCanvas } from "@/app/components/motion";
import styles from "./CarePages.module.css";

export type CareSection = "medicines" | "services" | "prescription" | "refill";

const links = [
  { href: "/medicines", label: "Medicines", key: "medicines", Icon: Pill },
  {
    href: "/prescription",
    label: "Prescription",
    key: "prescription",
    Icon: FileUp,
  },
  { href: "/refill", label: "Refills", key: "refill", Icon: RotateCw },
  { href: "/services", label: "Services", key: "services", Icon: HeartPulse },
];

export default function CareHero({
  section,
  eyebrow,
  title,
  accent,
  description,
  imageSrc,
  imageAlt = "",
  caption,
}: {
  section: CareSection;
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  caption?: string;
}) {
  const resolvedSrc =
    imageSrc ??
    (section === "services"
      ? "/images/studio/hero-apothecary.webp"
      : "/images/studio/story-rx-verify.webp");
  const resolvedCaption =
    caption ??
    (section === "services"
      ? "PPB-licensed clinics & vaccines"
      : "Live stock, verified KES prices");

  return (
    <section className={styles.hero}>
      <AtmosphericCanvas variant="hero" />
      <div className={styles.heroCopy}>
        <Link href="/" className={styles.crumb}>
          Afyvia / Care
        </Link>
        <p className={styles.kicker}>{eyebrow}</p>
        <h1>
          {title}
          <br />
          <em>{accent}</em>
        </h1>
        <p className={styles.intro}>{description}</p>
        <nav className={styles.tabs} aria-label="Explore care">
          {links.map(({ href, label, key, Icon }) => (
            <Link
              key={key}
              href={href}
              aria-current={section === key ? "page" : undefined}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <figure className={styles.heroPhoto}>
        <div className={styles.heroImageFrame}>
          <Image
            src={resolvedSrc}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 700px) 100vw, 42vw"
            className={styles.cover}
          />
        </div>
        <figcaption className={styles.photoGlass}>
          <ShieldCheck size={16} className={styles.captionIcon} aria-hidden="true" />
          <span>{resolvedCaption}</span>
        </figcaption>
      </figure>
    </section>
  );
}
