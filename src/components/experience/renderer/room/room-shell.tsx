"use client";

import { useCallback, useState } from "react";
import type { LightingPreset } from "@/domain";
import {
  buildRoomPhysicalLayout,
  PERMANENT_ROOM_SPEC,
  resolveRoomLightingPreset,
} from "@/lib/experience/renderer";
import { isBedroomChapterId } from "@/lib/experience/renderer/room/bedroom-profile";
import { isClassroomChapterId } from "@/lib/experience/renderer/room/classroom-profile";
import { isCommuteChapterId } from "@/lib/experience/renderer/room/commute-profile";
import { isGymChapterId } from "@/lib/experience/renderer/room/gym-profile";
import { isLaboratoryChapterId } from "@/lib/experience/renderer/room/laboratory-profile";
import { isLibraryChapterId } from "@/lib/experience/renderer/room/library-profile";
import { isWorkspaceChapterId } from "@/lib/experience/renderer/room/workspace-profile";
import {
  AnimatedRoomObjects,
  type ChapterTransitionIntent,
  type CommuteAmbientState,
  type RoomShellProfile,
} from "../transition";
import { BedroomShell } from "./bedroom";
import { ClassroomShell } from "./classroom";
import { CommuteShell } from "./commute";
import { GymShell } from "./gym";
import { LaboratoryShell } from "./laboratory";
import { LibraryShell } from "./library";
import { WorkspaceShell } from "./workspace";
import { RoomFinishes } from "./room-finishes";
import { RoomFoundation } from "./room-foundation";
import { RoomLighting } from "./room-lighting";
import { RoomWalls } from "./room-walls";
import { RoomWindow } from "./room-window";

const PERMANENT_ROOM_LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
const SHARED_PLINTH_ONLY = PERMANENT_ROOM_LAYOUT.foundation.filter(
  (b) => b.id === "plinth-base",
);

function initialProfile(chapterId: string): RoomShellProfile {
  if (isBedroomChapterId(chapterId)) return "bedroom";
  if (isCommuteChapterId(chapterId)) return "commute";
  if (isClassroomChapterId(chapterId)) return "classroom";
  if (isLaboratoryChapterId(chapterId)) return "laboratory";
  if (isLibraryChapterId(chapterId)) return "library";
  if (isGymChapterId(chapterId)) return "gym";
  if (isWorkspaceChapterId(chapterId)) return "workspace";
  return "standard";
}

export type RoomShellProps = {
  lighting: LightingPreset;
  intent: ChapterTransitionIntent;
};

export function RoomShell({ lighting, intent }: RoomShellProps) {
  const lightingConfig = resolveRoomLightingPreset(lighting);
  const [activeProfile, setActiveProfile] = useState<RoomShellProfile>(() =>
    initialProfile(intent.chapterId),
  );
  const [ambientState, setAmbientState] = useState<CommuteAmbientState>({
    active: false,
    reducedMotion: false,
  });

  const handleProfileChange = useCallback((nextProfile: RoomShellProfile) => {
    setActiveProfile(nextProfile);
  }, []);

  const handleAmbientChange = useCallback((next: CommuteAmbientState) => {
    setAmbientState(next);
  }, []);

  return (
    <group name="room-shell">
      <RoomLighting config={lightingConfig} />

      {activeProfile === "bedroom" ? (
        <>
          <RoomFoundation boxes={SHARED_PLINTH_ONLY} />
          <BedroomShell qaView="primary" lighting={lighting} />
        </>
      ) : activeProfile === "commute" ? (
        <>
          <RoomFoundation boxes={SHARED_PLINTH_ONLY} />
          <CommuteShell
            ambientActive={ambientState.active}
            reducedMotion={ambientState.reducedMotion}
          />
        </>
      ) : activeProfile === "classroom" ? (
        <>
          <RoomFoundation boxes={SHARED_PLINTH_ONLY} />
          <ClassroomShell
            ambientActive={ambientState.active}
            reducedMotion={ambientState.reducedMotion}
          />
        </>
      ) : activeProfile === "laboratory" ? (
        <>
          <RoomFoundation boxes={SHARED_PLINTH_ONLY} />
          <LaboratoryShell
            ambientActive={ambientState.active}
            reducedMotion={ambientState.reducedMotion}
          />
        </>
      ) : activeProfile === "library" ? (
        <>
          <RoomFoundation boxes={SHARED_PLINTH_ONLY} />
          <LibraryShell
            ambientActive={ambientState.active}
            reducedMotion={ambientState.reducedMotion}
          />
        </>
      ) : activeProfile === "gym" ? (
        <>
          <RoomFoundation boxes={SHARED_PLINTH_ONLY} />
          <GymShell
            ambientActive={ambientState.active}
            reducedMotion={ambientState.reducedMotion}
          />
        </>
      ) : activeProfile === "workspace" ? (
        <>
          <RoomFoundation boxes={SHARED_PLINTH_ONLY} />
          <WorkspaceShell
            ambientActive={ambientState.active}
            reducedMotion={ambientState.reducedMotion}
          />
        </>
      ) : (
        <>
          <RoomFoundation boxes={PERMANENT_ROOM_LAYOUT.foundation} />
          <RoomWalls boxes={PERMANENT_ROOM_LAYOUT.walls} />
          <RoomWindow
            frameBoxes={PERMANENT_ROOM_LAYOUT.windowFrame}
            glazing={PERMANENT_ROOM_LAYOUT.glazing}
            glazingColor={lightingConfig.glazingColor}
          />
          <RoomFinishes boxes={PERMANENT_ROOM_LAYOUT.finishes} />
        </>
      )}

      {/* Stable parenting boundary for animated lifecycle objects */}
      <group name="room-dynamic-objects">
        <AnimatedRoomObjects
          intent={intent}
          interiorEnvelope={PERMANENT_ROOM_LAYOUT.interiorEnvelope}
          onProfileChange={handleProfileChange}
          onAmbientChange={handleAmbientChange}
        />
      </group>
    </group>
  );
}
