import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "./types";

export type GymBoxSegment = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  group: "floor" | "mirror-wall" | "window-wall" | "ceiling";
}>;

export type GymWindowBay = Readonly<{
  id: string;
  centerZ: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
}>;

export type GymProfileSpec = Readonly<{
  id: "gym-c06";
  localLengthX: number;
  localDepthZ: number;
  localHeightY: number;
  wallThickness: number;
  /** Single uniform isotropic scale fitting 9.40x7.30x3.20m cleanly inside shared 5.20x4.00x2.75m plinth */
  uniformScale: number;
}>;

/**
 * Single typed source of truth for Reference Environment C06 (unbranded gym
 * cutaway with 3 floor zones: charcoal/slate rubber tiles, green turf strip,
 * and warm wood studio edge). Zero sponsors, logos, or promotional signage.
 * Normalized hull at scale 0.53: 4.982 x 3.869 x 1.696 m.
 */
export const GYM_PROFILE_SPEC: GymProfileSpec = Object.freeze({
  id: "gym-c06",
  localLengthX: 9.4,
  localDepthZ: 7.3,
  localHeightY: 3.2,
  wallThickness: 0.16,
  uniformScale: 0.53,
});

export const GYM_NORMALIZED_HULL: Readonly<{
  widthX: number;
  depthZ: number;
  heightY: number;
}> = Object.freeze({
  widthX: GYM_PROFILE_SPEC.localLengthX * GYM_PROFILE_SPEC.uniformScale,
  depthZ: GYM_PROFILE_SPEC.localDepthZ * GYM_PROFILE_SPEC.uniformScale,
  heightY: GYM_PROFILE_SPEC.localHeightY * GYM_PROFILE_SPEC.uniformScale,
});

