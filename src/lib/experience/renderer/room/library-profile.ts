import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "./types";

export type LibraryWindowBay = Readonly<{
  id: string;
  centerX: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}>;

export type LibraryBoxSegment = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  group: "floor" | "end-wall" | "window-wall" | "ceiling-strip";
}>;

export type LibraryProfileSpec = Readonly<{
  id: "library-c05";
  localLengthX: number;
  localDepthZ: number;
  localHeightY: number;
  wallThickness: number;
  /** Single uniform isotropic scale mapping local 8.80x6.80x3.20m cleanly inside shared 5.20x4.00x2.75m plinth */
  uniformScale: number;
  windowSillY: number;
  windowHeadY: number;
}>;

/**
 * Single typed source of truth for Reference Environment C05 (L1 teal-steel
 * book stacks + owner-requested round 4-seat study table with laptops & headphones).
 * Local units: metres, Y-up, floor top Y = 0.
 * Normalized hull at scale 0.56: 4.928 x 3.808 x 1.792 m.
 */
export const LIBRARY_PROFILE_SPEC: LibraryProfileSpec = Object.freeze({
  id: "library-c05",
  localLengthX: 8.8,
  localDepthZ: 6.8,
  localHeightY: 3.2,
  wallThickness: 0.16,
  uniformScale: 0.56,
  windowSillY: 0.65,
  windowHeadY: 2.65,
});

export const LIBRARY_NORMALIZED_HULL: Readonly<{
  widthX: number;
  depthZ: number;
  heightY: number;
}> = Object.freeze({
  widthX: LIBRARY_PROFILE_SPEC.localLengthX * LIBRARY_PROFILE_SPEC.uniformScale,
  depthZ: LIBRARY_PROFILE_SPEC.localDepthZ * LIBRARY_PROFILE_SPEC.uniformScale,
  heightY: LIBRARY_PROFILE_SPEC.localHeightY * LIBRARY_PROFILE_SPEC.uniformScale,
});

