import type { Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "../room/types";
import type { AssetFacingAxis, AssetMountKind, NormalizedAssetDescriptor } from "./types";

export type BedroomObjectId =
  | "bed"
  | "nightstand"
  | "bedroom-wardrobe"
  | "bedroom-bench"
  | "bedroom-left-storage";

function centeredFloorBounds(w: number, h: number, d: number): BoundingBox3 {
  return Object.freeze({
    min: Object.freeze([-w / 2, 0, -d / 2]) as Vec3,
    max: Object.freeze([w / 2, h, d / 2]) as Vec3,
  });
}

export type BedroomCompositeSpec = Readonly<{
  objectId: BedroomObjectId;
  mount: AssetMountKind;
  facing: AssetFacingAxis;
  dimensions: Vec3;
  normalizedBounds: BoundingBox3;
  description: string;
}>;

/**
 * Single source of truth for Reference Room B01 floor-mounted furniture
 * normalized extents (metres, Y-up, bottom-center pivot at Y = 0).
 *
 * - `bed`: double bed (dark espresso frame/headboard, rose bedding, pillows, bunched throw)
 * - `bedroom-wardrobe`: tall dark wine-espresso wardrobe (twin silver handles/locks, wavy mirror, 3 lower drawers)
 * - `nightstand`: repurposed as W3 low espresso storage chest (front +Z locally, rotated -PI/2 in room to face -X)
 * - `bedroom-bench`: metal-leg bench + supported black nylon backpack (front +Z locally, rotated -PI/2 in room)
 * - `bedroom-left-storage`: W2-side dark storage cabinet + cloth + neutral stack/bag (front +Z locally, rotated +PI/2 in room)
 */
export const BEDROOM_COMPOSITE_SPECS: Readonly<
  Record<BedroomObjectId, BedroomCompositeSpec>
> = Object.freeze({
  bed: Object.freeze({
    objectId: "bed",
    mount: "floor",
    facing: "+z",
    dimensions: Object.freeze([1.6, 1.08, 2.1]) as Vec3,
    normalizedBounds: centeredFloorBounds(1.6, 1.08, 2.1),
    description:
      "Double bed with dark espresso frame/headboard, oversized rose-on-charcoal bedding, matching pillows, and neatly folded burgundy/orange/plum throw blanket laid across the foot half.",
  }),
  "bedroom-wardrobe": Object.freeze({
    objectId: "bedroom-wardrobe",
    mount: "floor",
    facing: "+z",
    dimensions: Object.freeze([1.26, 2.1, 0.58]) as Vec3,
    normalizedBounds: centeredFloorBounds(1.26, 2.1, 0.58),
    description:
      "Tall dark espresso-wine wardrobe with projecting cap, left door geometric outlines, twin vertical silver handles/locks, wavy-edged vertical mirror proxy, and three lower drawers with round silver knobs.",
  }),
  nightstand: Object.freeze({
    objectId: "nightstand",
    mount: "floor",
    facing: "+z",
    dimensions: Object.freeze([0.62, 0.55, 0.44]) as Vec3,
    normalizedBounds: centeredFloorBounds(0.62, 0.55, 0.44),
    description:
      "W3 low dark espresso storage chest with twin round silver knobs, burgundy patterned top cloth, and minimal non-identifying neutral items.",
  }),
  "bedroom-bench": Object.freeze({
    objectId: "bedroom-bench",
    mount: "floor",
    facing: "+z",
    dimensions: Object.freeze([0.58, 0.83, 0.4]) as Vec3,
    normalizedBounds: centeredFloorBounds(0.58, 0.83, 0.4),
    description:
      "Light-tan top bench on four slender silver square metal legs supporting a slouched matte-black nylon backpack.",
  }),
  "bedroom-left-storage": Object.freeze({
    objectId: "bedroom-left-storage",
    mount: "floor",
    facing: "+z",
    dimensions: Object.freeze([0.52, 1.08, 0.42]) as Vec3,
    normalizedBounds: centeredFloorBounds(0.52, 1.08, 0.42),
    description:
      "Partially observed W2-side dark storage cabinet with patterned top cloth, neutral stacked items, and compact dark bag.",
  }),
});

export const BEDROOM_OBJECT_IDS: readonly BedroomObjectId[] = Object.freeze([
  "bed",
  "nightstand",
  "bedroom-wardrobe",
  "bedroom-bench",
  "bedroom-left-storage",
]);

export function getBedroomDescriptor(
  objectId: BedroomObjectId,
): NormalizedAssetDescriptor {
  const spec = BEDROOM_COMPOSITE_SPECS[objectId];
  return Object.freeze({
    objectId: spec.objectId,
    mount: spec.mount,
    facing: spec.facing,
    dimensions: spec.dimensions,
    normalizedBounds: spec.normalizedBounds,
    fallbackKey: objectId as NormalizedAssetDescriptor["fallbackKey"],
  });
}
