import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "./types";

export type LaboratoryWindowBay = Readonly<{
  id: string;
  centerX: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  /** Fraction of window height covered from top down by dark roller blind (0..1) */
  blindDropFraction: number;
}>;

export type LaboratoryBoxSegment = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  group: "floor" | "far-wall" | "teaching-wall" | "ceiling-strip";
}>;

export type LaboratoryProfileSpec = Readonly<{
  id: "laboratory-c03-l1";
  localLengthX: number;
  localDepthZ: number;
  localHeightY: number;
  wallThickness: number;
  /** Single uniform isotropic scale mapping local room inside shared 5.20 x 4.00 x 2.75 m plinth */
  uniformScale: number;
  windowSillY: number;
  windowHeadY: number;
}>;

/**
 * Single typed source of truth for Reference Environment C03 (L1 primary
 * computer laboratory cutaway, with L2-informed ceiling/activity inference).
 * Local units: metres, Y-up, floor top Y = 0.
 * Normalized external hull at scale 0.51: 4.488 x 3.825 x 1.6575 m
 * (fits cleanly inside shared 5.20 x 4.00 x 2.75 m plinth with positive margins).
 */
export const LABORATORY_PROFILE_SPEC: LaboratoryProfileSpec = Object.freeze({
  id: "laboratory-c03-l1",
  localLengthX: 8.8,
  localDepthZ: 7.5,
  localHeightY: 3.25,
  wallThickness: 0.16,
  uniformScale: 0.51,
  windowSillY: 0.85,
  windowHeadY: 2.75,
});

export const LABORATORY_NORMALIZED_HULL: Readonly<{
  widthX: number;
  depthZ: number;
  heightY: number;
}> = Object.freeze({
  widthX:
    LABORATORY_PROFILE_SPEC.localLengthX * LABORATORY_PROFILE_SPEC.uniformScale,
  depthZ:
    LABORATORY_PROFILE_SPEC.localDepthZ * LABORATORY_PROFILE_SPEC.uniformScale,
  heightY:
    LABORATORY_PROFILE_SPEC.localHeightY * LABORATORY_PROFILE_SPEC.uniformScale,
});

