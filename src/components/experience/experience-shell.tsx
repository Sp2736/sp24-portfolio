"use client";

import { useState } from "react";
import { experienceRegistry } from "@/data";
import type { ChapterId } from "@/domain";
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
import styles from "./experience-shell.module.css";

export function ExperienceShell() {
  const chapters = experienceRegistry.chapters;
  const initialChapterId: ChapterId = chapters[0]?.id ?? "morning";
  const [selectedChapterId, setSelectedChapterId] =
    useState<ChapterId>(initialChapterId);

  const currentChapter =
    getChapterById(experienceRegistry, selectedChapterId) ?? chapters[0];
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
  const formattedTime = formatClock(currentChapter.startMinute);

  function handleSelectChapter(chapterId: ChapterId) {
    if (getChapterById(experienceRegistry, chapterId)) {
      setSelectedChapterId(chapterId);
    }
  }

  return (
    <div className={styles.shell}>
      <a href="#chapter-content" className={styles.skipLink}>
        Skip to chapter content
      </a>

      <ExperienceHeader
        title="SP/24"
        descriptor="A day in the life"
        chapterTitle={currentChapter.title}
        formattedTime={formattedTime}
        portfolioLink={portfolioLink}
      />

      <main className={styles.workspace}>
        <RoomStage
          chapterNumber={chapterNumber}
          totalChapters={totalChapters}
          roomTitle={room?.title ?? currentChapter.roomId}
          accentToken={currentChapter.accentToken}
        />

        <ChapterPanel
          chapter={currentChapter}
          chapterNumber={chapterNumber}
          totalChapters={totalChapters}
          formattedTime={formattedTime}
          roomTitle={room?.title ?? currentChapter.roomId}
          content={content}
        />
      </main>

      <ChapterNavigation
        chapters={chapters}
        activeChapterId={currentChapter.id}
        hasPrevious={Boolean(previousChapter)}
        hasNext={Boolean(nextChapter)}
        onSelectChapter={handleSelectChapter}
        onPrevious={() => {
          if (previousChapter) handleSelectChapter(previousChapter.id);
        }}
        onNext={() => {
          if (nextChapter) handleSelectChapter(nextChapter.id);
        }}
      />
    </div>
  );
}
