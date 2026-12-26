"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { cn } from "@/app/lib/cn";
import { useSmoothScroll } from "./SmoothScrollProvider";
import type { StoryChapter } from "./StickyStorySection";
import styles from "./motion.module.css";

export interface ScrollStoryConduitProps {
  chapters: ReadonlyArray<StoryChapter>;
  id?: string;
  eyebrow?: string;
  heading?: string;
  lead?: string;
  className?: string;
  ariaLabel?: string;
  /** Position of the sticky media stage on desktop (`lg+`). Default: "right". */
  mediaSide?: "left" | "right";
  /** Apply subtle dark-mode vignette framing to media stage. Default: true. */
  vignette?: boolean;
}

const TRAILING_CONNECTORS = new Set(["&", "and", "or", "of", "to"]);

function shortTabLabel(chapter: StoryChapter): string {
  const source = chapter.eyebrow?.trim() || chapter.title.trim();
  const words = source.split(/\s+/);
  const picked = words.slice(0, 2);
  while (
    picked.length > 1 &&
    TRAILING_CONNECTORS.has(picked[picked.length - 1].toLowerCase())
  ) {
    picked.pop();
  }
  const label = picked.join(" ");
  return label.length > 14 ? words[0] : label;
}

/**
 * Neon-inspired scroll-drawn vertical light conduit storytelling section.
 * - Desktop (`>=1024px`): single passive rAF scroll listener drives a `scaleY`
 *   sapphire-to-copper beam down the chapter rail, lighting each step node
 *   with a dual-layer glow halo and lifting text opacity (`0.38 -> 1.0`) as the
 *   beam passes. Paired with a sticky cross-fading media stage and jump rail.
 * - Mobile (`<1024px`): compact interactive tabbed story switcher (`role="tablist"`
 *   with glowing horizontal `scaleX` conduit bar + single active `role="tabpanel"`),
 *   eliminating tall stacked chapter elongation.
 */
