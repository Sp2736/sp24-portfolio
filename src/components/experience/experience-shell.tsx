"use client";

import { useRef } from "react";
import { experienceRegistry } from "@/data";
import {
  formatClock,
  getAdjacentChapter,
  getChapterById,
  getContentForChapter,
  getRoomById,
} from "@/lib/experience";
import { ChapterNavigation } from "./chapter-navigation";
import { ChapterPanel } from "./chapter-panel";
import { ExperienceHeader } from "./experience-header";
import { RoomStage } from "./room-stage";
import { useExperienceController } from "./use-experience-controller";
import { useStageWheelNavigation } from "./use-stage-wheel-navigation";
import styles from "./experience-shell.module.css";

export function ExperienceShell() {
  const stageRef = useRef<HTMLElement | null>(null);
  const { controller, snapshot } = useExperienceController(experienceRegistry);
  const isWheelHintVisible = useStageWheelNavigation({
    stageRef,
    controller,
    registry: experienceRegistry,
  });

  const chapters = experienceRegistry.chapters;
  const currentChapter =
    getChapterById(experienceRegistry, snapshot.chapterId) ?? chapters[0];
  const chapterIndex = chapters.findIndex((c) => c.id === currentChapter.id);
  const chapterNumber = chapterIndex >= 0 ? chapterIndex + 1 : 1;
  const totalChapters = chapters.length;

  const room = getRoomById(experienceRegistry, currentChapter.roomId);
  const content = getContentForChapter(experienceRegistry, currentChapter.id);
  const previousChapter = getAdjacentChapter(
    experienceRegistry,
    currentChapter.id,
    "previous",
  );
  const nextChapter = getAdjacentChapter(
    experienceRegistry,
    currentChapter.id,
    "next",
  );

  const portfolioLink = experienceRegistry.identity.links.find(
    (link) => link.kind === "portfolio",
  );
  const currentClock = formatClock(snapshot.minute);
  const anchorClock = formatClock(currentChapter.startMinute);

  return (
    <div className={styles.shell}>
      <a href="#chapter-content" className={styles.skipLink}>
        Skip to chapter content
      </a>

      <ExperienceHeader
        title="SP/24"
        descriptor="A day in the life"
        chapterTitle={currentChapter.title}
        formattedTime={currentClock}
        portfolioLink={portfolioLink}
      />

      <main className={styles.workspace}>
        <RoomStage
          stageRef={stageRef}
          controller={controller}
          chapterNumber={chapterNumber}
          totalChapters={totalChapters}
          roomTitle={room?.title ?? currentChapter.roomId}
          accentToken={currentChapter.accentToken}
          wheelHintVisible={isWheelHintVisible}
        />

        <ChapterPanel
          chapter={currentChapter}
          chapterNumber={chapterNumber}
          totalChapters={totalChapters}
          formattedTime={anchorClock}
          roomTitle={room?.title ?? currentChapter.roomId}
          content={content}
        />
      </main>

      <ChapterNavigation
        chapters={chapters}
        bounds={experienceRegistry.bounds}
        minute={snapshot.minute}
        activeChapterId={currentChapter.id}
        activeChapterTitle={currentChapter.title}
        hasPrevious={Boolean(previousChapter)}
        hasNext={Boolean(nextChapter)}
        onSelectChapter={(chapterId) => controller.selectChapter(chapterId, "chapter")}
        onChangeMinute={(minute) => controller.setMinute(minute, "scrub")}
        onPrevious={() => controller.previous("previous")}
        onNext={() => controller.next("next")}
      />
    </div>
  );
}
