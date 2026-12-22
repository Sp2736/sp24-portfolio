import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "./types";

export type WorkspaceBoxSegment = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  group: "floor" | "desk-wall" | "window-wall" | "ceiling-strip";
}>;

export type WorkspaceProfileSpec = Readonly<{
  id: "workspace-c04";
  localLengthX: number;
  localDepthZ: number;
  localHeightY: number;
  wallThickness: number;
  /** Single uniform isotropic scale fitting local room cleanly inside shared 5.20 x 4.00 x 2.75 m plinth */
  uniformScale: number;
  windowCenterX: number;
  windowWidthX: number;
  windowSillY: number;
  windowHeadY: number;
}>;

/**
 * Single typed source of truth for Reference Environment C04 (owner's actual
 * personal home workspace & landing nook, post-cleanup, dual active displays).
 * Local units: metres, Y-up, floor top Y = 0.
 * Normalized external hull at scale 0.97: 4.753 x 3.686 x 2.6675 m.
 */
export const WORKSPACE_PROFILE_SPEC: WorkspaceProfileSpec = Object.freeze({
  id: "workspace-c04",
  localLengthX: 4.9,
  localDepthZ: 3.8,
  localHeightY: 2.75,
  wallThickness: 0.14,
  uniformScale: 0.97,
  windowCenterX: 0.25,
  windowWidthX: 1.35,
  windowSillY: 0.94,
  windowHeadY: 2.28,
});

export const WORKSPACE_NORMALIZED_HULL: Readonly<{
  widthX: number;
  depthZ: number;
  heightY: number;
}> = Object.freeze({
  widthX:
    WORKSPACE_PROFILE_SPEC.localLengthX * WORKSPACE_PROFILE_SPEC.uniformScale,
  depthZ:
    WORKSPACE_PROFILE_SPEC.localDepthZ * WORKSPACE_PROFILE_SPEC.uniformScale,
  heightY:
    WORKSPACE_PROFILE_SPEC.localHeightY * WORKSPACE_PROFILE_SPEC.uniformScale,
});