export function ScrollStoryConduit({
  chapters,
  id,
  eyebrow,
  heading,
  lead,
  className,
  ariaLabel = "Story chapters",
  mediaSide = "right",
  vignette = true,
}: ScrollStoryConduitProps) {
  const lenis = useSmoothScroll();
  const [activeIndex, setActiveIndex] = useState(0);
  const [litMask, setLitMask] = useState<number>(0);

  const railListRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const blockRefs = useRef<Array<HTMLElement | null>>([]);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isManualJumpRef = useRef(false);
  const jumpTimerRef = useRef<number | null>(null);
  const lastActiveRef = useRef(0);
  const lastLitMaskRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    const railList = railListRef.current;
    if (!track || !railList || typeof window === "undefined" || chapters.length === 0) {
      return;
    }

    const desktopQuery = window.matchMedia?.("(min-width: 1024px)");
    const reducedQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    let rafId: number | null = null;

    const applyReduced = () => {
      track.style.setProperty("--beam-progress", "1");
      track.style.setProperty("--spark-opacity", "0");
      const allLit = (1 << chapters.length) - 1;
      if (lastLitMaskRef.current !== allLit) {
        lastLitMaskRef.current = allLit;
        setLitMask(allLit);
      }
    };

    const update = () => {
      rafId = null;
      if (!desktopQuery?.matches) return;

      if (reducedQuery?.matches) {
        applyReduced();
        return;
      }

      const trackRect = track.getBoundingClientRect();
      const trackH = trackRect.height;
      if (trackH <= 0) return;

      const viewH = window.innerHeight || 1;
      const focusLine = viewH * 0.56;
      const rawProgress = (focusLine - trackRect.top) / trackH;
      const progress = Math.min(Math.max(rawProgress, 0), 1);

      track.style.setProperty("--beam-progress", progress.toFixed(4));
      track.style.setProperty("--conduit-h", `${trackH.toFixed(1)}px`);
      track.style.setProperty(
        "--spark-opacity",
        progress > 0.01 && progress < 0.995 ? "1" : "0",
      );

      let nextLitMask = 1; // Step 01 starts softly lit as an entry anchor
      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;

      for (let i = 0; i < chapters.length; i += 1) {
        const block = blockRefs.current[i];
        if (!block) continue;
        const rect = block.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const nodeThreshold = Math.min(
          Math.max((centerY - trackRect.top) / trackH, 0),
          1,
        );
        if (progress >= nodeThreshold - 0.03) {
          nextLitMask |= 1 << i;
        }
        const dist = Math.abs(centerY - focusLine);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }

      if (nextLitMask !== lastLitMaskRef.current) {
        lastLitMaskRef.current = nextLitMask;
        setLitMask(nextLitMask);
      }

      if (!isManualJumpRef.current && closestIdx !== lastActiveRef.current) {
        lastActiveRef.current = closestIdx;
        setActiveIndex(closestIdx);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, [chapters.length]);

  const jumpToChapter = useCallback(
    (index: number, scroll = true) => {
      const clamped = Math.min(Math.max(index, 0), chapters.length - 1);
      lastActiveRef.current = clamped;
      setActiveIndex(clamped);

      if (typeof window === "undefined") return;

      if (!scroll) {
        window.requestAnimationFrame(() => {
          lenis?.resize();
        });
        return;
      }

      const target = blockRefs.current[clamped];
      if (!target) return;

      isManualJumpRef.current = true;
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }

      const reducedMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (lenis && !reducedMotion) {
        lenis.scrollTo(target, { offset: -Math.round(window.innerHeight * 0.24) });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "center",
        });
      }

      jumpTimerRef.current = window.setTimeout(() => {
        isManualJumpRef.current = false;
      }, 700);
    },
    [chapters.length, lenis],
  );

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

  const onMobileTabKeyDown = useCallback(
    (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
      let nextIndex = -1;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % chapters.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + chapters.length) % chapters.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = chapters.length - 1;
      }
      if (nextIndex >= 0) {
        event.preventDefault();
        jumpToChapter(nextIndex, false);
        tabRefs.current[nextIndex]?.focus();
      }
    },
    [chapters.length, jumpToChapter],
  );

  if (chapters.length === 0) return null;

  const safeActiveIndex = Math.min(activeIndex, chapters.length - 1);
  const activeChapter = chapters[safeActiveIndex];
  const activeLabel =
    activeChapter.indexLabel ?? String(safeActiveIndex + 1).padStart(2, "0");
  const progressScale = (safeActiveIndex + 1) / chapters.length;
  const tabBaseId = id ?? "story-conduit";

  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={cn(styles.conduitSection, className)}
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

      {/* Mobile / Tablet compact interactive tabbed switcher (<1024px) */}
      <div className={styles.conduitMobile}>
        <div className={styles.conduitTabShell}>
          <div
            role="tablist"
            aria-label={ariaLabel}
            className={styles.conduitTabList}
          >
            {chapters.map((chapter, index) => {
              const label =
                chapter.indexLabel ?? String(index + 1).padStart(2, "0");
              const isSelected = index === safeActiveIndex;
              return (
                <button
                  key={chapter.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`${tabBaseId}-tab-${chapter.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${tabBaseId}-panel-${chapter.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  aria-label={`Step ${label}: ${chapter.title}`}
                  onClick={() => jumpToChapter(index, false)}
                  onKeyDown={(e) => onMobileTabKeyDown(index, e)}
                  className={cn(
                    styles.conduitTab,
                    isSelected && styles.conduitTabActive,
                  )}
                >
                  <span className={styles.conduitTabIdx}>{label}</span>
                  <span className={styles.conduitTabLabel}>
                    {shortTabLabel(chapter)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className={styles.conduitMobileTrack} aria-hidden="true">
            <div
              className={styles.conduitMobileFill}
              style={{ transform: `scaleX(${progressScale})` }}
            />
          </div>
        </div>

        <article
          key={activeChapter.id}
          id={`${tabBaseId}-panel-${activeChapter.id}`}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-tab-${activeChapter.id}`}
          className={styles.conduitMobilePanel}
        >
          <div
            className={cn(
              styles.conduitMobileMedia,
              vignette && styles.conduitMobileMediaVignette,
            )}
          >
            <img
              src={activeChapter.imageSrc}
              alt={activeChapter.imageAlt}
              loading="eager"
              decoding="async"
              className={styles.conduitMobileImg}
            />
          </div>
          <div className={styles.conduitMobileBody}>
            <span className={styles.storyChapterIndex}>
              {activeLabel}
              {activeChapter.eyebrow ? ` · ${activeChapter.eyebrow}` : ""}
            </span>
            <h3 className={styles.storyChapterTitle}>{activeChapter.title}</h3>
            <p className={styles.storyChapterDesc}>
              {activeChapter.description}
            </p>
            {activeChapter.preview && (
              <div className={styles.storyPreviewSlot}>
                {activeChapter.preview}
              </div>
            )}
            {activeChapter.action && (
              <div className={styles.storyActionSlot}>
                {activeChapter.action}
              </div>
            )}
          </div>
        </article>
      </div>

      {/* Desktop scroll-drawn vertical light conduit (>=1024px) */}
      <div
        className={cn(
          styles.conduitDesktop,
          mediaSide === "left" && styles.conduitMediaLeft,
        )}
      >
        <div className={styles.conduitNarrativeCol}>
          <nav
            aria-label={`${ariaLabel} jump indicators`}
            className={styles.storyRailNav}
          >
            {chapters.map((chapter, index) => {
              const label =
                chapter.indexLabel ?? String(index + 1).padStart(2, "0");
              const isActive = index === safeActiveIndex;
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

          <div ref={railListRef} className={styles.conduitRailList}>
            <div ref={trackRef} className={styles.conduitTrack} aria-hidden="true">
              <div className={styles.conduitBeam} />
              <div className={styles.conduitSpark} />
            </div>

            {chapters.map((chapter, index) => {
              const label =
                chapter.indexLabel ?? String(index + 1).padStart(2, "0");
              const isActive = index === safeActiveIndex;
              const isLit = (litMask & (1 << index)) !== 0 || index === 0;
              return (
                <article
                  key={chapter.id}
                  ref={(el) => {
                    blockRefs.current[index] = el;
                  }}
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => jumpToChapter(index, true)}
                  className={cn(
                    styles.conduitChapter,
                    isLit && styles.conduitChapterLit,
                    isActive && styles.conduitChapterActive,
                  )}
                >
                  <span
                    className={cn(
                      styles.conduitNode,
                      isLit && styles.conduitNodeLit,
                      isActive && styles.conduitNodeActive,
                    )}
                    aria-hidden="true"
                  >
                    <span className={styles.conduitNodeHalo} />
                    <span className={styles.conduitNodeCore} />
                  </span>

                  <span className={styles.storyChapterIndex}>
                    {label}
                    {chapter.eyebrow ? ` · ${chapter.eyebrow}` : ""}
                  </span>
                  <h3 className={styles.storyChapterBlockTitle}>
                    {chapter.title}
                  </h3>
                  <p className={styles.storyChapterDesc}>
                    {chapter.description}
                  </p>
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

        <div className={styles.conduitMediaCol}>
          <div
            className={cn(
              styles.conduitStageFrame,
              vignette && styles.conduitStageVignette,
            )}
          >
            {chapters.map((chapter, index) => {
              const isActive = index === safeActiveIndex;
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
                    className={styles.conduitStageImg}
                  />
                </div>
              );
            })}

            {activeChapter?.mediaCaption && (
              <div className={styles.storyStageCaption} aria-live="polite">
                <span className={styles.storyChapterIndex}>{activeLabel}</span>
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
