import type { CSSProperties } from "react";
import type { ChapterAccentToken } from "@/domain";
import { RoomPlaceholder } from "./room-placeholder";
import styles from "./experience-shell.module.css";

export type RoomStageProps = {
  chapterNumber: number;
  totalChapters: number;
  roomTitle: string;
  accentToken: ChapterAccentToken;
};

export function RoomStage({
  chapterNumber,
  totalChapters,
  roomTitle,
  accentToken,
}: RoomStageProps) {
  const indexLabel = `${String(chapterNumber).padStart(2, "0")} / ${String(
    totalChapters,
  ).padStart(2, "0")}`;

  const stageStyle = {
    "--stage-accent": `var(${accentToken})`,
  } as CSSProperties;

  return (
    <section
      aria-labelledby="room-stage-heading"
      className={styles.stage}
      style={stageStyle}
    >
      <div className={styles.stageHeader}>
        <span className={styles.stageIndex}>{indexLabel}</span>
        <h2 id="room-stage-heading" className={styles.stageRoomTitle}>
          {roomTitle}
        </h2>
      </div>

      {/* Future 3D persistent canvas insertion boundary (Module 06+) */}
      <div className={styles.stageViewport} data-renderer-slot="room-stage">
        <RoomPlaceholder />
      </div>
    </section>
  );
}
