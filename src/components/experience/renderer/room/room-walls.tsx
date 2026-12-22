"use client";

import type { ArchitecturalBox } from "@/lib/experience/renderer";
import { ROOM_MATERIAL_PARAMS } from "./room-materials";

export type RoomWallsProps = {
  boxes: readonly ArchitecturalBox[];
};

export function RoomWalls({ boxes }: RoomWallsProps) {
  const mat = ROOM_MATERIAL_PARAMS["wall-plaster"];

  return (
    <group name="room-walls">
      {boxes.map((box) => (
        <mesh key={box.id} name={box.id} position={[...box.center]}>
          <boxGeometry args={[...box.size]} />
          <meshStandardMaterial
            color={mat.color}
            roughness={mat.roughness}
            metalness={mat.metalness}
          />
        </mesh>
      ))}
    </group>
  );
}
