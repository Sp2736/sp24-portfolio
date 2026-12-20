export type TimelineBounds = Readonly<{
  startMinute: number;
  endMinute: number;
}>;

export type ChapterRange = Readonly<{
  chapterId: string;
  startMinute: number;
  endMinute: number;
  endInclusive: boolean;
}>;

export type NavigationDirection = "previous" | "next";
