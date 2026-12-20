import type { CSSProperties, RefObject } from "react";
import type { ChapterAccentToken } from "@/domain";
import type { TimeController } from "@/lib/experience/controller";
import { RendererHost } from "./renderer";
import styles from "./experience-shell.module.css";

export type RoomStageProps = {
  stageRef?: RefObject<HTMLElement | null>;
  controller: TimeController;
  chapterNumber: number;
  totalChapters: number;
  roomTitle: string;
  accentToken: ChapterAccentToken;
  wheelHintVisible?: boolean;
};

export function RoomStage({
  stageRef,
  controller,
  chapterNumber,
  totalChapters,
  roomTitle,
  accentToken,
  wheelHintVisible = false,
}: RoomStageProps) {
  const indexLabel = `${String(chapterNumber).padStart(2, "0")} / ${String(
    totalChapters,
  ).padStart(2, "0")}`;

  const stageStyle = {
    "--stage-accent": `var(${accentToken})`,
  } as CSSProperties;

  return (
    <section
      ref={stageRef}
      aria-labelledby="room-stage-heading"
      className={styles.stage}
      style={stageStyle}
    >
      <div className={styles.stageHeader}>
        <span className={styles.stageIndex}>{indexLabel}</span>
        <h2 id="room-stage-heading" className={styles.stageRoomTitle}>
          {roomTitle}
        </h2>
        {wheelHintVisible ? (
          <span className={styles.stageWheelHint}>
            Scroll here to change chapters
          </span>
        ) : null}
      </div>

      {/* Persistent WebGL renderer insertion boundary */}
      <div className={styles.stageViewport} data-renderer-slot="room-stage">
        <RendererHost controller={controller} />
      </div>
    </section>
  );
}
