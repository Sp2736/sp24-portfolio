"use client";

import { experienceRegistry } from "@/data";
import { getChapterById, getRoomById } from "@/lib/experience";
import type { BoundingBox3 } from "@/lib/experience/renderer";
import { ObjectAssetSlot } from "./object-asset-slot";

export type PilotRoomObjectsProps = {
  chapterId: string;
  interiorEnvelope: BoundingBox3;
};

export function PilotRoomObjects({
  chapterId,
  interiorEnvelope,
}: PilotRoomObjectsProps) {
  const chapter = getChapterById(experienceRegistry, chapterId);
  const room = chapter ? getRoomById(experienceRegistry, chapter.roomId) : undefined;
  const placements = room?.placements ?? [];

  return (
    <>
      {placements.map((placement) => (
        <ObjectAssetSlot
          key={`${chapterId}:${placement.objectId}`}
          placement={placement}
          interiorEnvelope={interiorEnvelope}
        />
      ))}
    </>
  );
}
