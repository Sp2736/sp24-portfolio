"use client";

import type { TimelineBounds } from "@/domain";
import { formatClock } from "@/lib/experience";
import styles from "./experience-shell.module.css";

export type TimelineScrubberProps = {
  minute: number;
  bounds: TimelineBounds;
  chapterTitle: string;
  onChangeMinute: (minute: number) => void;
};

export function TimelineScrubber({
  minute,
  bounds,
  chapterTitle,
  onChangeMinute,
}: TimelineScrubberProps) {
  const formattedCurrent = formatClock(minute);
  const startLabel = formatClock(bounds.startMinute);
  const endLabel = formatClock(bounds.endMinute);
  const nextDaySuffix = minute >= 1440 ? " (next day)" : "";
  const valueText = `${formattedCurrent}${nextDaySuffix} — ${chapterTitle}`;

  return (
    <div className={styles.scrubberRow}>
      <label htmlFor="timeline-scrubber" className={styles.scrubberLabel}>
        Time of day
      </label>

      <span className={styles.scrubberBound}>{startLabel}</span>

      <input
        id="timeline-scrubber"
        type="range"
        min={bounds.startMinute}
        max={bounds.endMinute}
        step={1}
        value={minute}
        aria-label="Time of day"
        aria-valuetext={valueText}
        onChange={(event) => {
          const parsed = Number(event.currentTarget.value);
          if (Number.isFinite(parsed)) {
            onChangeMinute(parsed);
          }
        }}
        className={styles.scrubberInput}
      />

      <span className={styles.scrubberBound}>
        {endLabel}
        <span className={styles.scrubberNextDay}> +1d</span>
      </span>

      <span className={styles.scrubberReadout}>{formattedCurrent}</span>
    </div>
  );
}
