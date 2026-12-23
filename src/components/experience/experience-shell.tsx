"use client";

import { useRef, useState } from "react";
import { experienceRegistry } from "@/data";
import { MEMORY_PLACE_CARDS } from "@/data/content/memory-places";
import {
  formatClock,
  getChapterById,
  getContentForChapter,
  getRoomById,
} from "@/lib/experience";
import { ChapterNavigation } from "./chapter-navigation";
import { ChapterPanel } from "./chapter-panel";
import { ExperienceHeader } from "./experience-header";
import { MemoriesView } from "./memories-view";
import { RoomStage } from "./room-stage";
import { useExperienceController } from "./use-experience-controller";
import { useStageWheelNavigation } from "./use-stage-wheel-navigation";
import styles from "./experience-shell.module.css";

export function ExperienceShell() {
  const stageRef = useRef<HTMLElement | null>(null);
  const [isMemoriesOpen, setIsMemoriesOpen] = useState(false);
  const { controller, snapshot } = useExperienceController(experienceRegistry);
  const isWheelHintVisible = useStageWheelNavigation({
    stageRef,
    controller,
    registry: experienceRegistry,
  });

  // Memories lives outside the daily routine — exclude it from the 10-step timeline.
  const routineChapters = experienceRegistry.chapters.filter(
    (c) => c.id !== "memories",
  );
  const rawChapter =
    getChapterById(experienceRegistry, snapshot.chapterId) ?? routineChapters[0];
  const currentChapter =
    rawChapter.id === "memories"
      ? (routineChapters.find((c) => c.id === "library") ?? routineChapters[0])
      : rawChapter;

  const chapterIndex = routineChapters.findIndex(
    (c) => c.id === currentChapter.id,
  );
  const chapterNumber = chapterIndex >= 0 ? chapterIndex + 1 : 1;
  const totalChapters = routineChapters.length;

  const room = getRoomById(experienceRegistry, currentChapter.roomId);
  const content = getContentForChapter(experienceRegistry, currentChapter.id);
  const previousChapter =
    chapterIndex > 0 ? routineChapters[chapterIndex - 1] : undefined;
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < routineChapters.length - 1
      ? routineChapters[chapterIndex + 1]
      : undefined;

  const portfolioLink = experienceRegistry.identity.links.find(
    (link) => link.kind === "portfolio",
  );
  const currentClock = formatClock(snapshot.minute);
  const anchorClock = formatClock(currentChapter.startMinute);

  return (
    <div className={styles.shell}>
      <a
        href={isMemoriesOpen ? "#memories-content" : "#chapter-content"}
        className={styles.skipLink}
      >
        {isMemoriesOpen ? "Skip to memories" : "Skip to chapter content"}
      </a>

      <ExperienceHeader
        title="SP/24"
        descriptor="A day in the life"
        chapterTitle={currentChapter.title}
        formattedTime={currentClock}
        isMemoriesOpen={isMemoriesOpen}
        onToggleMemories={() => setIsMemoriesOpen((prev) => !prev)}
        portfolioLink={portfolioLink}
      />

      {isMemoriesOpen ? (
        <MemoriesView
          places={MEMORY_PLACE_CARDS}
          onBackToRoutine={() => setIsMemoriesOpen(false)}
        />
      ) : null}

      {/* Keep WebGL stage mounted (hidden while Memories is open) so Canvas never reloads */}
      <main
        className={styles.workspace}
        hidden={isMemoriesOpen}
        aria-hidden={isMemoriesOpen || undefined}
      >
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

      {!isMemoriesOpen ? (
        <ChapterNavigation
          chapters={routineChapters}
          bounds={experienceRegistry.bounds}
          minute={snapshot.minute}
          activeChapterId={currentChapter.id}
          activeChapterTitle={currentChapter.title}
          hasPrevious={Boolean(previousChapter)}
          hasNext={Boolean(nextChapter)}
          onSelectChapter={(chapterId) => controller.selectChapter(chapterId, "chapter")}
          onChangeMinute={(minute) => controller.setMinute(minute, "scrub")}
          onPrevious={() => {
            if (previousChapter) {
              controller.selectChapter(previousChapter.id, "previous");
            }
          }}
          onNext={() => {
            if (nextChapter) {
              controller.selectChapter(nextChapter.id, "next");
            }
          }}
        />
      ) : null}
    </div>
  );
}
