import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CtaBanner from "../components/CtaBanner";
import PageHero from "../components/PageHero";
import { AtmosphericCanvas, EditorialReveal, GlimmerCard } from "../components/motion";
import { articles, platform } from "../lib/data";
import styles from "./HealthSurface.module.css";

export const metadata: Metadata = {
  title: "Health Library",
  description: `Educational health articles from ${platform.name} pharmacists — medication safety, wellness, and seasonal advice.`,
  alternates: { canonical: "/health" },
};

export default async function HealthLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const categories = Array.from(new Set(articles.map((a) => a.category)));
  const activeCategory = category && categories.includes(category) ? category : null;
  const visibleArticles = activeCategory
    ? articles.filter((a) => a.category === activeCategory)
    : articles;
  const [leadArticle, ...restArticles] = visibleArticles;

  return (
    <div className={styles.healthSurface}>
      <div className={styles.heroWrap}>
        <PageHero
          eyebrow="Health library"
          title="Clear health information you can use"
          description="Pharmacist-reviewed guides on medicines, prevention, and everyday care."
          crumbs={[{ label: "Health Library" }]}
        />
      </div>

      <section className={styles.categorySection} aria-label="Health topics">
        <div className={styles.categoryRow} data-lenis-prevent-horizontal>
          <Link
            href="/health"
            aria-current={!activeCategory ? "true" : undefined}
            className={`${styles.categoryChip} ${!activeCategory ? styles.categoryChipActive : ""}`}
          >
            All topics
          </Link>
          {categories.map((c) => {
            const isActive = activeCategory === c;
            return (
              <Link
                key={c}
                href={`/health?category=${encodeURIComponent(c)}`}
                aria-current={isActive ? "true" : undefined}
                className={`${styles.categoryChip} ${isActive ? styles.categoryChipActive : ""}`}
              >
                {c}
              </Link>
            );
          })}
        </div>
      </section>

      <section className={styles.articleSection}>
        <AtmosphericCanvas variant="subtle" />
        <div className={styles.articleWrap}>
          {leadArticle ? (
            <EditorialReveal immediate offsetY={12}>
              <GlimmerCard as="article" className={styles.leadCardGlimmer}>
                <Link href={`/health/${leadArticle.slug}`} className={styles.leadCard}>
                  <div className={`${styles.leadCardImage} afyvia-media-plate`}>
                    <Image
                      src="/images/studio/care-preventive.webp"
                      alt="Preventive wellness still life with stethoscope, glass carafe, amber dropper, and porcelain cup"
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 767px) 100vw, 56vw"
                    />
                  </div>
                  <div className={styles.leadCardBody}>
                    <p className={styles.leadKicker}>
                      Featured guide · {leadArticle.category}
                    </p>
                    <h2 className={styles.leadCardTitle}>{leadArticle.title}</h2>
                    <p className={styles.leadCardExcerpt}>{leadArticle.excerpt}</p>
                    <div className={styles.leadCardFooter}>
                      <span className={styles.leadCardMeta}>
                        {leadArticle.readTime} · {leadArticle.date}
                      </span>
                      <span className={styles.articleLink}>
                        Read guide <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </GlimmerCard>
            </EditorialReveal>
          ) : null}

          {restArticles.length > 0 ? (
            <EditorialReveal offsetY={12} delay={60}>
              <div className={styles.articleGrid}>
                {restArticles.map((a) => (
                  <Link key={a.slug} href={`/health/${a.slug}`} className={styles.articleCard}>
                    <div className={styles.articleImage}>
                      <Image
                        src={a.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 639px) 108px, (max-width: 1023px) 50vw, 33vw"
                      />
                    </div>
                    <div className={styles.articleBody}>
                      <p className={styles.articleMeta}>
                        {a.category} · {a.readTime} · {a.date}
                      </p>
                      <h2 className={styles.articleTitle}>{a.title}</h2>
                      <p className={styles.articleExcerpt}>{a.excerpt}</p>
                      <span className={styles.articleLink}>
                        Read article <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </EditorialReveal>
          ) : null}
        </div>
      </section>

      <CtaBanner
        title="Have a health question?"
        description="Speak with our pharmacists during open hours."
      />
    </div>
  );
}
