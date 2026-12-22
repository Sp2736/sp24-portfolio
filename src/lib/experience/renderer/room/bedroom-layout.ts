import type { Vec3 } from "../../../../domain";
import {
  BEDROOM_INTERIOR_ENVELOPE,
  BEDROOM_PROFILE_SPEC,
  type BedroomProfileSpec,
} from "./bedroom-profile";
import type { BoundingBox3 } from "./types";

export type BedroomBoxSegment = Readonly<{
  id: string;
  center: Vec3;
  size: Vec3;
  group: "floor" | "W1" | "W2" | "W3" | "ceiling" | "trim";
}>;

export type BedroomMountAnchor = Readonly<{
  id: string;
  wall: "W1" | "W2" | "W3" | "ceiling";
  position: Vec3;
  size: Vec3;
  normal: Vec3;
  cutawayGroup: "primary" | "W3" | "ceiling";
}>;

export type BedroomPhysicalLayout = Readonly<{
  spec: BedroomProfileSpec;
  interiorEnvelope: BoundingBox3;
  outerBounds: BoundingBox3;
  floorBoxes: readonly BedroomBoxSegment[];
  w1WallBoxes: readonly BedroomBoxSegment[];
  w2WallBoxes: readonly BedroomBoxSegment[];
  w3WallBoxes: readonly BedroomBoxSegment[];
  skirtingBoxes: readonly BedroomBoxSegment[];
  pierBoxes: readonly BedroomBoxSegment[];
  ceilingBoxes: readonly BedroomBoxSegment[];
  mounts: readonly BedroomMountAnchor[];
}>;

