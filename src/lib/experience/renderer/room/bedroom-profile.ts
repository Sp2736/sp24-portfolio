import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "./types";

export type BedroomMeasurementStatus = "estimated" | "measured" | "unknown";

export type BedroomWallOpeningSpec = Readonly<{
  id: "w1-rear-window" | "w2-ac-window" | "w3-door-opening";
  wall: "W1" | "W2" | "W3";
  spanMin: number;
  spanMax: number;
  minY: number;
  maxY: number;
  measurementStatus: BedroomMeasurementStatus;
}>;

export type BedroomProfileSpec = Readonly<{
  id: "bedroom-b01";
  measurementStatus: BedroomMeasurementStatus;
  interiorWidth: number;
  interiorDepth: number;
  wallHeight: number;
  wallThickness: number;
  baseThickness: number;
  floorFinishThickness: number;
  skirtingHeight: number;
  skirtingThickness: number;
  tileSize: number;
  stageOffset: Vec3;
  openings: readonly BedroomWallOpeningSpec[];
}>;

/**
 * Single typed source of truth for Reference Room B01 (owner's actual bedroom).
 * All metric values are provisional reconstruction seeds derived from
 * module-work/room-bedroom.md — NOT tape-measured dimensions.
 */
export const BEDROOM_PROFILE_SPEC: BedroomProfileSpec = Object.freeze({
  id: "bedroom-b01",
  measurementStatus: "estimated",
  interiorWidth: 3.45,
  interiorDepth: 3.65,
  wallHeight: 2.7,
  wallThickness: 0.16,
  baseThickness: 0.22,
  floorFinishThickness: 0.04,
  skirtingHeight: 0.075,
  skirtingThickness: 0.018,
  tileSize: 0.6,
  stageOffset: Object.freeze([0, 0, 0]) as Vec3,
  openings: Object.freeze([
    Object.freeze({
      id: "w1-rear-window" as const,
      wall: "W1" as const,
      spanMin: -0.65,
      spanMax: 0.63,
      minY: 0.95,
      maxY: 2.08,
      measurementStatus: "estimated" as const,
    }),
    Object.freeze({
      id: "w2-ac-window" as const,
      wall: "W2" as const,
      spanMin: -1.33,
      spanMax: -0.12,
      minY: 0.87,
      maxY: 2.05,
      measurementStatus: "estimated" as const,
    }),
    Object.freeze({
      id: "w3-door-opening" as const,
      wall: "W3" as const,
      spanMin: 0.88,
      spanMax: 1.77,
      minY: 0,
      maxY: 2.1,
      measurementStatus: "estimated" as const,
    }),
  ]),
});

export const BEDROOM_PALETTE = Object.freeze({
  wallPlaster: "#E4E4DC",
  ceiling: "#E2E0D8",
  pier: "#E2E3DC",
  floorIvory: "#DCD8CA",
  tileGrout: "#C0BDAF",
  skirting: "#B8B7A9",
  bedDarkWalnut: "#513B34",
  bedWoodBevel: "#674B42",
  wardrobeLaminate: "#3E2F3C",
  wardrobeEdge: "#523E4E",
  nightstandEspresso: "#503431",
  silverHardware: "#D0D4D6",
  mirrorProxy: "#D4DCE0",
  curtainGrey: "#9A9B95",
  curtainSeam: "#868781",
  windowFrameWood: "#A87450",
  windowGrille: "#484340",
  windowBehindDark: "#2A3038",
  splitAcShell: "#ECECE4",
  splitAcVent: "#4A4640",
  quiltDarkGround: "#42393E",
  rosePetalCream: "#E8DACA",
  rosePetalBeige: "#CFAEA0",
  rosePetalMauve: "#AA887E",
  rosePetalShadow: "#78574E",
  roseLeafMuted: "#9A9070",
  blanketBurgundy: "#7D2C44",
  blanketOrange: "#E27B36",
  blanketPurple: "#7B627E",
  blanketCream: "#D8C6B8",
  blackNylon: "#383C42",
  nylonTrim: "#282C30",
  clockRim: "#4B352C",
  clockFace: "#CCB296",
  benchTop: "#CAAE88",
  electricalPlate: "#D8D8D0",
  ceilingFan: "#605B5C",
  conduit: "#DCDCD2",
  artFrame: "#423530",
  artNeutralMat: "#DFDBD2",
  artNeutralAccent: "#9C9288",
});

export const BEDROOM_TEXTURES = Object.freeze({
  roseBedding: "/textures/bedroom/rose-bedding.png",
  blanketWeave: "/textures/bedroom/blanket-weave.png",
  ivoryTile: "/textures/bedroom/ivory-tile.png",
  clockFace: "/textures/bedroom/clock-face.png",
  chestCloth: "/textures/bedroom/chest-cloth.png",
});

export const BEDROOM_INTERIOR_ENVELOPE: BoundingBox3 = Object.freeze({
  min: Object.freeze([
    -BEDROOM_PROFILE_SPEC.interiorWidth / 2,
    0,
    -BEDROOM_PROFILE_SPEC.interiorDepth / 2,
  ]) as Vec3,
  max: Object.freeze([
    BEDROOM_PROFILE_SPEC.interiorWidth / 2,
    BEDROOM_PROFILE_SPEC.wallHeight,
    BEDROOM_PROFILE_SPEC.interiorDepth / 2,
  ]) as Vec3,
});

export function isBedroomRoomId(roomId: string): boolean {
  return (
    roomId === "bedroom" ||
    roomId === "bedroom-night" ||
    roomId === "creative-studio"
  );
}

export function isBedroomChapterId(chapterId: string): boolean {
  return (
    chapterId === "morning" ||
    chapterId === "creative" ||
    chapterId === "closing"
  );
}

export function bedroomLocalToStage(localPos: Vec3): Vec3 {
  const [ox, oy, oz] = BEDROOM_PROFILE_SPEC.stageOffset;
  return Object.freeze([
    localPos[0] + ox,
    localPos[1] + oy,
    localPos[2] + oz,
  ]) as Vec3;
}

