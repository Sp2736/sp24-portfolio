export const CHAPTER_IDS = [
  "morning",
  "commute",
  "college",
  "laboratory",
  "library",
  "memories",
  "gym",
  "professional",
  "engineering",
  "creative",
  "closing",
] as const;

export type ChapterId = (typeof CHAPTER_IDS)[number];

export const CHAPTER_ACCENT_TOKENS = [
  "--color-chapter-morning",
  "--color-chapter-college",
  "--color-chapter-laboratory",
  "--color-chapter-library",
  "--color-chapter-travel",
  "--color-chapter-gym",
  "--color-chapter-midnight",
  "--color-chapter-writing",
] as const;

export type ChapterAccentToken = (typeof CHAPTER_ACCENT_TOKENS)[number];

export type ChapterPresentationKind =
  | "editorial"
  | "music"
  | "academic"
  | "project-lab"
  | "reading"
  | "gallery"
  | "training"
  | "career"
  | "engineering"
  | "journal"
  | "closing";

export type Chapter = Readonly<{
  id: ChapterId;
  title: string;
  shortLabel: string;
  startMinute: number;
  roomId: string;
  contentIds: readonly string[];
  soundtrackId?: string;
  accentToken: ChapterAccentToken;
  presentationKind: ChapterPresentationKind;
}>;
