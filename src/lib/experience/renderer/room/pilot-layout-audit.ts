import type { ChapterId, ExperienceRegistry, Vec3 } from "../../../../domain";
import { getChapterById, getRoomById } from "../../selectors";
import { computePlacedWorldBounds } from "../assets/placement";
import {
  getProceduralModelMetrics,
  type ProceduralSpecKey,
} from "../assets/procedural-layout";
import {
  BEDROOM_INTERIOR_ENVELOPE,
  isBedroomChapterId,
} from "./bedroom-profile";
import {
  DEFAULT_TRANSITION_POLICY,
  isSafeDirectMove,
  resolveTransitionTargets,
} from "../transition";
import type { BoundingBox3, RoomWindowSpec } from "./types";

export type AabbOverlap = Readonly<{
  objectA: string;
  objectB: string;
  overlapSize: Vec3;
}>;

export type PilotChapterAudit = Readonly<{
  chapterId: ChapterId;
  roomId: string;
  lighting: string;
  targetKeys: readonly string[];
  diagnosticCodes: readonly string[];
  overlaps: readonly AabbOverlap[];
  meshCount: number;
  triangleCount: number;
  valid: boolean;
}>;

export type PilotVerticalSliceAudit = Readonly<{
  chapters: readonly PilotChapterAudit[];
  morningClosingMatch: boolean;
  sharedWhiteboardMoveSafe: boolean;
  sharedWhiteboardSweptOverlaps: readonly AabbOverlap[];
  valid: boolean;
}>;

export const PILOT_CHAPTER_IDS: readonly ChapterId[] = Object.freeze([
  "morning",
  "college",
  "laboratory",
  "gym",
  "closing",
]);

const OVERLAP_TOLERANCE = 1e-4;

export function computeAabbOverlap(
  a: BoundingBox3,
  b: BoundingBox3,
  tol = OVERLAP_TOLERANCE,
): Vec3 | null {
  const ox = Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]);
  const oy = Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]);
  const oz = Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]);
  if (ox > tol && oy > tol && oz > tol) {
    return Object.freeze([ox, oy, oz]) as Vec3;
  }
  return null;
}