export const GYM_INTERIOR_ENVELOPE: BoundingBox3 = Object.freeze({
  min: Object.freeze([
    -GYM_PROFILE_SPEC.localLengthX / 2 + GYM_PROFILE_SPEC.wallThickness,
    0,
    -GYM_PROFILE_SPEC.localDepthZ / 2 + GYM_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
  max: Object.freeze([
    GYM_PROFILE_SPEC.localLengthX / 2 - GYM_PROFILE_SPEC.wallThickness,
    GYM_PROFILE_SPEC.localHeightY,
    GYM_PROFILE_SPEC.localDepthZ / 2 - GYM_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
});

/**
 * Authored sRGB palette from room-gym.md Section 4.1 (strictly unbranded).
 */
export const GYM_PALETTE = Object.freeze({
  rubberDark: "#6D7880",
  rubberMid: "#86939D",
  rubberLight: "#A0ABB4",
  floorSeam: "#555F67",
  turf: "#7AA552",
  turfShadow: "#5E843E",
  wood: "#C49A6E",
  woodAlt: "#CFA980",
  mirror: "#DCE6EA",
  mirrorFrame: "#5D666D",
  wallNeutral: "#E8E4DA",
  wallDark: "#7A8289",
  ceilingDark: "#505860",
  beam: "#ECE7DC",
  amberBand: "#E39D4E",
  windowFrame: "#4E565C",
  curtain: "#E4D9C5",
  curtainShadow: "#C2B6A0",
  nightExterior: "#6B84A4",
  lightEmissive: "#FFFFFF",
  steel: "#CBD2D6",
  steelDark: "#636C75",
  redFrame: "#D6424A",
  redAccent: "#E55A5F",
  pad: "#3E444A",
  padEdge: "#565E66",
  rubberWeight: "#383E45",
  grip: "#C4CCD0",
  cable: "#687078",
  weightStack: "#586068",
  pulley: "#747D85",
  stepBlue: "#4B82B4",
  mat: "#6B747C",
});

export const GYM_FLOOR_ZONES = Object.freeze({
  turf: Object.freeze({ minX: -2.5, maxX: 4.54, minZ: 0.75, maxZ: 2.35 }),
  wood: Object.freeze({ minX: -0.8, maxX: 4.54, minZ: 2.35, maxZ: 3.49 }),
});

export const GYM_WINDOW_BAYS: readonly GymWindowBay[] = Object.freeze([
  Object.freeze({
    id: "gym-win-1",
    centerZ: -2.1,
    minZ: -2.7,
    maxZ: -1.5,
    minY: 0.75,
    maxY: 2.65,
  }),
  Object.freeze({
    id: "gym-win-2",
    centerZ: 2.3,
    minZ: 1.75,
    maxZ: 2.85,
    minY: 0.75,
    maxY: 2.65,
  }),
]);

export type GymPhysicalLayout = Readonly<{
  spec: GymProfileSpec;
  floorBoxes: readonly GymBoxSegment[];
  mirrorWallBoxes: readonly GymBoxSegment[];
  windowWallBoxes: readonly GymBoxSegment[];
  ceilingBoxes: readonly GymBoxSegment[];
  windowBays: readonly GymWindowBay[];
}>;

function makeBox(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  group: GymBoxSegment["group"],
): GymBoxSegment {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Gym box "${id}" has non-positive dimensions.`);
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

function boxesOverlap(a: GymBoxSegment, b: GymBoxSegment): boolean {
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
 * Builds non-overlapping structural slab (Y = 0 top), far mirror wall (-Z),
 * window wall (-X, 2 bays clear of cable station), and retained dark ceiling
 * recess framed by pale cream beams. Zero promotional panels or branding.
 */
export function buildGymPhysicalLayout(
  spec: GymProfileSpec = GYM_PROFILE_SPEC,
): GymPhysicalLayout {
  const hl = spec.localLengthX / 2; // 4.70
  const hd = spec.localDepthZ / 2; // 3.65
  const wt = spec.wallThickness; // 0.16
  const h = spec.localHeightY; // 3.20

  const floorBoxes: GymBoxSegment[] = [
    makeBox("gym-slab", -hl, hl, -0.14, 0, -hd, hd, "floor"),
  ];

  // Retained far mirror wall (-Z)
  const mirrorWallBoxes: GymBoxSegment[] = [
    makeBox("gym-mirror-wall", -hl, hl, 0, h, -hd, -hd + wt, "mirror-wall"),
  ];

  // Left end wall (-X) around 2 window bays clear of cable station Z=[-.15, +1.45]
  const windowWallBoxes: GymBoxSegment[] = [
    makeBox("gym-win-lower", -hl, -hl + wt, 0, 0.75, -hd + wt, hd, "window-wall"),
    makeBox("gym-win-header", -hl, -hl + wt, 2.65, h, -hd + wt, hd, "window-wall"),
  ];

  let cursor = -hd + wt;
  GYM_WINDOW_BAYS.forEach((bay, idx) => {
    if (bay.minZ > cursor + 1e-4) {
      windowWallBoxes.push(
        makeBox(
          `gym-win-pier-${idx}`,
          -hl,
          -hl + wt,
          0.75,
          2.65,
          cursor,
          bay.minZ,
          "window-wall",
        ),
      );
    }
    cursor = bay.maxZ;
  });
  if (hd > cursor + 1e-4) {
    windowWallBoxes.push(
      makeBox(
        `gym-win-pier-${GYM_WINDOW_BAYS.length}`,
        -hl,
        -hl + wt,
        0.75,
        2.65,
        cursor,
        hd,
        "window-wall",
      ),
    );
  }

  // Dark ceiling recess strip along far mirror wall framed by pale cream beams
  const ceilingBoxes: GymBoxSegment[] = [
    makeBox("gym-ceiling-recess", -hl + wt, hl, h - 0.12, h, -hd + wt, -1.95, "ceiling"),
    makeBox("gym-beam-front", -hl + wt, hl, h - 0.2, h, -1.95, -1.72, "ceiling"),
    makeBox("gym-beam-left", -hl + wt, -3.5, h - 0.16, h, -1.72, hd, "ceiling"),
  ];

  return Object.freeze({
    spec,
    floorBoxes: Object.freeze(floorBoxes),
    mirrorWallBoxes: Object.freeze(mirrorWallBoxes),
    windowWallBoxes: Object.freeze(windowWallBoxes),
    ceilingBoxes: Object.freeze(ceilingBoxes),
    windowBays: GYM_WINDOW_BAYS,
  });
}

export function findGymWallOverlaps(
  boxes: readonly GymBoxSegment[],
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

export function isGymChapterId(chapterId: string): boolean {
  return chapterId === "gym";
}

export function isGymRoomId(roomId: string): boolean {
  return roomId === "training-room";
}
