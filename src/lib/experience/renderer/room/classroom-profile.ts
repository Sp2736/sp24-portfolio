import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "./types";

export type ClassroomWindowBay = Readonly<{
  id: string;
  centerX: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  openFraction: number;
}>;

export type ClassroomBoxSegment = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  group: "floor" | "far-wall" | "teaching-wall" | "ceiling-strip";
}>;

export type ClassroomProfileSpec = Readonly<{
  id: "classroom-c02";
  localLengthX: number;
  localDepthZ: number;
  localHeightY: number;
  wallThickness: number;
  /** Single uniform isotropic scale mapping local room to shared 5.2x4.0 stage */
  uniformScale: number;
  windowSillY: number;
  windowHeadY: number;
  curtainRailY: number;
}>;

/**
 * Single typed source of truth for Reference Environment C02 (Photo-A led
 * conventional college classroom with Photo-C inferred teaching wall).
 * Local units: metres, Y-up, floor top Y = 0.
 * Normalized external hull at scale 0.64: 4.992 x 3.840 x 2.112 m
 * (fits cleanly inside shared 5.20 x 4.00 x 2.75 m plinth margin!).
 */
export const CLASSROOM_PROFILE_SPEC: ClassroomProfileSpec = Object.freeze({
  id: "classroom-c02",
  localLengthX: 7.8,
  localDepthZ: 6.0,
  localHeightY: 3.3,
  wallThickness: 0.16,
  uniformScale: 0.64,
  windowSillY: 0.85,
  windowHeadY: 2.75,
  curtainRailY: 2.92,
});

export const CLASSROOM_NORMALIZED_HULL: Readonly<{
  widthX: number;
  depthZ: number;
  heightY: number;
}> = Object.freeze({
  widthX: CLASSROOM_PROFILE_SPEC.localLengthX * CLASSROOM_PROFILE_SPEC.uniformScale,
  depthZ: CLASSROOM_PROFILE_SPEC.localDepthZ * CLASSROOM_PROFILE_SPEC.uniformScale,
  heightY: CLASSROOM_PROFILE_SPEC.localHeightY * CLASSROOM_PROFILE_SPEC.uniformScale,
});

