"use client";

import { useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { experienceRegistry } from "@/data";
import type { LightingPreset } from "@/domain";
import { getChapterById, getRoomById } from "@/lib/experience";
import type { TimeController } from "@/lib/experience/controller";
import {
  resolveRoomLightingPreset,
  ROOM_CAMERA_SPEC,
  type RenderQuality,
} from "@/lib/experience/renderer";
import { AssetProvider } from "./assets";
import { RendererLifecycle } from "./renderer-lifecycle";
import { RoomShell } from "./room";
import { RoomCamera } from "./room-camera";
import { SceneControllerBridge } from "./scene-controller-bridge";
import type { ChapterTransitionIntent } from "./transition";
import styles from "./renderer.module.css";

function resolveInitialLighting(chapterId: string): LightingPreset {
  const chapter = getChapterById(experienceRegistry, chapterId);
  if (!chapter) return "morning";
  const room = getRoomById(experienceRegistry, chapter.roomId);
  return room?.environment.lighting ?? "morning";
}

export type SceneCanvasProps = {
  controller: TimeController;
  quality: RenderQuality;
  attempt: number;
  onReady: (attempt: number) => void;
  onContextLost: (attempt: number) => void;
};

export function SceneCanvas({
  controller,
  quality,
  attempt,
  onReady,
  onContextLost,
}: SceneCanvasProps) {
  const [intent, setIntent] = useState<ChapterTransitionIntent>(() => {
    const snap = controller.getSnapshot();
    return {
      chapterId: snap.chapterId,
      chapterRevision: snap.chapterRevision,
      direction: snap.chapterChange?.direction ?? "none",
    };
  });
  const [lighting, setLighting] = useState<LightingPreset>(() =>
    resolveInitialLighting(controller.getSnapshot().chapterId),
  );
  const backgroundHex = resolveRoomLightingPreset(lighting).background;

  const handleChapterChange = useCallback(
    (nextIntent: ChapterTransitionIntent, nextLighting: LightingPreset) => {
      setIntent(nextIntent);
      setLighting(nextLighting);
    },
    [],
  );

  return (
    <div className={styles.canvasLayer} aria-hidden="true">
      <Canvas
        orthographic
        frameloop="demand"
        dpr={quality.dpr}
        gl={{
          antialias: quality.antialias,
          alpha: false,
          powerPreference: "default",
        }}
        camera={{
          position: [...ROOM_CAMERA_SPEC.position],
          near: 0.1,
          far: 80,
          zoom: 1,
        }}
        onCreated={({ invalidate }) => {
          invalidate();
          onReady(attempt);
        }}
      >
        <color attach="background" args={[backgroundHex]} />
        <RoomCamera />
        <RendererLifecycle attempt={attempt} onContextLost={onContextLost} />
        <SceneControllerBridge
          controller={controller}
          onChapterChange={handleChapterChange}
        />
        <AssetProvider>
          <RoomShell lighting={lighting} intent={intent} />
        </AssetProvider>
      </Canvas>
    </div>
  );
}
