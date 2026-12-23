import type { ExternalLink } from "@/domain";
import styles from "./experience-shell.module.css";

export type ExperienceHeaderProps = {
  title: string;
  descriptor: string;
  chapterTitle: string;
  formattedTime: string;
  isMemoriesOpen: boolean;
  onToggleMemories: () => void;
  portfolioLink?: ExternalLink;
};

export function ExperienceHeader({
  title,
  descriptor,
  chapterTitle,
  formattedTime,
  isMemoriesOpen,
  onToggleMemories,
  portfolioLink,
}: ExperienceHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headerBrand}>
        <h1 className={styles.wordmark}>{title}</h1>
        <span className={styles.descriptor}>{descriptor}</span>
      </div>

      <div className={styles.headerMeta}>
        <span className={styles.headerClock}>
          {isMemoriesOpen ? "Memories" : `${formattedTime} — ${chapterTitle}`}
        </span>
        <span className={styles.srOnly} aria-live="polite">
          {isMemoriesOpen ? "Memories" : chapterTitle}
        </span>
        <span className={styles.soundStatus}>
          Soundtrack not yet available
        </span>
        <button
          type="button"
          aria-pressed={isMemoriesOpen}
          onClick={onToggleMemories}
          className={`${styles.memoriesNavButton} ${
            isMemoriesOpen ? styles.memoriesNavButtonActive : ""
          }`}
        >
          Memories
        </button>
        {portfolioLink ? (
          <a
            href={portfolioLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.portfolioLink}
          >
            {portfolioLink.label}
          </a>
        ) : null}
      </div>
    </header>
  );
}
