"use client";

import { useEffect, useRef } from "react";
import type { Chapter, ChapterId } from "@/domain";
import { formatClock } from "@/lib/experience";
import { Button } from "@/components/ui";
import styles from "./experience-shell.module.css";

export type ChapterNavigationProps = {
  chapters: readonly Chapter[];
  activeChapterId: ChapterId;
  hasPrevious: boolean;
  hasNext: boolean;
  onSelectChapter: (chapterId: ChapterId) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function ChapterNavigation({
  chapters,
  activeChapterId,
  hasPrevious,
  hasNext,
  onSelectChapter,
  onPrevious,
  onNext,
}: ChapterNavigationProps) {
  const activeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = activeButtonRef.current;
    if (!el) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      inline: "nearest",
      block: "nearest",
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activeChapterId]);

  return (
    <nav aria-label="Day chapters" className={styles.navigation}>
      <Button
        variant="secondary"
        size="compact"
        onClick={onPrevious}
        disabled={!hasPrevious}
      >
        Previous
      </Button>

      <div className={styles.chapterStrip}>
        {chapters.map((chapter) => {
          const isActive = chapter.id === activeChapterId;
          return (
            <button
              key={chapter.id}
              ref={isActive ? activeButtonRef : null}
              type="button"
              aria-current={isActive ? "step" : undefined}
              onClick={() => onSelectChapter(chapter.id)}
              className={`${styles.chapterButton} ${
                isActive ? styles.chapterButtonActive : ""
              }`}
            >
              <span className={styles.chapterButtonTime}>
                {formatClock(chapter.startMinute)}
              </span>
              <span className={styles.chapterButtonLabel}>{chapter.title}</span>
            </button>
          );
        })}
      </div>

      <Button
        variant="secondary"
        size="compact"
        onClick={onNext}
        disabled={!hasNext}
      >
        Next
      </Button>
    </nav>
  );
}
