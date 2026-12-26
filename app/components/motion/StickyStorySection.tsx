"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/app/lib/cn";
import styles from "./motion.module.css";

export interface StoryChapter {
  id: string;
  /** Short tabular index label (e.g. "01"). Defaults to zero-padded position. */
  indexLabel?: string;
  /** Optional micro-kicker above the chapter title. */
  eyebrow?: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  /** Optional compact interactive or static UI fragment shown inside the chapter. */
  preview?: ReactNode;
  /** Optional link or button rendered below the chapter description. */
  action?: ReactNode;
  /** Optional concise caption badge overlaid on the sticky media stage. */
  mediaCaption?: string;
}

export interface StickyStorySectionProps {
  chapters: ReadonlyArray<StoryChapter>;
  id?: string;
  eyebrow?: string;
  heading?: string;
  lead?: string;
  className?: string;
  ariaLabel?: string;
  /** Position of the sticky media stage on desktop (`lg+`). Default: "right". */
  mediaSide?: "left" | "right";
  /** Apply subtle dark-mode vignette framing to light-canvas studio media. */
  vignette?: boolean;
}

/**
 * Calm scroll-controlled sticky editorial storytelling section.
 * - Desktop (`>=1024px`): scrolling narrative chapters tracked via IntersectionObserver
 *   with clickable/keyboard-accessible jump rail paired with a sticky cross-fading media stage.
 * - Mobile (`<1024px`): collapses cleanly into stacked visual editorial cards with zero scroll hijacking.
 */
