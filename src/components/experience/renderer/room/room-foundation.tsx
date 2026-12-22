"use client";

import type { ArchitecturalBox } from "@/lib/experience/renderer";
import { ROOM_MATERIAL_PARAMS } from "./room-materials";

export type RoomFoundationProps = {
  boxes: readonly ArchitecturalBox[];
};

export function RoomFoundation({ boxes }: RoomFoundationProps) {
  return (
    <group name="room-foundation">
      {boxes.map((box) => {
        const mat =
          box.materialRole === "window-glazing"
            ? ROOM_MATERIAL_PARAMS["foundation-limestone"]
            : ROOM_MATERIAL_PARAMS[box.materialRole];
        return (
          <mesh key={box.id} name={box.id} position={[...box.center]}>
            <boxGeometry args={[...box.size]} />
            <meshStandardMaterial
              color={mat.color}
              roughness={mat.roughness}
              metalness={mat.metalness}
            />
          </mesh>
        );
      })}
    </group>
  );
}
