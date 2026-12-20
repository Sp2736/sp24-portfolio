import type { ChapterId, NavigationDirection } from "../../../domain";

export type NavigationSource =
  | "initial"
  | "chapter"
  | "previous"
  | "next"
  | "scrub"
  | "wheel"
  | "programmatic";

export type Direction = "forward" | "backward" | "none";

export type ChapterChange = Readonly<{
  revision: number;
  fromChapterId: ChapterId;
  toChapterId: ChapterId;
  fromMinute: number;
  toMinute: number;
  direction: Exclude<Direction, "none">;
  source: NavigationSource;
}>;

export type TimeSnapshot = Readonly<{
  minute: number;
  chapterId: ChapterId;
  progress: number;
  direction: Direction;
  source: NavigationSource;
  revision: number;
  chapterRevision: number;
  chapterChange: ChapterChange | null;
}>;

export type TimeController = Readonly<{
  getSnapshot: () => TimeSnapshot;
  getServerSnapshot: () => TimeSnapshot;
  subscribe: (listener: () => void) => () => void;
  selectChapter: (id: ChapterId, source?: NavigationSource) => boolean;
  setMinute: (minute: number, source?: NavigationSource) => boolean;
  setProgress: (progress: number, source?: NavigationSource) => boolean;
  previous: (source?: NavigationSource) => boolean;
  next: (source?: NavigationSource) => boolean;
}>;

export type WheelGestureInput = Readonly<{
  deltaX: number;
  deltaY: number;
  deltaMode: number;
  timestamp: number;
  pageHeight?: number;
}>;

export type WheelGestureConfig = Readonly<{
  thresholdPx?: number;
  idleResetMs?: number;
  lineHeightPx?: number;
  defaultPageHeightPx?: number;
}>;

export type WheelGestureAccumulator = Readonly<{
  push: (input: WheelGestureInput) => NavigationDirection | null;
  reset: () => void;
}>;
