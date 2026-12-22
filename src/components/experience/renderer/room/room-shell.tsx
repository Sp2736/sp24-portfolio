"use client";

import type { LightingPreset } from "@/domain";
import {
  buildRoomPhysicalLayout,
  PERMANENT_ROOM_SPEC,
  resolveRoomLightingPreset,
} from "@/lib/experience/renderer";
import {
  AnimatedRoomObjects,
  type ChapterTransitionIntent,
} from "../transition";
import { RoomFinishes } from "./room-finishes";
import { RoomFoundation } from "./room-foundation";
import { RoomLighting } from "./room-lighting";
import { RoomWalls } from "./room-walls";
import { RoomWindow } from "./room-window";

const PERMANENT_ROOM_LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);

export type RoomShellProps = {
  lighting: LightingPreset;
  intent: ChapterTransitionIntent;
};

export function RoomShell({ lighting, intent }: RoomShellProps) {
  const lightingConfig = resolveRoomLightingPreset(lighting);

  return (
    <group name="room-shell">
      <RoomLighting config={lightingConfig} />
      <RoomFoundation boxes={PERMANENT_ROOM_LAYOUT.foundation} />
      <RoomWalls boxes={PERMANENT_ROOM_LAYOUT.walls} />
      <RoomWindow
        frameBoxes={PERMANENT_ROOM_LAYOUT.windowFrame}
        glazing={PERMANENT_ROOM_LAYOUT.glazing}
        glazingColor={lightingConfig.glazingColor}
      />
      <RoomFinishes boxes={PERMANENT_ROOM_LAYOUT.finishes} />
      {/* Stable parenting boundary for animated lifecycle objects */}
      <group name="room-dynamic-objects">
        <AnimatedRoomObjects
          intent={intent}
          interiorEnvelope={PERMANENT_ROOM_LAYOUT.interiorEnvelope}
        />
      </group>
    </group>
  );
}