export function auditPilotVerticalSlice(
  registry: ExperienceRegistry,
  interiorEnvelope: BoundingBox3,
  options: Readonly<{
    windowSpec?: RoomWindowSpec;
    rearWallInteriorZ?: number;
  }> = {},
): PilotVerticalSliceAudit {
  const chapters: PilotChapterAudit[] = [];

  for (const chapterId of PILOT_CHAPTER_IDS) {
    const chapter = getChapterById(registry, chapterId);
    const room = chapter ? getRoomById(registry, chapter.roomId) : undefined;
    if (!chapter || !room) {
      chapters.push(
        Object.freeze({
          chapterId,
          roomId: chapter?.roomId ?? "missing",
          lighting: "missing",
          targetKeys: Object.freeze([]),
          diagnosticCodes: Object.freeze(["MISSING_CHAPTER_OR_ROOM"]),
          overlaps: Object.freeze([]),
          meshCount: 0,
          triangleCount: 0,
          valid: false,
        }),
      );
      continue;
    }

    const isBedroom = isBedroomChapterId(chapterId);
    const chapterEnvelope = isBedroom
      ? BEDROOM_INTERIOR_ENVELOPE
      : interiorEnvelope;
    const chapterOpts = isBedroom ? {} : options;

    const resolved = resolveTransitionTargets(
      registry,
      chapterId,
      chapterEnvelope,
      chapterOpts,
    );
    const placedBoxes = resolved.targets.map((target) => ({
      key: target.key,
      box: computePlacedWorldBounds(
        target.asset.descriptor.normalizedBounds,
        target.placement.transform,
      ),
    }));

    const overlaps: AabbOverlap[] = [];
    for (let i = 0; i < placedBoxes.length; i += 1) {
      for (let j = i + 1; j < placedBoxes.length; j += 1) {
        const size = computeAabbOverlap(placedBoxes[i].box, placedBoxes[j].box);
        if (size) {
          overlaps.push(
            Object.freeze({
              objectA: placedBoxes[i].key,
              objectB: placedBoxes[j].key,
              overlapSize: size,
            }),
          );
        }
      }
    }

    let meshCount = 0;
    let triangleCount = 0;
    for (const target of resolved.targets) {
      if (isBedroom) continue;
      const metrics = getProceduralModelMetrics(
        target.asset.descriptor.fallbackKey as ProceduralSpecKey,
      );
      meshCount += metrics.meshCount;
      triangleCount += metrics.triangleCount;
    }

    chapters.push(
      Object.freeze({
        chapterId,
        roomId: room.id,
        lighting: room.environment.lighting,
        targetKeys: Object.freeze(resolved.targets.map((t) => t.key)),
        diagnosticCodes: Object.freeze(resolved.diagnostics.map((d) => d.code)),
        overlaps: Object.freeze(overlaps),
        meshCount,
        triangleCount,
        valid: resolved.diagnostics.length === 0 && overlaps.length === 0,
      }),
    );
  }

  // Morning & Closing bedroom parity check
  const morningTargets = resolveTransitionTargets(
    registry,
    "morning",
    BEDROOM_INTERIOR_ENVELOPE,
  ).targets;
  const closingTargets = resolveTransitionTargets(
    registry,
    "closing",
    BEDROOM_INTERIOR_ENVELOPE,
  ).targets;

  const morningClosingMatch =
    morningTargets.length === closingTargets.length &&
    morningTargets.every((m, idx) => {
      const c = closingTargets[idx];
      return (
        c &&
        m.key === c.key &&
        m.canonicalPose.position[0] === c.canonicalPose.position[0] &&
        m.canonicalPose.position[1] === c.canonicalPose.position[1] &&
        m.canonicalPose.position[2] === c.canonicalPose.position[2] &&
        m.canonicalPose.rotation[0] === c.canonicalPose.rotation[0] &&
        m.canonicalPose.rotation[1] === c.canonicalPose.rotation[1] &&
        m.canonicalPose.rotation[2] === c.canonicalPose.rotation[2] &&
        m.canonicalPose.scale[0] === c.canonicalPose.scale[0] &&
        m.canonicalPose.scale[1] === c.canonicalPose.scale[1] &&
        m.canonicalPose.scale[2] === c.canonicalPose.scale[2]
      );
    });

  // Shared whiteboard straight swept path check (college -> laboratory)
  const collegeTargets = resolveTransitionTargets(
    registry,
    "college",
    interiorEnvelope,
    options,
  ).targets;
  const labTargets = resolveTransitionTargets(
    registry,
    "laboratory",
    interiorEnvelope,
    options,
  ).targets;

  const wbCollege = collegeTargets.find((t) => t.key === "whiteboard");
  const wbLab = labTargets.find((t) => t.key === "whiteboard");
  let sharedWhiteboardMoveSafe = false;
  const sharedWhiteboardSweptOverlaps: AabbOverlap[] = [];

  if (wbCollege && wbLab) {
    sharedWhiteboardMoveSafe = isSafeDirectMove(
      wbLab,
      wbCollege.canonicalPose,
      wbLab.canonicalPose,
      interiorEnvelope,
      DEFAULT_TRANSITION_POLICY,
      options,
    );

    const startBox = computePlacedWorldBounds(
      wbCollege.asset.descriptor.normalizedBounds,
      wbCollege.placement.transform,
    );
    const endBox = computePlacedWorldBounds(
      wbLab.asset.descriptor.normalizedBounds,
      wbLab.placement.transform,
    );
    const sweptBox: BoundingBox3 = {
      min: [
        Math.min(startBox.min[0], endBox.min[0]),
        Math.min(startBox.min[1], endBox.min[1]),
        Math.min(startBox.min[2], endBox.min[2]),
      ],
      max: [
        Math.max(startBox.max[0], endBox.max[0]),
        Math.max(startBox.max[1], endBox.max[1]),
        Math.max(startBox.max[2], endBox.max[2]),
      ],
    };

    const occupants = [
      ...collegeTargets.filter((t) => t.key !== "whiteboard"),
      ...labTargets.filter((t) => t.key !== "whiteboard"),
    ];
    for (const occ of occupants) {
      const occBox = computePlacedWorldBounds(
        occ.asset.descriptor.normalizedBounds,
        occ.placement.transform,
      );
      const overlap = computeAabbOverlap(sweptBox, occBox);
      if (overlap) {
        sharedWhiteboardSweptOverlaps.push(
          Object.freeze({
            objectA: "whiteboard-swept",
            objectB: occ.key,
            overlapSize: overlap,
          }),
        );
      }
    }
  }

  return Object.freeze({
    chapters: Object.freeze(chapters),
    morningClosingMatch,
    sharedWhiteboardMoveSafe,
    sharedWhiteboardSweptOverlaps: Object.freeze(sharedWhiteboardSweptOverlaps),
    valid:
      chapters.every((c) => c.valid) &&
      morningClosingMatch &&
      sharedWhiteboardMoveSafe &&
      sharedWhiteboardSweptOverlaps.length === 0,
  });
}
