import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "./types";

export type CommuteProfileSpec = Readonly<{
  id: "commute-c01";
  lengthX: number;
  widthZ: number;
  heightY: number;
  wallThickness: number;
  deckThickness: number;
  lowerWallHeight: number;
  windowMinY: number;
  windowMaxY: number;
  rackUndersideY: number;
  rackDepthZ: number;
  rowCount: number;
  rowPitchX: number;
}>;

/**
 * Single typed source of truth for Reference Environment C01 (representative
 * 4-row coach-bus cutaway segment). Longitudinal axis X (+X forward), lateral
 * axis Z (-Z far window wall, +Z cutaway near side), floor top Y = 0.
 */
export const COMMUTE_PROFILE_SPEC: CommuteProfileSpec = Object.freeze({
  id: "commute-c01",
  lengthX: 5.0,
  widthZ: 2.48,
  heightY: 2.55,
  wallThickness: 0.08,
  deckThickness: 0.1,
  lowerWallHeight: 0.88,
  windowMinY: 0.93,
  windowMaxY: 1.96,
  rackUndersideY: 2.04,
  rackDepthZ: 0.36,
  rowCount: 4,
  rowPitchX: 1.0,
});

export const COMMUTE_INTERIOR_ENVELOPE: BoundingBox3 = Object.freeze({
  min: Object.freeze([
    -COMMUTE_PROFILE_SPEC.lengthX / 2 + 0.08,
    0,
    -COMMUTE_PROFILE_SPEC.widthZ / 2 + 0.07,
  ]) as Vec3,
  max: Object.freeze([
    COMMUTE_PROFILE_SPEC.lengthX / 2,
    COMMUTE_PROFILE_SPEC.heightY - 0.12,
    COMMUTE_PROFILE_SPEC.widthZ / 2 - 0.07,
  ]) as Vec3,
});

/**
 * Lighting-corrected PBR reconstruction palette from room-commute.md Section 4.2.
 */
export const COMMUTE_PALETTE = Object.freeze({
  seatCharcoal: "#26292C",
  seatSide: "#34393F",
  headrestRed: "#D74325",
  headrestEdge: "#E86546",
  quiltPanel: "#373D40",
  quiltStitch: "#946461",
  trimMetal: "#ADB8BE",
  armrestMatte: "#34383B",
  deck: "#9FA0A1",
  deckEdge: "#686C70",
  lowerWall: "#D1C3A8",
  rackCream: "#D8C8AA",
  rackRecess: "#292526",
  curtainGold: "#D99F1B",
  curtainRim: "#C4870B",
  ceilingGold: "#B89554",
  windowFrame: "#242931",
  windowSill: "#686157",
  glass: "#C9D3D9",
  overheadConsole: "#252526",
  skyUpper: "#A5B1C0",
  cloud: "#A89A8C",
  horizon: "#E9A45C",
  sun: "#FFD891",
  road: "#615A55",
  treesDark: "#514C35",
  treesMid: "#5D6246",
  laneLines: "#D0C8B5",
});

export const COMMUTE_TEXTURES = Object.freeze({
  diamondQuilt: "/textures/commute/diamond-quilt.png",
  goldenSky: "/textures/commute/golden-sky.png",
  glyphZzz: "/textures/commute/glyph-zzz.png",
  glyphHaha: "/textures/commute/glyph-haha.png",
  glyphNote: "/textures/commute/glyph-note.png",
});

/**
 * Privacy-safe broad route context derived from supplied reference C3.
 * Exact pickup address, coordinates, and map tiles are deliberately excluded.
 */
export const COMMUTE_ROUTE_CONTEXT = Object.freeze({
  origin: "Vadodara",
  destination: "CHARUSAT",
  distanceLabel: "~72 km",
  durationLabel: "~1h 34m",
  disclaimer: "Reference journey snapshot, not live travel time",
});

export type CommuteBoxSegment = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  group: "deck" | "far-wall" | "near-cutaway" | "rear-bulkhead" | "rack";
}>;

export type CommuteWindowBay = Readonly<{
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  zPlane: number;
}>;

export type CommutePhysicalLayout = Readonly<{
  spec: CommuteProfileSpec;
  interiorEnvelope: BoundingBox3;
  deckBoxes: readonly CommuteBoxSegment[];
  farWallBoxes: readonly CommuteBoxSegment[];
  nearWallBoxes: readonly CommuteBoxSegment[];
  rearBulkheadBoxes: readonly CommuteBoxSegment[];
  rackBoxes: readonly CommuteBoxSegment[];
  windowBays: readonly CommuteWindowBay[];
}>;

