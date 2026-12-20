"use client";

import { useEffect, useRef } from "react";
import type { Chapter, ChapterId, TimelineBounds } from "@/domain";
import { formatClock } from "@/lib/experience";
import { Button } from "@/components/ui";
import { TimelineScrubber } from "./timeline-scrubber";
import styles from "./experience-shell.module.css";

export type ChapterNavigationProps = {
  chapters: readonly Chapter[];
  bounds: TimelineBounds;
  minute: number;
  activeChapterId: ChapterId;
  activeChapterTitle: string;
  hasPrevious: boolean;
  hasNext: boolean;
  onSelectChapter: (chapterId: ChapterId) => void;
  onChangeMinute: (minute: number) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function ChapterNavigation({
  chapters,
  bounds,
  minute,
  activeChapterId,
  activeChapterTitle,
  hasPrevious,
  hasNext,
  onSelectChapter,
  onChangeMinute,
  onPrevious,
  onNext,
}: ChapterNavigationProps) {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const activeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const active = activeButtonRef.current;
    if (!strip || !active) return;

    const activeLeft = active.offsetLeft;
    const activeRight = activeLeft + active.offsetWidth;
    const visibleLeft = strip.scrollLeft;
    const visibleRight = visibleLeft + strip.clientWidth;

    if (activeLeft < visibleLeft) {
      strip.scrollLeft = activeLeft;
    } else if (activeRight > visibleRight) {
      strip.scrollLeft = activeRight - strip.clientWidth;
    }
  }, [activeChapterId]);

  return (
    <nav aria-label="Day chapters" className={styles.navigation}>
      <TimelineScrubber
        minute={minute}
        bounds={bounds}
        chapterTitle={activeChapterTitle}
        onChangeMinute={onChangeMinute}
      />

      <div className={styles.chapterControlsRow}>
        <Button
          variant="secondary"
          size="compact"
          onClick={onPrevious}
          disabled={!hasPrevious}
        >
          Previous
        </Button>

        <div ref={stripRef} className={styles.chapterStrip}>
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
                <span className={styles.chapterButtonLabel}>
                  {chapter.title}
                </span>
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
      </div>
    </nav>
  );
}
