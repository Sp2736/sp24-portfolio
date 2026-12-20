import type { ContentEntry, ExternalLink } from "@/domain";
import { Badge, SectionHeading, Surface } from "@/components/ui";
import styles from "./experience-shell.module.css";

export type ContentSummaryProps = {
  entry: ContentEntry;
};

function getEntryLinks(entry: ContentEntry): readonly ExternalLink[] {
  const collected: ExternalLink[] = [];
  if (entry.kind === "external-link" && entry.destination) {
    collected.push(entry.destination);
  }
  if (entry.kind === "repository" && entry.repositoryLink) {
    collected.push(entry.repositoryLink);
  }
  if (entry.kind === "playlist" && entry.externalLink) {
    collected.push(entry.externalLink);
  }
  if (entry.kind === "certification" && entry.credentialLink) {
    collected.push(entry.credentialLink);
  }
  if (entry.links) {
    for (const link of entry.links) {
      if (!collected.some((existing) => existing.href === link.href)) {
        collected.push(link);
      }
    }
  }
  return collected;
}

export function ContentSummary({ entry }: ContentSummaryProps) {
  const isAvailable = entry.availability === "available";
  const links = isAvailable ? getEntryLinks(entry) : [];

  return (
    <Surface as="article" elevation="flat" padding="standard" className="space-y-3">
      <div className={styles.contentHeader}>
        <SectionHeading
          title={entry.title}
          level={3}
          eyebrow={entry.kind}
          className="min-w-0 flex-1"
        />
        <Badge variant={isAvailable ? "success" : "neutral"}>
          {isAvailable ? "Available" : "Content forthcoming"}
        </Badge>
      </div>

      {isAvailable && entry.kind === "profile" && entry.introduction ? (
        <p className={styles.contentBody}>{entry.introduction}</p>
      ) : null}

      {entry.summary ? (
        <p className={styles.contentBody}>{entry.summary}</p>
      ) : null}

      {isAvailable && entry.kind === "profile" && entry.interests?.length ? (
        <ul className={styles.interestList}>
          {entry.interests.map((interest) => (
            <li key={interest} className={styles.interestItem}>
              {interest}
            </li>
          ))}
        </ul>
      ) : null}

      {links.length > 0 ? (
        <div className={styles.contentLinks}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.externalLink}
            >
              {link.label}
            </a>
          ))}
        </div>
      ) : null}
    </Surface>
  );
}
