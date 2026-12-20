import type {
  Chapter,
  ChapterRange,
  ExperienceRegistry,
  NavigationDirection,
  TimelineBounds,
} from "../../domain";

function assertFiniteNumber(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number`);
  }
}

function assertValidBounds(bounds: TimelineBounds): void {
  assertFiniteNumber(bounds.startMinute, "bounds.startMinute");
  assertFiniteNumber(bounds.endMinute, "bounds.endMinute");
  if (bounds.endMinute <= bounds.startMinute) {
    throw new RangeError("bounds.endMinute must be greater than bounds.startMinute");
  }
}

export function toMinuteOfDay(extendedMinute: number): number {
  assertFiniteNumber(extendedMinute, "extendedMinute");
  if (!Number.isInteger(extendedMinute)) {
    throw new RangeError("extendedMinute must be an integer");
  }
  const mod = extendedMinute % 1440;
  return mod < 0 ? mod + 1440 : mod;
}

export function formatClock(extendedMinute: number): string {
  assertFiniteNumber(extendedMinute, "extendedMinute");
  const floored = Math.floor(extendedMinute);
  const minuteOfDay = toMinuteOfDay(floored);
  const hours = Math.floor(minuteOfDay / 60);
  const minutes = minuteOfDay % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function clampExperienceMinute(
  value: number,
  bounds: TimelineBounds,
): number {
  assertFiniteNumber(value, "value");
  assertValidBounds(bounds);
  if (value < bounds.startMinute) return bounds.startMinute;
  if (value > bounds.endMinute) return bounds.endMinute;
  return value;
}

export function minuteToProgress(
  value: number,
  bounds: TimelineBounds,
): number {
  const clamped = clampExperienceMinute(value, bounds);
  const span = bounds.endMinute - bounds.startMinute;
  return (clamped - bounds.startMinute) / span;
}

export function progressToMinute(
  progress: number,
  bounds: TimelineBounds,
): number {
  assertFiniteNumber(progress, "progress");
  assertValidBounds(bounds);
  const clamped = progress < 0 ? 0 : progress > 1 ? 1 : progress;
  const span = bounds.endMinute - bounds.startMinute;
  return bounds.startMinute + clamped * span;
}

export function getChapterAtMinute(
  registry: ExperienceRegistry,
  minute: number,
): Chapter {
  if (registry.chapters.length === 0) {
    throw new RangeError("registry.chapters must not be empty");
  }
  const clamped = clampExperienceMinute(minute, registry.bounds);
  const chapters = registry.chapters;

  for (let i = 0; i < chapters.length; i += 1) {
    const current = chapters[i];
    const next = chapters[i + 1];
    const isLast = i === chapters.length - 1;
    if (isLast) {
      if (clamped >= current.startMinute && clamped <= registry.bounds.endMinute) {
        return current;
      }
    } else if (clamped >= current.startMinute && clamped < next.startMinute) {
      return current;
    }
  }

  return chapters[0];
}

export function getChapterRange(
  registry: ExperienceRegistry,
  chapterId: string,
): ChapterRange | undefined {
  const chapters = registry.chapters;
  const index = chapters.findIndex((c) => c.id === chapterId);
  if (index === -1) return undefined;

  const current = chapters[index];
  const isLast = index === chapters.length - 1;
  const endMinute = isLast
    ? registry.bounds.endMinute
    : chapters[index + 1].startMinute;

  return {
    chapterId: current.id,
    startMinute: current.startMinute,
    endMinute,
    endInclusive: isLast,
  };
}

export function getAdjacentChapter(
  registry: ExperienceRegistry,
  chapterId: string,
  direction: NavigationDirection,
): Chapter | undefined {
  const chapters = registry.chapters;
  const index = chapters.findIndex((c) => c.id === chapterId);
  if (index === -1) return undefined;

  const targetIndex = direction === "previous" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= chapters.length) {
    return undefined;
  }
  return chapters[targetIndex];
}