function makeBox(
  id: string,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  minZ: number,
  maxZ: number,
  group: BedroomBoxSegment["group"],
): BedroomBoxSegment {
  if (maxX <= minX || maxY <= minY || maxZ <= minZ) {
    throw new RangeError(`Bedroom box "${id}" has non-positive extent.`);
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

function boxesOverlapVolume(a: BedroomBoxSegment, b: BedroomBoxSegment): boolean {
  const tol = 1e-4;
  const ax0 = a.center[0] - a.size[0] / 2;
  const ax1 = a.center[0] + a.size[0] / 2;
  const ay0 = a.center[1] - a.size[1] / 2;
  const ay1 = a.center[1] + a.size[1] / 2;
  const az0 = a.center[2] - a.size[2] / 2;
  const az1 = a.center[2] + a.size[2] / 2;

  const bx0 = b.center[0] - b.size[0] / 2;
  const bx1 = b.center[0] + b.size[0] / 2;
  const by0 = b.center[1] - b.size[1] / 2;
  const by1 = b.center[1] + b.size[1] / 2;
  const bz0 = b.center[2] - b.size[2] / 2;
  const bz1 = b.center[2] + b.size[2] / 2;

  return (
    Math.min(ax1, bx1) - Math.max(ax0, bx0) > tol &&
    Math.min(ay1, by1) - Math.max(ay0, by0) > tol &&
    Math.min(az1, bz1) - Math.max(az0, bz0) > tol
  );
}

export function buildBedroomPhysicalLayout(
  spec: BedroomProfileSpec = BEDROOM_PROFILE_SPEC,
): BedroomPhysicalLayout {
  const hw = spec.interiorWidth / 2;
  const hd = spec.interiorDepth / 2;
  const h = spec.wallHeight;
  const wt = spec.wallThickness;
  const skH = spec.skirtingHeight;
  const skT = spec.skirtingThickness;

  const w1Win = spec.openings.find((o) => o.id === "w1-rear-window")!;
  const w2Win = spec.openings.find((o) => o.id === "w2-ac-window")!;
  const w3Open = spec.openings.find((o) => o.id === "w3-door-opening")!;

  const floorBoxes: BedroomBoxSegment[] = [
    makeBox("bedroom-floor-tile", -hw, hw, -spec.floorFinishThickness, 0, -hd, hd, "floor"),
  ];

  const w1WallBoxes: BedroomBoxSegment[] = [
    makeBox("w1-left", -hw - wt, w1Win.spanMin, 0, h, -hd - wt, -hd, "W1"),
    makeBox("w1-right", w1Win.spanMax, hw + wt, 0, h, -hd - wt, -hd, "W1"),
    makeBox("w1-below-win", w1Win.spanMin, w1Win.spanMax, 0, w1Win.minY, -hd - wt, -hd, "W1"),
    makeBox("w1-above-win", w1Win.spanMin, w1Win.spanMax, w1Win.maxY, h, -hd - wt, -hd, "W1"),
  ];

  const w2WallBoxes: BedroomBoxSegment[] = [
    makeBox("w2-rear", -hw - wt, -hw, 0, h, -hd, w2Win.spanMin, "W2"),
    makeBox("w2-front", -hw - wt, -hw, 0, h, w2Win.spanMax, hd, "W2"),
    makeBox("w2-below-win", -hw - wt, -hw, 0, w2Win.minY, w2Win.spanMin, w2Win.spanMax, "W2"),
    makeBox("w2-above-win", -hw - wt, -hw, w2Win.maxY, h, w2Win.spanMin, w2Win.spanMax, "W2"),
  ];

  const w3WallBoxes: BedroomBoxSegment[] = [
    makeBox("w3-rear", hw, hw + wt, 0, h, -hd, w3Open.spanMin, "W3"),
    makeBox("w3-above-open", hw, hw + wt, w3Open.maxY, h, w3Open.spanMin, w3Open.spanMax, "W3"),
  ];
  if (w3Open.spanMax < hd - 1e-4) {
    w3WallBoxes.push(
      makeBox("w3-front-jamb", hw, hw + wt, 0, h, w3Open.spanMax, hd, "W3"),
    );
  }

  const skirtingBoxes: BedroomBoxSegment[] = [
    makeBox("skirt-w1", -hw + skT, hw, 0, skH, -hd, -hd + skT, "trim"),
    makeBox("skirt-w2", -hw, -hw + skT, 0, skH, -hd, hd, "trim"),
    makeBox("skirt-w3", hw - skT, hw, 0, skH, -hd, w3Open.spanMin, "W3"),
  ];

  const pierBoxes: BedroomBoxSegment[] = [
    makeBox("pier-w1-w2", -hw, -hw + 0.14, 0, h, -hd, -hd + 0.22, "W2"),
    makeBox("pier-w1-w3", hw - 0.14, hw, 0, h, -hd, -hd + 0.22, "W1"),
  ];

  const ceilingBoxes: BedroomBoxSegment[] = [
    makeBox("ceiling-slab", -hw - wt, hw + wt, h, h + 0.12, -hd - wt, hd, "ceiling"),
    makeBox("ceiling-beam-w1", -hw, hw, h - 0.18, h, -hd, -hd + 0.2, "ceiling"),
    makeBox("ceiling-beam-w3", hw - 0.18, hw, h - 0.18, h, -hd + 0.2, hd, "ceiling"),
  ];

  const mounts: BedroomMountAnchor[] = [
    Object.freeze({
      id: "w1-curtain-rail",
      wall: "W1" as const,
      position: Object.freeze([-0.01, 2.2, -hd + 0.105]) as Vec3,
      size: Object.freeze([1.64, 0.03, 0.04]) as Vec3,
      normal: Object.freeze([0, 0, 1]) as Vec3,
      cutawayGroup: "primary" as const,
    }),
    Object.freeze({
      id: "w2-split-ac",
      wall: "W2" as const,
      position: Object.freeze([-hw + 0.105, 2.41, -0.72]) as Vec3,
      size: Object.freeze([0.21, 0.29, 1.02]) as Vec3,
      normal: Object.freeze([1, 0, 0]) as Vec3,
      cutawayGroup: "primary" as const,
    }),
    Object.freeze({
      id: "w2-curtain-rail",
      wall: "W2" as const,
      position: Object.freeze([-hw + 0.105, 2.18, -0.725]) as Vec3,
      size: Object.freeze([0.04, 0.03, 1.59]) as Vec3,
      normal: Object.freeze([1, 0, 0]) as Vec3,
      cutawayGroup: "primary" as const,
    }),
    Object.freeze({
      id: "w3-clock",
      wall: "W3" as const,
      position: Object.freeze([hw - 0.025, 2.36, -0.43]) as Vec3,
      size: Object.freeze([0.05, 0.34, 0.34]) as Vec3,
      normal: Object.freeze([-1, 0, 0]) as Vec3,
      cutawayGroup: "W3" as const,
    }),
    Object.freeze({
      id: "w3-framed-art",
      wall: "W3" as const,
      position: Object.freeze([hw - 0.012, 1.85, -0.4]) as Vec3,
      size: Object.freeze([0.024, 0.33, 0.42]) as Vec3,
      normal: Object.freeze([-1, 0, 0]) as Vec3,
      cutawayGroup: "W3" as const,
    }),
    Object.freeze({
      id: "w3-guitar-case",
      wall: "W3" as const,
      position: Object.freeze([hw - 0.045, 1.38, -0.02]) as Vec3,
      size: Object.freeze([0.09, 0.56, 1.04]) as Vec3,
      normal: Object.freeze([-1, 0, 0]) as Vec3,
      cutawayGroup: "W3" as const,
    }),
    Object.freeze({
      id: "w3-switchboard",
      wall: "W3" as const,
      position: Object.freeze([hw - 0.01, 1.24, 0.61]) as Vec3,
      size: Object.freeze([0.02, 0.19, 0.25]) as Vec3,
      normal: Object.freeze([-1, 0, 0]) as Vec3,
      cutawayGroup: "W3" as const,
    }),
    Object.freeze({
      id: "w3-opening-rail",
      wall: "W3" as const,
      position: Object.freeze([hw - 0.075, 2.25, 1.28]) as Vec3,
      size: Object.freeze([0.04, 0.03, 1.1]) as Vec3,
      normal: Object.freeze([-1, 0, 0]) as Vec3,
      cutawayGroup: "W3" as const,
    }),
    Object.freeze({
      id: "ceiling-fan",
      wall: "ceiling" as const,
      position: Object.freeze([-0.1, 2.5, -0.25]) as Vec3,
      size: Object.freeze([1.16, 0.2, 1.16]) as Vec3,
      normal: Object.freeze([0, -1, 0]) as Vec3,
      cutawayGroup: "ceiling" as const,
    }),
  ];

  const outerBounds: BoundingBox3 = Object.freeze({
    min: Object.freeze([-hw - wt, -spec.floorFinishThickness, -hd - wt]) as Vec3,
    max: Object.freeze([hw + wt, h, hd]) as Vec3,
  });

  return Object.freeze({
    spec,
    interiorEnvelope: BEDROOM_INTERIOR_ENVELOPE,
    outerBounds,
    floorBoxes: Object.freeze(floorBoxes),
    w1WallBoxes: Object.freeze(w1WallBoxes),
    w2WallBoxes: Object.freeze(w2WallBoxes),
    w3WallBoxes: Object.freeze(w3WallBoxes),
    skirtingBoxes: Object.freeze(skirtingBoxes),
    pierBoxes: Object.freeze(pierBoxes),
    ceilingBoxes: Object.freeze(ceilingBoxes),
    mounts: Object.freeze(mounts),
  });
}

export function findWallSegmentOverlaps(
  boxes: readonly BedroomBoxSegment[],
): readonly (readonly [string, string])[] {
  const pairs: (readonly [string, string])[] = [];
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      if (boxesOverlapVolume(boxes[i], boxes[j])) {
        pairs.push([boxes[i].id, boxes[j].id] as const);
      }
    }
  }
  return Object.freeze(pairs);
}

