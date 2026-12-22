"use client";

import type { ArchitecturalBox } from "@/lib/experience/renderer";
import { ROOM_MATERIAL_PARAMS } from "./room-materials";

export type RoomFinishesProps = {
  boxes: readonly ArchitecturalBox[];
};

export function RoomFinishes({ boxes }: RoomFinishesProps) {
  return (
    <group name="room-finishes">
      {boxes.map((box) => {
        const mat =
          box.materialRole === "window-glazing"
            ? ROOM_MATERIAL_PARAMS["floor-timber"]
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
