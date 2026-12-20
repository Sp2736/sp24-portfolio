"use client";

import { useEffect, useRef } from "react";
import type { Chapter, ContentEntry } from "@/domain";
import { Surface } from "@/components/ui";
import { ContentSummary } from "./content-summary";
import styles from "./experience-shell.module.css";

export type ChapterPanelProps = {
  chapter: Chapter;
  chapterNumber: number;
  totalChapters: number;
  formattedTime: string;
  roomTitle: string;
  content: readonly ContentEntry[];
};

export function ChapterPanel({
  chapter,
  chapterNumber,
  totalChapters,
  formattedTime,
  roomTitle,
  content,
}: ChapterPanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.scrollTop = 0;
    }
  }, [chapter.id]);

  const indexLabel = `${String(chapterNumber).padStart(2, "0")} / ${String(
    totalChapters,
  ).padStart(2, "0")}`;

  return (
    <section
      ref={panelRef}
      id="chapter-content"
      aria-labelledby="chapter-panel-heading"
      aria-label={`${chapter.title} chapter content`}
      tabIndex={-1}
      className={styles.panel}
    >
      <header className={styles.panelHeader}>
        <p className={styles.panelMeta}>
          <span>{indexLabel}</span>
          <span aria-hidden="true">/</span>
          <span>{formattedTime}</span>
          <span aria-hidden="true">/</span>
          <span>{roomTitle}</span>
        </p>
        <h2 id="chapter-panel-heading" className={styles.panelTitle}>
          {chapter.title}
        </h2>
      </header>

      {content.length === 0 ? (
        <Surface elevation="flat" padding="standard">
          <p className="text-[length:var(--text-small)] text-[color:var(--color-ink-muted)]">
            No entries are currently registered for this chapter.
          </p>
        </Surface>
      ) : (
        <div className={styles.contentList}>
          {content.map((entry) => (
            <ContentSummary key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </section>
  );
}
