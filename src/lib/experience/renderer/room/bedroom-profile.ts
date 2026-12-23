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
  wallPlaster: "#DADBD4",
  ceiling: "#D7D5CC",
  pier: "#DADCD5",
  floorIvory: "#C9C5B5",
  tileGrout: "#B3B0A3",
  skirting: "#A9A99A",
  bedDarkWalnut: "#342420",
  bedWoodBevel: "#47332D",
  wardrobeLaminate: "#241B23",
  wardrobeEdge: "#32262E",
  nightstandEspresso: "#34201F",
  silverHardware: "#B9BCBC",
  mirrorProxy: "#C7CDD0",
  curtainGrey: "#858681",
  curtainSeam: "#777872",
  windowFrameWood: "#916343",
  windowGrille: "#302C29",
  windowBehindDark: "#17191A",
  splitAcShell: "#DFDFD5",
  splitAcVent: "#302D28",
  quiltDarkGround: "#2D2629",
  rosePetalCream: "#E1D2C0",
  rosePetalBeige: "#C5A99A",
  rosePetalMauve: "#9C7C72",
  rosePetalShadow: "#694A43",
  roseLeafMuted: "#8F8465",
  blanketBurgundy: "#662035",
  blanketOrange: "#D66B28",
  blanketPurple: "#67516A",
  blanketCream: "#CDB9AC",
  blackNylon: "#242629",
  nylonTrim: "#161719",
  clockRim: "#30211B",
  clockFace: "#BFA285",
  benchTop: "#B99B76",
  electricalPlate: "#C7C7BE",
  ceilingFan: "#494546",
  conduit: "#CFCFC4",
  artFrame: "#2B221F",
  artNeutralMat: "#D6D1C7",
  artNeutralAccent: "#8B8178",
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