export const WORKSPACE_INTERIOR_ENVELOPE: BoundingBox3 = Object.freeze({
  min: Object.freeze([
    -WORKSPACE_PROFILE_SPEC.localLengthX / 2 +
      WORKSPACE_PROFILE_SPEC.wallThickness,
    0,
    -WORKSPACE_PROFILE_SPEC.localDepthZ / 2 +
      WORKSPACE_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
  max: Object.freeze([
    WORKSPACE_PROFILE_SPEC.localLengthX / 2 -
      WORKSPACE_PROFILE_SPEC.wallThickness,
    WORKSPACE_PROFILE_SPEC.localHeightY,
    WORKSPACE_PROFILE_SPEC.localDepthZ / 2 -
      WORKSPACE_PROFILE_SPEC.wallThickness,
  ]) as Vec3,
});

/**
 * Authored sRGB palette from room-workspace.md Section 4.2 (warm domestic night).
 */
export const WORKSPACE_PALETTE = Object.freeze({
  wall: "#D8D4CC",
  ceiling: "#E2DED6",
  floorTile: "#BFB6A5",
  floorJoint: "#9E9688",
  stairTread: "#C6BDB0",
  stairRiser: "#B9B1A4",
  stairInfill: "#62422D",
  doorDark: "#49332A",
  doorLight: "#DBD6CA",
  railingIron: "#252321",
  railingGold: "#B59A56",
  deskLaminate: "#E5E3DF",
  deskEdge: "#D0CDC5",
  deskHandle: "#ADA9A2",
  underdeskInterior: "#B9B7B1",
  chairFrame: "#27292A",
  chairSeat: "#222323",
  chairMesh: "#353738",
  chairArm: "#2C2C2C",
  chairCaster: "#212222",
  laptopCase: "#B8B8B5",
  laptopDark: "#26292C",
  pcMonitorFrame: "#202223",
  pcTower: "#232529",
  keyboardMouse: "#252729",
  mouseMat: "#232527",
  foldingStand: "#B7B7B1",
  clockWood: "#C9AA81",
  penHolder: "#6B4637",
  speakerRed: "#AF403B",
  speakerGrille: "#303235",
  wallDevice: "#242730",
  led: "#B4E2C9",
  cable: "#303236",
  extensionStrip: "#E1DFDA",
  swingWood: "#8F7458",
  swingRope: "#C6BFB1",
  swingCushion: "#C8AA27",
  swingCushionFold: "#A68C24",
  curtainBase: "#273842",
  curtainBand: "#9B9981",
  windowFrame: "#2A2B2B",
  nightOutside: "#182230",
  basketRed: "#8F3C35",
  frameWood: "#846747",
  fanBrown: "#4F3B30",
  screenCodeBg: "#1A232F",
  screenAnalyticsBg: "#1D2B36",
  screenMusicBg: "#262A36",
  lightEmissive: "#F4EFE2",
});

export type WorkspacePhysicalLayout = Readonly<{
  spec: WorkspaceProfileSpec;
  floorBoxes: readonly WorkspaceBoxSegment[];
  deskWallBoxes: readonly WorkspaceBoxSegment[];
  windowWallBoxes: readonly WorkspaceBoxSegment[];
  ceilingBoxes: readonly WorkspaceBoxSegment[];
}>;

function makeBox(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  group: WorkspaceBoxSegment["group"],
): WorkspaceBoxSegment {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Workspace box "${id}" has non-positive dimensions.`);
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

function boxesOverlap(a: WorkspaceBoxSegment, b: WorkspaceBoxSegment): boolean {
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
 * Builds non-overlapping desk wall (-X), far window wall (-Z with real window
 * opening), cream tiled floor (Y=0 top), and retained structural ceiling beams
 * physically supporting both the brown ceiling fan AND the yellow swing chains.
 */
export function buildWorkspacePhysicalLayout(
  spec: WorkspaceProfileSpec = WORKSPACE_PROFILE_SPEC,
): WorkspacePhysicalLayout {
  const hl = spec.localLengthX / 2; // 2.45
  const hd = spec.localDepthZ / 2; // 1.90
  const wt = spec.wallThickness; // 0.14
  const h = spec.localHeightY; // 2.75
  const winMinX = spec.windowCenterX - spec.windowWidthX / 2; // -0.425
  const winMaxX = spec.windowCenterX + spec.windowWidthX / 2; // +0.925

  const floorBoxes: WorkspaceBoxSegment[] = [
    makeBox("ws-floor", -hl, hl, -0.14, 0, -hd, hd, "floor"),
  ];

  // Desk wall (X: -hl -> -hl+wt, Z: -hd+wt -> hd)
  const deskWallBoxes: WorkspaceBoxSegment[] = [
    makeBox("ws-desk-wall", -hl, -hl + wt, 0, h, -hd + wt, hd, "desk-wall"),
  ];

  // Far window wall (Z: -hd -> -hd+wt, X: -hl -> hl) around window opening
  const windowWallBoxes: WorkspaceBoxSegment[] = [
    makeBox("ws-win-lower", -hl, hl, 0, spec.windowSillY, -hd, -hd + wt, "window-wall"),
    makeBox("ws-win-header", -hl, hl, spec.windowHeadY, h, -hd, -hd + wt, "window-wall"),
    makeBox("ws-win-left-pier", -hl, winMinX, spec.windowSillY, spec.windowHeadY, -hd, -hd + wt, "window-wall"),
    makeBox("ws-win-right-pier", winMaxX, hl, spec.windowSillY, spec.windowHeadY, -hd, -hd + wt, "window-wall"),
  ];

  // Narrow retained structural beams (zero roof blocking view!)
  // - Swing support beam at Z: [-0.72, -0.38] anchored to desk wall (-hl+wt) extending over swing X=+0.98
  // - Far wall cornice beam over window wall
  const ceilingBoxes: WorkspaceBoxSegment[] = [
    makeBox("ws-ceiling-cornice", -hl + wt, hl, h - 0.12, h, -hd + wt, -1.42, "ceiling-strip"),
    makeBox("ws-swing-beam", -hl + wt, 1.38, h - 0.14, h, -0.72, -0.38, "ceiling-strip"),
  ];

  return Object.freeze({
    spec,
    floorBoxes: Object.freeze(floorBoxes),
    deskWallBoxes: Object.freeze(deskWallBoxes),
    windowWallBoxes: Object.freeze(windowWallBoxes),
    ceilingBoxes: Object.freeze(ceilingBoxes),
  });
}

export function findWorkspaceWallOverlaps(
  boxes: readonly WorkspaceBoxSegment[],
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

export function isWorkspaceChapterId(chapterId: string): boolean {
  return chapterId === "engineering" || chapterId === "professional";
}

export function isWorkspaceRoomId(roomId: string): boolean {
  return roomId === "developer-studio" || roomId === "office";
}
