export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow ? (
        <p
          className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent-warm)] ${
            align === "center" ? "justify-center" : ""
          }`}
        >
          <span className="h-px w-5 bg-[var(--accent-warm)]/60" aria-hidden="true" />
          {eyebrow}
        </p>
      ) : null}
      <h2
        className="mt-2 text-balance text-[clamp(1.6rem,3.4vw,2.6rem)] font-medium leading-[1.09] tracking-[-0.026em] text-[var(--text-primary)]"
        style={{ fontFamily: "var(--font-display), serif" }}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-2.5 max-w-[54ch] text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base ${
            align === "center" ? "mx-auto" : ""
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
