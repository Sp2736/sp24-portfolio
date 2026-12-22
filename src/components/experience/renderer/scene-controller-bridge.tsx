"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { experienceRegistry } from "@/data";
import type { LightingPreset } from "@/domain";
import { getChapterById, getRoomById } from "@/lib/experience";
import type { TimeController } from "@/lib/experience/controller";
import type { ChapterTransitionIntent } from "./transition";

export type SceneControllerBridgeProps = {
  controller: TimeController;
  onChapterChange: (
    intent: ChapterTransitionIntent,
    lighting: LightingPreset,
  ) => void;
};

function resolveLightingForChapter(chapterId: string): LightingPreset {
  const chapter = getChapterById(experienceRegistry, chapterId);
  if (!chapter) return "morning";
  const room = getRoomById(experienceRegistry, chapter.roomId);
  return room?.environment.lighting ?? "morning";
}

export function SceneControllerBridge({
  controller,
  onChapterChange,
}: SceneControllerBridgeProps) {
  const invalidate = useThree((state) => state.invalidate);
  const lastChapterRevisionRef = useRef<number | null>(null);

  useEffect(() => {
    const syncFromController = (force: boolean) => {
      const snapshot = controller.getSnapshot();
      if (
        !force &&
        lastChapterRevisionRef.current === snapshot.chapterRevision
      ) {
        return;
      }
      lastChapterRevisionRef.current = snapshot.chapterRevision;

      const lighting = resolveLightingForChapter(snapshot.chapterId);
      const intent: ChapterTransitionIntent = {
        chapterId: snapshot.chapterId,
        chapterRevision: snapshot.chapterRevision,
        direction: snapshot.chapterChange?.direction ?? "none",
      };
      onChapterChange(intent, lighting);
      invalidate();
    };

    syncFromController(true);

    const unsubscribe = controller.subscribe(() => {
      syncFromController(false);
    });

    return () => {
      unsubscribe();
    };
  }, [controller, invalidate, onChapterChange]);

  return null;
}