export const LABORATORY_INTERIOR_ENVELOPE: BoundingBox3 = Object.freeze({
  min: Object.freeze([
    -LABORATORY_PROFILE_SPEC.localLengthX / 2 +
      LABORATORY_PROFILE_SPEC.wallThickness,
    0,
    -LABORATORY_PROFILE_SPEC.localDepthZ / 2 +
      LABORATORY_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
  max: Object.freeze([
    LABORATORY_PROFILE_SPEC.localLengthX / 2 -
      LABORATORY_PROFILE_SPEC.wallThickness,
    LABORATORY_PROFILE_SPEC.localHeightY,
    LABORATORY_PROFILE_SPEC.localDepthZ / 2 -
      LABORATORY_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
});

/**
 * Authored sRGB palette from room-laboratory.md Section 4.2 (L1 primary).
 */
export const LABORATORY_PALETTE = Object.freeze({
  wall: "#EBE6E2",
  ceiling: "#ECEAE4",
  floor: "#D4D2CD",
  floorJoint: "#BEBABA",
  windowFrame: "#48484A",
  blinds: "#887E7A",
  blindEdge: "#EAE6E0",
  skyOutside: "#E7F0F4",
  deskTop: "#ECEAE5",
  deskEdge: "#625E5C",
  frame: "#3E4345",
  chairFabric: "#8A2C46",
  chairFabricLit: "#A6465C",
  chairShell: "#424648",
  chairArm: "#4C4E52",
  chairColumn: "#5D6266",
  chairCaster: "#35393C",
  monitorCase: "#363A3E",
  monitorGlass: "#222830",
  screenDark: "#2A3846",
  screenLight: "#E2EAE4",
  keyboard: "#404448",
  mouse: "#474B4F",
  cable: "#4E5054",
  ac: "#ECEAE2",
  noticeboard: "#223863",
  boardFrame: "#4A4D50",
  whiteboard: "#F0F1EB",
  enclosure: "#3D4246",
  fan: "#6B6059",
  light: "#FFFFFF",
  paper: "#EEEAD8",
});

export const LABORATORY_WINDOW_BAYS: readonly LaboratoryWindowBay[] =
  Object.freeze([
    Object.freeze({
      id: "lab-win-1",
      centerX: -2.25,
      minX: -2.975,
      maxX: -1.525,
      minY: LABORATORY_PROFILE_SPEC.windowSillY,
      maxY: LABORATORY_PROFILE_SPEC.windowHeadY,
      blindDropFraction: 0.92,
    }),
    Object.freeze({
      id: "lab-win-2",
      centerX: -0.45,
      minX: -1.175,
      maxX: 0.275,
      minY: LABORATORY_PROFILE_SPEC.windowSillY,
      maxY: LABORATORY_PROFILE_SPEC.windowHeadY,
      blindDropFraction: 0.84, // slightly raised ~15-20% for natural daylight cue
    }),
    Object.freeze({
      id: "lab-win-3",
      centerX: 1.35,
      minX: 0.625,
      maxX: 2.075,
      minY: LABORATORY_PROFILE_SPEC.windowSillY,
      maxY: LABORATORY_PROFILE_SPEC.windowHeadY,
      blindDropFraction: 0.94,
    }),
  ]);

export const LABORATORY_AC_POSITION: Vec3 = Object.freeze([3.05, 2.94, -3.485]);
export const LABORATORY_NOTICEBOARD_POSITION: Vec3 = Object.freeze([
  -4.215, 1.62, -0.8,
]);
export const LABORATORY_ENCLOSURE_POSITION: Vec3 = Object.freeze([
  -4.13, 1.56, -2.1,
]);
export const LABORATORY_WHITEBOARD_POSITION: Vec3 = Object.freeze([
  -4.215, 1.58, 1.6,
]);

export type LaboratoryPhysicalLayout = Readonly<{
  spec: LaboratoryProfileSpec;
  floorBoxes: readonly LaboratoryBoxSegment[];
  farWallBoxes: readonly LaboratoryBoxSegment[];
  teachingWallBoxes: readonly LaboratoryBoxSegment[];
  ceilingBoxes: readonly LaboratoryBoxSegment[];
  windowBays: readonly LaboratoryWindowBay[];
}>;

function makeBox(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  group: LaboratoryBoxSegment["group"],
): LaboratoryBoxSegment {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Laboratory box "${id}" has non-positive dimensions.`);
  }
  return Object.freeze({
    id,
    center: Object.freeze([
      (minX + maxX) / 2,
      (minY + maxY) / 2,
      (minZ + maxZ) / 2,
    ]) as Vec3,
    size: Object.freeze([maxX - minX, maxY - minY, maxZ - minZ]) as Vec3,
    group,
  });
}

function boxesOverlap(a: LaboratoryBoxSegment, b: LaboratoryBoxSegment): boolean {
  const tol = 1e-4;
  return (
    Math.min(a.center[0] + a.size[0] / 2, b.center[0] + b.size[0] / 2) -
      Math.max(a.center[0] - a.size[0] / 2, b.center[0] - b.size[0] / 2) >
      tol &&
    Math.min(a.center[1] + a.size[1] / 2, b.center[1] + b.size[1] / 2) -
      Math.max(a.center[1] - a.size[1] / 2, b.center[1] - b.size[1] / 2) >
      tol &&
    Math.min(a.center[2] + a.size[2] / 2, b.center[2] + b.size[2] / 2) -
      Math.max(a.center[2] - a.size[2] / 2, b.center[2] - b.size[2] / 2) >
      tol
  );
}

/**
 * Builds non-overlapping segmented far window wall (3 real tall apertures
 * fitted with recessed dark roller blinds), opaque instructor wall (-X),
 * smooth light-grey floor (Y = 0 top), and retained L2-informed ceiling
 * strip/beams carrying 3 fans, 4 linear tube fittings, and projector.
 */
export function buildLaboratoryPhysicalLayout(
  spec: LaboratoryProfileSpec = LABORATORY_PROFILE_SPEC,
): LaboratoryPhysicalLayout {
  const hl = spec.localLengthX / 2; // 4.40
  const hd = spec.localDepthZ / 2; // 3.75
  const wt = spec.wallThickness; // 0.16
  const h = spec.localHeightY; // 3.25

  const floorBoxes: LaboratoryBoxSegment[] = [
    makeBox("lab-floor", -hl, hl, -0.14, 0, -hd, hd, "floor"),
  ];

  const farWallBoxes: LaboratoryBoxSegment[] = [
    makeBox(
      "lab-far-lower",
      -hl,
      hl,
      0,
      spec.windowSillY,
      -hd,
      -hd + wt,
      "far-wall",
    ),
    makeBox(
      "lab-far-header",
      -hl,
      hl,
      spec.windowHeadY,
      h,
      -hd,
      -hd + wt,
      "far-wall",
    ),
  ];

  let cursor = -hl;
  LABORATORY_WINDOW_BAYS.forEach((bay, idx) => {
    if (bay.minX > cursor + 1e-4) {
      farWallBoxes.push(
        makeBox(
          `lab-far-pier-${idx}`,
          cursor,
          bay.minX,
          spec.windowSillY,
          spec.windowHeadY,
          -hd,
          -hd + wt,
          "far-wall",
        ),
      );
    }
    cursor = bay.maxX;
  });
  if (hl > cursor + 1e-4) {
    farWallBoxes.push(
      makeBox(
        `lab-far-pier-${LABORATORY_WINDOW_BAYS.length}`,
        cursor,
        hl,
        spec.windowSillY,
        spec.windowHeadY,
        -hd,
        -hd + wt,
        "far-wall",
      ),
    );
  }

  const teachingWallBoxes: LaboratoryBoxSegment[] = [
    makeBox(
      "lab-teaching-wall",
      -hl,
      -hl + wt,
      0,
      h,
      -hd + wt,
      hd,
      "teaching-wall",
    ),
  ];

  // Retained far-side ceiling strip + transverse beams (no roof blocking cutaway!)
  const ceilingBoxes: LaboratoryBoxSegment[] = [
    makeBox(
      "lab-ceiling-strip",
      -hl + wt,
      hl,
      h - 0.12,
      h,
      -hd + wt,
      -2.05,
      "ceiling-strip",
    ),
    makeBox(
      "lab-beam-front",
      -hl + wt,
      -hl + wt + 0.36,
      h - 0.18,
      h,
      -2.05,
      hd,
      "ceiling-strip",
    ),
    makeBox(
      "lab-beam-mid",
      -0.2,
      0.2,
      h - 0.18,
      h,
      -2.05,
      0.4,
      "ceiling-strip",
    ),
  ];

  return Object.freeze({
    spec,
    floorBoxes: Object.freeze(floorBoxes),
    farWallBoxes: Object.freeze(farWallBoxes),
    teachingWallBoxes: Object.freeze(teachingWallBoxes),
    ceilingBoxes: Object.freeze(ceilingBoxes),
    windowBays: LABORATORY_WINDOW_BAYS,
  });
}

export function findLaboratoryWallOverlaps(
  boxes: readonly LaboratoryBoxSegment[],
): readonly (readonly [string, string])[] {
  const pairs: (readonly [string, string])[] = [];
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      if (boxesOverlap(boxes[i], boxes[j])) {
        pairs.push([boxes[i].id, boxes[j].id] as const);
      }
    }
  }
  return Object.freeze(pairs);
}

export function isLaboratoryChapterId(chapterId: string): boolean {
  return chapterId === "laboratory";
}

export function isLaboratoryRoomId(roomId: string): boolean {
  return roomId === "laboratory";
}
