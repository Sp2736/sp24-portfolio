import type { ChapterId, ExperienceRegistry } from "../../../domain";
import { getChapterById } from "../selectors";
import {
  clampExperienceMinute,
  getAdjacentChapter,
  getChapterAtMinute,
  minuteToProgress,
} from "../time-utils";
import type {
  ChapterChange,
  Direction,
  NavigationSource,
  TimeController,
  TimeSnapshot,
} from "./types";

const VALID_SOURCES = new Set<NavigationSource>([
  "initial",
  "chapter",
  "previous",
  "next",
  "scrub",
  "wheel",
  "programmatic",
]);

function isValidSource(source: unknown): source is NavigationSource {
  return typeof source === "string" && VALID_SOURCES.has(source as NavigationSource);
}

export function createTimeController(
  registry: ExperienceRegistry,
  initialChapterId?: ChapterId,
): TimeController {
  if (registry.chapters.length === 0) {
    throw new RangeError("ExperienceRegistry must contain at least one chapter.");
  }

  const initialChapter =
    initialChapterId !== undefined
      ? getChapterById(registry, initialChapterId)
      : registry.chapters[0];

  if (!initialChapter) {
    throw new RangeError(
      `Unknown initialChapterId "${String(initialChapterId)}".`,
    );
  }

  const initialMinute = clampExperienceMinute(
    initialChapter.startMinute,
    registry.bounds,
  );

  const serverSnapshot: TimeSnapshot = Object.freeze({
    minute: initialMinute,
    chapterId: initialChapter.id,
    progress: minuteToProgress(initialMinute, registry.bounds),
    direction: "none",
    source: "initial",
    revision: 0,
    chapterRevision: 0,
    chapterChange: null,
  });

  let currentSnapshot: TimeSnapshot = serverSnapshot;
  const listeners = new Set<() => void>();

  function notify(): void {
    const activeListeners = [...listeners];
    for (const listener of activeListeners) {
      if (listeners.has(listener)) {
        listener();
      }
    }
  }

  function commitMinute(
    targetMinute: number,
    source: NavigationSource,
  ): boolean {
    if (!Number.isFinite(targetMinute) || !isValidSource(source)) {
      return false;
    }

    const normalizedMinute = clampExperienceMinute(
      Math.round(targetMinute),
      registry.bounds,
    );

    if (normalizedMinute === currentSnapshot.minute) {
      return false;
    }

    const direction: Exclude<Direction, "none"> =
      normalizedMinute > currentSnapshot.minute ? "forward" : "backward";

    const nextChapter = getChapterAtMinute(registry, normalizedMinute);
    const chapterChanged = nextChapter.id !== currentSnapshot.chapterId;

    const nextRevision = currentSnapshot.revision + 1;
    const nextChapterRevision = chapterChanged
      ? currentSnapshot.chapterRevision + 1
      : currentSnapshot.chapterRevision;

    const nextChapterChange: ChapterChange | null = chapterChanged
      ? Object.freeze({
          revision: nextChapterRevision,
          fromChapterId: currentSnapshot.chapterId,
          toChapterId: nextChapter.id,
          fromMinute: currentSnapshot.minute,
          toMinute: normalizedMinute,
          direction,
          source,
        })
      : currentSnapshot.chapterChange;

    currentSnapshot = Object.freeze({
      minute: normalizedMinute,
      chapterId: nextChapter.id,
      progress: minuteToProgress(normalizedMinute, registry.bounds),
      direction,
      source,
      revision: nextRevision,
      chapterRevision: nextChapterRevision,
      chapterChange: nextChapterChange,
    });

    notify();
    return true;
  }

  return Object.freeze({
    getSnapshot: () => currentSnapshot,
    getServerSnapshot: () => serverSnapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    selectChapter: (id: ChapterId, source: NavigationSource = "chapter") => {
      if (typeof id !== "string" || !isValidSource(source)) {
        return false;
      }
      const chapter = getChapterById(registry, id);
      if (!chapter) {
        return false;
      }
      return commitMinute(chapter.startMinute, source);
    },
    setMinute: (minute: number, source: NavigationSource = "scrub") => {
      if (typeof minute !== "number" || !Number.isFinite(minute)) {
        return false;
      }
      return commitMinute(minute, source);
    },
    setProgress: (progress: number, source: NavigationSource = "scrub") => {
      if (
        typeof progress !== "number" ||
        !Number.isFinite(progress) ||
        !isValidSource(source)
      ) {
        return false;
      }
      const clamped = progress <= 0 ? 0 : progress >= 1 ? 1 : progress;
      if (clamped === 0) {
        return commitMinute(registry.bounds.startMinute, source);
      }
      if (clamped === 1) {
        return commitMinute(registry.bounds.endMinute, source);
      }
      const span = registry.bounds.endMinute - registry.bounds.startMinute;
      return commitMinute(registry.bounds.startMinute + clamped * span, source);
    },
    previous: (source: NavigationSource = "previous") => {
      if (!isValidSource(source)) return false;
      const prev = getAdjacentChapter(
        registry,
        currentSnapshot.chapterId,
        "previous",
      );
      if (!prev) {
        return false;
      }
      return commitMinute(prev.startMinute, source);
    },
    next: (source: NavigationSource = "next") => {
      if (!isValidSource(source)) return false;
      const upcoming = getAdjacentChapter(
        registry,
        currentSnapshot.chapterId,
        "next",
      );
      if (!upcoming) {
        return false;
      }
      return commitMinute(upcoming.startMinute, source);
    },
  });
}
