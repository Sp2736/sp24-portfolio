"use client";

import { useCallback, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { LightingPreset } from "@/domain";
import type { TimeController } from "@/lib/experience/controller";
import type { RenderQuality } from "@/lib/experience/renderer";
import { CalibrationScene } from "./calibration-scene";
import { RendererLifecycle } from "./renderer-lifecycle";
import { RoomCamera } from "./room-camera";
import { SceneControllerBridge } from "./scene-controller-bridge";
import styles from "./renderer.module.css";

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
  const [lighting, setLighting] = useState<LightingPreset>("morning");

  const handleLightingChange = useCallback((nextLighting: LightingPreset) => {
    setLighting(nextLighting);
  }, []);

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
          position: [8, 8, 8],
          near: 0.1,
          far: 60,
          zoom: 1,
        }}
        onCreated={({ invalidate }) => {
          invalidate();
          onReady(attempt);
        }}
      >
        <RoomCamera />
        <RendererLifecycle attempt={attempt} onContextLost={onContextLost} />
        <SceneControllerBridge
          controller={controller}
          onLightingChange={handleLightingChange}
        />
        <CalibrationScene lighting={lighting} />
      </Canvas>
    </div>
  );
}
