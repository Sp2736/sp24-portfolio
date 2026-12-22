"use client";

import type { ArchitecturalBox } from "@/lib/experience/renderer";
import { ROOM_MATERIAL_PARAMS } from "./room-materials";

export type RoomWindowProps = {
  frameBoxes: readonly ArchitecturalBox[];
  glazing: ArchitecturalBox;
  glazingColor: string;
};

export function RoomWindow({
  frameBoxes,
  glazing,
  glazingColor,
}: RoomWindowProps) {
  return (
    <group name="room-window">
      {frameBoxes.map((box) => {
        const mat =
          box.materialRole === "window-sill"
            ? ROOM_MATERIAL_PARAMS["window-sill"]
            : ROOM_MATERIAL_PARAMS["window-frame"];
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

      <mesh name={glazing.id} position={[...glazing.center]}>
        <boxGeometry args={[...glazing.size]} />
        <meshStandardMaterial
          color={glazingColor}
          roughness={0.35}
          metalness={0.05}
        />
      </mesh>
    </group>
  );
}
