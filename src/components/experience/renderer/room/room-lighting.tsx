"use client";

import type { RoomLightingConfig } from "@/lib/experience/renderer";

export type RoomLightingProps = {
  config: RoomLightingConfig;
};

export function RoomLighting({ config }: RoomLightingProps) {
  return (
    <group name="room-lighting">
      <color attach="background" args={[config.background]} />
      <ambientLight
        color={config.ambientColor}
        intensity={config.ambientIntensity}
      />
      <hemisphereLight
        args={[
          config.hemisphereSky,
          config.hemisphereGround,
          config.hemisphereIntensity,
        ]}
        position={[0, 8, 0]}
      />
      <directionalLight
        position={[...config.keyPosition]}
        color={config.keyColor}
        intensity={config.keyIntensity}
      />
      <directionalLight
        position={[...config.fillPosition]}
        color={config.fillColor}
        intensity={config.fillIntensity}
      />
    </group>
  );
}