function makeBox(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  group: CommuteBoxSegment["group"],
): CommuteBoxSegment {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Commute box "${id}" has non-positive dimensions.`);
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

function boxesOverlap(a: CommuteBoxSegment, b: CommuteBoxSegment): boolean {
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
 * Builds non-overlapping coach deck, segmented far-side wall with 4 real
 * window apertures, low cutaway near-side sill, rear bulkhead, and cream rack.
 */
export function buildCommutePhysicalLayout(
  spec: CommuteProfileSpec = COMMUTE_PROFILE_SPEC,
): CommutePhysicalLayout {
  const hl = spec.lengthX / 2; // 2.50
  const hw = spec.widthZ / 2; // 1.24
  const wt = spec.wallThickness; // 0.08
  const farOuterZ = -hw;
  const farInnerZ = -hw + wt;
  const nearInnerZ = hw - wt;
  const nearOuterZ = hw;

  const deckBoxes: CommuteBoxSegment[] = [
    makeBox("coach-deck", -hl, hl, -spec.deckThickness, 0, -hw, hw, "deck"),
  ];

  // 4 window bays aligned with rows R4 (-1.5), R3 (-0.5), R2 (+0.5), R1 (+1.5)
  const bayWidth = 0.96;
  const bayCenters = [-1.5, -0.5, 0.5, 1.5];
  const windowBays: CommuteWindowBay[] = bayCenters.map((cx, idx) =>
    Object.freeze({
      id: `coach-win-${idx + 1}`,
      minX: cx - bayWidth / 2,
      maxX: cx + bayWidth / 2,
      minY: spec.windowMinY,
      maxY: spec.windowMaxY,
      zPlane: farOuterZ + wt / 2,
    }),
  );

  // Segmented far-side wall (zero overlap across apertures!)
  const farWallBoxes: CommuteBoxSegment[] = [
    makeBox("far-lower-wall", -hl, hl, 0, spec.windowMinY, farOuterZ, farInnerZ, "far-wall"),
    makeBox("far-upper-header", -hl, hl, spec.windowMaxY, spec.heightY, farOuterZ, farInnerZ, "far-wall"),
  ];

  // Dark vertical pillars strictly between Y: [windowMinY, windowMaxY]
  let cursor = -hl;
  windowBays.forEach((bay, idx) => {
    if (bay.minX > cursor + 1e-4) {
      farWallBoxes.push(
        makeBox(`far-pillar-${idx}`, cursor, bay.minX, spec.windowMinY, spec.windowMaxY, farOuterZ, farInnerZ, "far-wall"),
      );
    }
    cursor = bay.maxX;
  });
  if (hl > cursor + 1e-4) {
    farWallBoxes.push(
      makeBox(`far-pillar-${windowBays.length}`, cursor, hl, spec.windowMinY, spec.windowMaxY, farOuterZ, farInnerZ, "far-wall"),
    );
  }

  // Low cutaway near-side sill so near-side passengers remain fully visible
  const nearWallBoxes: CommuteBoxSegment[] = [
    makeBox("near-cutaway-sill", -hl, hl, 0, 0.36, nearInnerZ, nearOuterZ, "near-cutaway"),
  ];

  // Rear bulkhead at X = -hl (front +X stays open cutaway)
  const rearBulkheadBoxes: CommuteBoxSegment[] = [
    makeBox("rear-bulkhead-lower", -hl, -hl + wt, 0, spec.windowMinY, farInnerZ, nearInnerZ, "rear-bulkhead"),
    makeBox("rear-bulkhead-header", -hl, -hl + wt, spec.windowMaxY, spec.heightY, farInnerZ, nearInnerZ, "rear-bulkhead"),
  ];

  // Far-side cream overhead luggage rack supported against far wall upper zone
  const rackBoxes: CommuteBoxSegment[] = [
    makeBox("far-rack-shelf", -hl + wt, hl, spec.rackUndersideY, spec.rackUndersideY + 0.05, farInnerZ, farInnerZ + spec.rackDepthZ, "rack"),
    makeBox("far-rack-lip", -hl + wt, hl, spec.rackUndersideY + 0.05, spec.rackUndersideY + 0.12, farInnerZ + spec.rackDepthZ - 0.04, farInnerZ + spec.rackDepthZ, "rack"),
    makeBox("far-rack-backing", -hl + wt, hl, spec.rackUndersideY + 0.05, spec.heightY - 0.12, farInnerZ, farInnerZ + 0.03, "rack"),
    makeBox("far-ceiling-shoulder", -hl + wt, hl, spec.heightY - 0.12, spec.heightY, farInnerZ, farInnerZ + spec.rackDepthZ + 0.18, "rack"),
  ];

  return Object.freeze({
    spec,
    interiorEnvelope: COMMUTE_INTERIOR_ENVELOPE,
    deckBoxes: Object.freeze(deckBoxes),
    farWallBoxes: Object.freeze(farWallBoxes),
    nearWallBoxes: Object.freeze(nearWallBoxes),
    rearBulkheadBoxes: Object.freeze(rearBulkheadBoxes),
    rackBoxes: Object.freeze(rackBoxes),
    windowBays: Object.freeze(windowBays),
  });
}

export function findCommuteWallOverlaps(
  boxes: readonly CommuteBoxSegment[],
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

export function isCommuteChapterId(chapterId: string): boolean {
  return chapterId === "commute";
}

export function isCommuteRoomId(roomId: string): boolean {
  return roomId === "transit";
}
