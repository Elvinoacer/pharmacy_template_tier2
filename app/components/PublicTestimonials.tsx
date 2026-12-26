import { prisma } from "@/app/lib/db";
import { Star } from "lucide-react";
import { formatDateTime } from "@/app/lib/time";

/**
 * Public testimonials — pulls feedback where staff have marked `isPublic=true`
 * AND responded. Renders up to 6 most recent on the public site.
 */
export async function PublicTestimonials({ limit = 6 }: { limit?: number }) {
  let items: Array<{
    id: string;
    name: string | null;
    rating: number | null;
    title: string | null;
    body: string;
    staffResponse: string | null;
    createdAt: Date;
  }> = [];

  try {
    items = await prisma.feedback.findMany({
      where: {
        isPublic: true,
        status: "responded",
        staffResponse: { not: null },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  } catch {
    return null;
  }

  if (items.length === 0) return null;

  return (
    <section className="px-4 py-12 sm:px-6 md:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--brand-primary)]">
            Patient feedback
          </p>
          <h2
            className="mt-2 text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight text-[var(--text-primary)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            What our customers say
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Real feedback from patients, shared with their permission.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <figure
              key={f.id}
              className="flex min-w-0 flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--elev-1)]"
            >
              {f.rating != null && f.rating > 0 && (
                <div
                  className="flex items-center gap-0.5"
                  aria-label={`Rated ${f.rating} out of 5`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < f.rating!
                          ? "fill-[var(--accent-warm-icon)] text-[var(--accent-warm-icon)]"
                          : "text-[var(--border-strong)]"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              )}
              {f.title && (
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {f.title}
                </p>
              )}
              <blockquote className="flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                &ldquo;{f.body}&rdquo;
              </blockquote>
              {f.staffResponse && (
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--brand-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--brand-primary)]">
                  <p className="font-semibold">Pharmacy response:</p>
                  <p className="mt-0.5 line-clamp-3 text-[var(--text-primary)]">
                    {f.staffResponse}
                  </p>
                </div>
              )}
              <figcaption className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-tertiary)]">
                <span className="truncate font-semibold text-[var(--text-primary)]">
                  {f.name || "Anonymous"}
                </span>
                <time className="shrink-0">{formatDateTime(f.createdAt)}</time>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