export function StickyStorySection({
  chapters,
  id,
  eyebrow,
  heading,
  lead,
  className,
  ariaLabel = "Story chapters",
  mediaSide = "right",
  vignette = true,
}: StickyStorySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const blockRefs = useRef<Array<HTMLElement | null>>([]);
  const isManualJumpRef = useRef(false);
  const jumpTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }

    const desktopQuery = window.matchMedia?.("(min-width: 1024px)");
    const nodes = blockRefs.current.filter(
      (node): node is HTMLElement => node !== null,
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!desktopQuery?.matches || isManualJumpRef.current) return;

        let bestIndex = -1;
        let bestRatio = 0;

        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const rawIdx = (entry.target as HTMLElement).dataset.storyIndex;
          const idx = rawIdx ? Number(rawIdx) : -1;
          if (idx >= 0 && entry.intersectionRatio >= bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestIndex = idx;
          }
        }

        if (bestIndex >= 0) {
          setActiveIndex(bestIndex);
        }
      },
      {
        rootMargin: "-32% 0px -42% 0px",
        threshold: [0.1, 0.25, 0.5, 0.75],
      },
    );

    for (const node of nodes) observer.observe(node);

    return () => {
      observer.disconnect();
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, [chapters.length]);

  const jumpToChapter = useCallback((index: number, scroll = true) => {
    const clamped = Math.min(Math.max(index, 0), chapters.length - 1);
    setActiveIndex(clamped);

    if (!scroll || typeof window === "undefined") return;

    const target = blockRefs.current[clamped];
    if (!target) return;

    isManualJumpRef.current = true;
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
    }

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center",
    });

    jumpTimerRef.current = window.setTimeout(() => {
      isManualJumpRef.current = false;
    }, 650);
  }, [chapters.length]);

  const onRailKeyDown = useCallback(
    (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        jumpToChapter((index + 1) % chapters.length);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        jumpToChapter((index - 1 + chapters.length) % chapters.length);
      } else if (event.key === "Home") {
        event.preventDefault();
        jumpToChapter(0);
      } else if (event.key === "End") {
        event.preventDefault();
        jumpToChapter(chapters.length - 1);
      }
    },
    [chapters.length, jumpToChapter],
  );

  if (chapters.length === 0) return null;

  const activeChapter = chapters[Math.min(activeIndex, chapters.length - 1)];
  const progressScale = (activeIndex + 1) / chapters.length;

  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={cn(styles.storySection, className)}
    >
      {(eyebrow || heading || lead) && (
        <div className={styles.storyHeader}>
          {eyebrow && (
            <p className={styles.storyEyebrow}>
              <span className={styles.storyEyebrowRule} aria-hidden="true" />
              <span>{eyebrow}</span>
            </p>
          )}
          {heading && <h2 className={styles.storyHeading}>{heading}</h2>}
          {lead && <p className={styles.storyLead}>{lead}</p>}
        </div>
      )}

      {/* Mobile / Tablet stacked visual cards (<1024px) */}
      <div className={styles.storyMobileList}>
        {chapters.map((chapter, index) => {
          const label = chapter.indexLabel ?? String(index + 1).padStart(2, "0");
          return (
            <article key={chapter.id} className={styles.storyMobileCard}>
              <div
                className={cn(
                  styles.storyMobileMedia,
                  vignette && styles.storyStageVignette,
                )}
              >
                <img
                  src={chapter.imageSrc}
                  alt={chapter.imageAlt}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className={styles.storyMobileImg}
                />
              </div>
              <div className={styles.storyMobileBody}>
                <span className={styles.storyChapterIndex}>
                  {label}
                  {chapter.eyebrow ? ` · ${chapter.eyebrow}` : ""}
                </span>
                <h3 className={styles.storyChapterTitle}>{chapter.title}</h3>
                <p className={styles.storyChapterDesc}>{chapter.description}</p>
                {chapter.preview && (
                  <div className={styles.storyPreviewSlot}>{chapter.preview}</div>
                )}
                {chapter.action && (
                  <div className={styles.storyActionSlot}>{chapter.action}</div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Desktop sticky split storytelling (>=1024px) */}
      <div
        className={cn(
          styles.storyDesktopGrid,
          mediaSide === "left" && styles.storyMediaLeft,
        )}
      >
        <div className={styles.storyNarrativeCol}>
          <nav
            aria-label={`${ariaLabel} jump indicators`}
            className={styles.storyRailNav}
          >
            {chapters.map((chapter, index) => {
              const label =
                chapter.indexLabel ?? String(index + 1).padStart(2, "0");
              const isActive = index === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`Jump to step ${label}: ${chapter.title}`}
                  onClick={() => jumpToChapter(index)}
                  onKeyDown={(e) => onRailKeyDown(index, e)}
                  className={cn(
                    styles.storyRailBtn,
                    isActive && styles.storyRailBtnActive,
                  )}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div>
            {chapters.map((chapter, index) => {
              const label =
                chapter.indexLabel ?? String(index + 1).padStart(2, "0");
              const isActive = index === activeIndex;
              return (
                <article
                  key={chapter.id}
                  ref={(el) => {
                    blockRefs.current[index] = el as HTMLDivElement | null;
                  }}
                  data-story-index={index}
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => jumpToChapter(index, false)}
                  className={cn(
                    styles.storyChapterBlock,
                    isActive && styles.storyChapterBlockActive,
                  )}
                >
                  <span className={styles.storyChapterIndex}>
                    {label}
                    {chapter.eyebrow ? ` · ${chapter.eyebrow}` : ""}
                  </span>
                  <h3 className={styles.storyChapterBlockTitle}>
                    {chapter.title}
                  </h3>
                  <p className={styles.storyChapterDesc}>{chapter.description}</p>
                  {chapter.preview && (
                    <div
                      className={styles.storyPreviewSlot}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {chapter.preview}
                    </div>
                  )}
                  {chapter.action && (
                    <div
                      className={styles.storyActionSlot}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {chapter.action}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <div className={styles.storyMediaCol}>
          <div
            className={cn(
              styles.storyStageFrame,
              vignette && styles.storyStageVignette,
            )}
          >
            {chapters.map((chapter, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={chapter.id}
                  aria-hidden={!isActive}
                  className={cn(
                    styles.storyStageSlide,
                    isActive && styles.storyStageSlideActive,
                  )}
                >
                  <img
                    src={chapter.imageSrc}
                    alt={chapter.imageAlt}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className={styles.storyStageImg}
                  />
                </div>
              );
            })}

            {activeChapter?.mediaCaption && (
              <div className={styles.storyStageCaption} aria-live="polite">
                <span className={styles.storyChapterIndex}>
                  {activeChapter.indexLabel ??
                    String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span>{activeChapter.mediaCaption}</span>
              </div>
            )}

            <div className={styles.storyStageProgressTrack} aria-hidden="true">
              <div
                className={styles.storyStageProgressFill}
                style={{ transform: `scaleX(${progressScale})` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