export const CLASSROOM_INTERIOR_ENVELOPE: BoundingBox3 = Object.freeze({
  min: Object.freeze([
    -CLASSROOM_PROFILE_SPEC.localLengthX / 2 + CLASSROOM_PROFILE_SPEC.wallThickness,
    0,
    -CLASSROOM_PROFILE_SPEC.localDepthZ / 2 + CLASSROOM_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
  max: Object.freeze([
    CLASSROOM_PROFILE_SPEC.localLengthX / 2 - CLASSROOM_PROFILE_SPEC.wallThickness,
    CLASSROOM_PROFILE_SPEC.localHeightY,
    CLASSROOM_PROFILE_SPEC.localDepthZ / 2 - CLASSROOM_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
});

export const CLASSROOM_PALETTE = Object.freeze({
  wall: "#D9D0C4",
  ceiling: "#E1DAD0",
  floor: "#77776B",
  floorJoint: "#66675D",
  windowFrame: "#282523",
  windowBar: "#33302E",
  glass: "#C4D2D5",
  skyOutside: "#DDE5E8",
  curtainBase: "#795952",
  curtainMid: "#9D756B",
  curtainFold: "#4A3632",
  rod: "#6D625A",
  deskTop: "#DCDAD1",
  deskEdge: "#75473A",
  deskFrame: "#2E3030",
  chairSeat: "#B2B1A7",
  chairFrame: "#292B2C",
  fan: "#827C70",
  ac: "#DFDFD7",
  tubeHousing: "#E2E1D9",
  tubeEmissive: "#F9FAEF",
  whiteboard: "#E7E8E3",
  screen: "#ECECE6",
  boardEdge: "#4C4E4C",
  projector: "#282B30",
  lectern: "#AF8C65",
  paper: "#E7E3D7",
});

export const CLASSROOM_WINDOW_BAYS: readonly ClassroomWindowBay[] = Object.freeze([
  Object.freeze({
    id: "class-win-1",
    centerX: -1.75,
    minX: -2.5,
    maxX: -1.0,
    minY: CLASSROOM_PROFILE_SPEC.windowSillY,
    maxY: CLASSROOM_PROFILE_SPEC.windowHeadY,
    openFraction: 0.35, // ~65% covered
  }),
  Object.freeze({
    id: "class-win-2",
    centerX: 0.1,
    minX: -0.65,
    maxX: 0.85,
    minY: CLASSROOM_PROFILE_SPEC.windowSillY,
    maxY: CLASSROOM_PROFILE_SPEC.windowHeadY,
    openFraction: 0.55, // ~45% covered
  }),
  Object.freeze({
    id: "class-win-3",
    centerX: 1.95,
    minX: 1.2,
    maxX: 2.7,
    minY: CLASSROOM_PROFILE_SPEC.windowSillY,
    maxY: CLASSROOM_PROFILE_SPEC.windowHeadY,
    openFraction: 0.3, // ~70% covered
  }),
]);

export type ClassroomPhysicalLayout = Readonly<{
  spec: ClassroomProfileSpec;
  floorBoxes: readonly ClassroomBoxSegment[];
  farWallBoxes: readonly ClassroomBoxSegment[];
  teachingWallBoxes: readonly ClassroomBoxSegment[];
  ceilingBoxes: readonly ClassroomBoxSegment[];
  windowBays: readonly ClassroomWindowBay[];
}>;

function makeBox(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  group: ClassroomBoxSegment["group"],
): ClassroomBoxSegment {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Classroom box "${id}" has non-positive dimensions.`);
  }
  return Object.freeze({
    id,
    center: Object.freeze([
      (minX + maxX) / 2,
      (minY + maxY) / 2,
      (minZ + maxZ) / 2,
    ]) as Vec3,
    size: Object.freeze([
      maxX - minX,
      maxY - minY,
      maxZ - minZ,
    ]) as Vec3,
    group,
  });
}

function boxesOverlap(a: ClassroomBoxSegment, b: ClassroomBoxSegment): boolean {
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
 * Builds non-overlapping segmented far window wall (3 real tall apertures),
 * opaque front teaching wall (-X), smooth grey floor (Y=0 top), and narrow
 * retained ceiling strip/beams supporting fans, linear tubes, and projector.
 */
export function buildClassroomPhysicalLayout(
  spec: ClassroomProfileSpec = CLASSROOM_PROFILE_SPEC,
): ClassroomPhysicalLayout {
  const hl = spec.localLengthX / 2; // 3.90
  const hd = spec.localDepthZ / 2; // 3.00
  const wt = spec.wallThickness; // 0.16
  const h = spec.localHeightY; // 3.30

  const floorBoxes: ClassroomBoxSegment[] = [
    makeBox("class-floor", -hl, hl, -0.14, 0, -hd, hd, "floor"),
  ];

  // Far window wall (Z: -hd -> -hd+wt) with 3 real tall apertures
  const farWallBoxes: ClassroomBoxSegment[] = [
    makeBox("class-far-lower", -hl, hl, 0, spec.windowSillY, -hd, -hd + wt, "far-wall"),
    makeBox("class-far-header", -hl, hl, spec.windowHeadY, h, -hd, -hd + wt, "far-wall"),
  ];

  let cursor = -hl;
  CLASSROOM_WINDOW_BAYS.forEach((bay, idx) => {
    if (bay.minX > cursor + 1e-4) {
      farWallBoxes.push(
        makeBox(`class-far-pier-${idx}`, cursor, bay.minX, spec.windowSillY, spec.windowHeadY, -hd, -hd + wt, "far-wall"),
      );
    }
    cursor = bay.maxX;
  });
  if (hl > cursor + 1e-4) {
    farWallBoxes.push(
      makeBox(`class-far-pier-${CLASSROOM_WINDOW_BAYS.length}`, cursor, hl, spec.windowSillY, spec.windowHeadY, -hd, -hd + wt, "far-wall"),
    );
  }

  // Front teaching wall (X: -hl -> -hl+wt, Z: -hd+wt -> hd)
  const teachingWallBoxes: ClassroomBoxSegment[] = [
    makeBox("class-teaching-wall", -hl, -hl + wt, 0, h, -hd + wt, hd, "teaching-wall"),
  ];

  // Narrow retained ceiling strip + transverse beams (no full roof occluding view!)
  const ceilingBoxes: ClassroomBoxSegment[] = [
    makeBox("class-ceiling-strip", -hl + wt, hl, h - 0.12, h, -hd + wt, -hd + wt + 1.45, "ceiling-strip"),
    makeBox("class-beam-front", -hl + wt, -hl + wt + 0.36, h - 0.18, h, -hd + wt + 1.45, hd, "ceiling-strip"),
    makeBox("class-beam-mid", 0.0, 0.36, h - 0.18, h, -hd + wt + 1.45, 0.35, "ceiling-strip"),
  ];

  return Object.freeze({
    spec,
    floorBoxes: Object.freeze(floorBoxes),
    farWallBoxes: Object.freeze(farWallBoxes),
    teachingWallBoxes: Object.freeze(teachingWallBoxes),
    ceilingBoxes: Object.freeze(ceilingBoxes),
    windowBays: CLASSROOM_WINDOW_BAYS,
  });
}

export function findClassroomWallOverlaps(
  boxes: readonly ClassroomBoxSegment[],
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

export function isClassroomChapterId(chapterId: string): boolean {
  return chapterId === "college";
}

export function isClassroomRoomId(roomId: string): boolean {
  return roomId === "classroom";
}