export const LIBRARY_INTERIOR_ENVELOPE: BoundingBox3 = Object.freeze({
  min: Object.freeze([
    -LIBRARY_PROFILE_SPEC.localLengthX / 2 + LIBRARY_PROFILE_SPEC.wallThickness,
    0,
    -LIBRARY_PROFILE_SPEC.localDepthZ / 2 + LIBRARY_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
  max: Object.freeze([
    LIBRARY_PROFILE_SPEC.localLengthX / 2 - LIBRARY_PROFILE_SPEC.wallThickness,
    LIBRARY_PROFILE_SPEC.localHeightY,
    LIBRARY_PROFILE_SPEC.localDepthZ / 2 - LIBRARY_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
});

/**
 * Authored sRGB palette from room-library.md Section 4.1 (L1 primary).
 */
export const LIBRARY_PALETTE = Object.freeze({
  wall: "#E0DED4",
  ceiling: "#E9E7DD",
  floor: "#CBCBC0",
  floorSeam: "#B0B1A7",
  windowFrame: "#303635",
  glass: "#C7DADE",
  glassFrostedLower: "#9EB2B4",
  skyOutside: "#E7F0EE",
  rackUpright: "#648786",
  rackEdge: "#779797",
  rackShadow: "#496563",
  shelfBoard: "#B4BEB5",
  label: "#E6E5DB",
  tableTop: "#CEB99A",
  tableEdge: "#B49B79",
  tableFrame: "#3A4140",
  chairShell: "#D0C2AA",
  chairLegs: "#3B403E",
  page: "#E9E3D1",
  paperShadow: "#CECCB9",
  laptopSilver: "#B9BDBC",
  laptopDark: "#2D3338",
  screenDark: "#24343E",
  screenLight: "#D6DEDB",
  headphoneDark: "#303537",
  headphoneNeutral: "#AEAFA9",
  fan: "#C4C7BC",
  light: "#F8F9ED",
});

export const LIBRARY_BOOK_PALETTE: readonly string[] = Object.freeze([
  "#783F44", // burgundy
  "#B45D42", // brick
  "#C09A52", // amber
  "#78815A", // olive
  "#587265", // forest
  "#4E7B80", // teal
  "#5D7793", // dusty blue
  "#44576D", // slate navy
  "#74617F", // plum
  "#C8B695", // warm beige
  "#4B5353", // charcoal
  "#D8D3BE", // ivory
]);

export const LIBRARY_WINDOW_BAYS: readonly LibraryWindowBay[] = Object.freeze([
  Object.freeze({
    id: "lib-win-1",
    centerX: -2.8,
    minX: -3.56,
    maxX: -2.04,
    minY: LIBRARY_PROFILE_SPEC.windowSillY,
    maxY: LIBRARY_PROFILE_SPEC.windowHeadY,
  }),
  Object.freeze({
    id: "lib-win-2",
    centerX: -0.8,
    minX: -1.56,
    maxX: -0.04,
    minY: LIBRARY_PROFILE_SPEC.windowSillY,
    maxY: LIBRARY_PROFILE_SPEC.windowHeadY,
  }),
  Object.freeze({
    id: "lib-win-3",
    centerX: 1.2,
    minX: 0.44,
    maxX: 1.96,
    minY: LIBRARY_PROFILE_SPEC.windowSillY,
    maxY: LIBRARY_PROFILE_SPEC.windowHeadY,
  }),
]);

export type LibraryPhysicalLayout = Readonly<{
  spec: LibraryProfileSpec;
  floorBoxes: readonly LibraryBoxSegment[];
  endWallBoxes: readonly LibraryBoxSegment[];
  windowWallBoxes: readonly LibraryBoxSegment[];
  ceilingBoxes: readonly LibraryBoxSegment[];
  windowBays: readonly LibraryWindowBay[];
}>;

function makeBox(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  group: LibraryBoxSegment["group"],
): LibraryBoxSegment {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Library box "${id}" has non-positive dimensions.`);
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

function boxesOverlap(a: LibraryBoxSegment, b: LibraryBoxSegment): boolean {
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
 * Builds non-overlapping pale floor (Y=0 top), -X end wall, -Z window wall
 * with 3 real tall dark-gridded apertures, and retained ceiling strip/beam
 * supporting 2 white fans and 4 linear tube lights.
 */
export function buildLibraryPhysicalLayout(
  spec: LibraryProfileSpec = LIBRARY_PROFILE_SPEC,
): LibraryPhysicalLayout {
  const hl = spec.localLengthX / 2; // 4.40
  const hd = spec.localDepthZ / 2; // 3.40
  const wt = spec.wallThickness; // 0.16
  const h = spec.localHeightY; // 3.20

  const floorBoxes: LibraryBoxSegment[] = [
    makeBox("lib-floor", -hl, hl, -0.14, 0, -hd, hd, "floor"),
  ];

  const endWallBoxes: LibraryBoxSegment[] = [
    makeBox("lib-end-wall", -hl, -hl + wt, 0, h, -hd + wt, hd, "end-wall"),
  ];

  const windowWallBoxes: LibraryBoxSegment[] = [
    makeBox(
      "lib-win-lower",
      -hl,
      hl,
      0,
      spec.windowSillY,
      -hd,
      -hd + wt,
      "window-wall",
    ),
    makeBox(
      "lib-win-header",
      -hl,
      hl,
      spec.windowHeadY,
      h,
      -hd,
      -hd + wt,
      "window-wall",
    ),
  ];

  let cursor = -hl;
  LIBRARY_WINDOW_BAYS.forEach((bay, idx) => {
    if (bay.minX > cursor + 1e-4) {
      windowWallBoxes.push(
        makeBox(
          `lib-win-pier-${idx}`,
          cursor,
          bay.minX,
          spec.windowSillY,
          spec.windowHeadY,
          -hd,
          -hd + wt,
          "window-wall",
        ),
      );
    }
    cursor = bay.maxX;
  });
  if (hl > cursor + 1e-4) {
    windowWallBoxes.push(
      makeBox(
        `lib-win-pier-${LIBRARY_WINDOW_BAYS.length}`,
        cursor,
        hl,
        spec.windowSillY,
        spec.windowHeadY,
        -hd,
        -hd + wt,
        "window-wall",
      ),
    );
  }

  // Narrow retained ceiling strip + stub beam supporting fans & tube fittings
  const ceilingBoxes: LibraryBoxSegment[] = [
    makeBox(
      "lib-ceiling-strip",
      -hl + wt,
      hl,
      h - 0.12,
      h,
      -hd + wt,
      -0.95,
      "ceiling-strip",
    ),
    makeBox(
      "lib-ceiling-beam",
      1.4,
      2.05,
      h - 0.18,
      h,
      -0.95,
      -0.18,
      "ceiling-strip",
    ),
  ];

  return Object.freeze({
    spec,
    floorBoxes: Object.freeze(floorBoxes),
    endWallBoxes: Object.freeze(endWallBoxes),
    windowWallBoxes: Object.freeze(windowWallBoxes),
    ceilingBoxes: Object.freeze(ceilingBoxes),
    windowBays: LIBRARY_WINDOW_BAYS,
  });
}

export function findLibraryWallOverlaps(
  boxes: readonly LibraryBoxSegment[],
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

export function isLibraryChapterId(chapterId: string): boolean {
  return chapterId === "library";
}

export function isLibraryRoomId(roomId: string): boolean {
  return roomId === "reading-room";
}
