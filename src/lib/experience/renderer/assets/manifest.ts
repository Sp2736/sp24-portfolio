import type {
  LocalModelCatalogEntry,
  NormalizedAssetDescriptor,
  PilotFallbackKey,
} from "./types";
import type { BoundingBox3 } from "../room/types";

function centeredFloorBounds(w: number, h: number, d: number): BoundingBox3 {
  return Object.freeze({
    min: Object.freeze([-w / 2, 0, -d / 2]) as readonly [number, number, number],
    max: Object.freeze([w / 2, h, d / 2]) as readonly [number, number, number],
  });
}

function centeredWallBounds(w: number, h: number, d: number): BoundingBox3 {
  return Object.freeze({
    min: Object.freeze([-w / 2, -h / 2, 0]) as readonly [number, number, number],
    max: Object.freeze([w / 2, h / 2, d]) as readonly [number, number, number],
  });
}

export const PILOT_OBJECT_IDS: readonly PilotFallbackKey[] = Object.freeze([
  "bed",
  "nightstand",
  "classroom-desk",
  "whiteboard",
  "lab-workstation",
  "training-bench",
  "weights",
]);

export const PILOT_OBJECT_DESCRIPTORS: Readonly<
  Record<PilotFallbackKey, NormalizedAssetDescriptor>
> = Object.freeze({
  bed: Object.freeze({
    objectId: "bed",
    mount: "floor",
    facing: "+z",
    dimensions: [0.95, 0.65, 2.0] as const,
    normalizedBounds: centeredFloorBounds(0.95, 0.65, 2.0),
    fallbackKey: "bed",
  }),
  nightstand: Object.freeze({
    objectId: "nightstand",
    mount: "floor",
    facing: "+z",
    dimensions: [0.46, 0.52, 0.42] as const,
    normalizedBounds: centeredFloorBounds(0.46, 0.52, 0.42),
    fallbackKey: "nightstand",
  }),
  "classroom-desk": Object.freeze({
    objectId: "classroom-desk",
    mount: "floor",
    facing: "+z",
    dimensions: [1.15, 0.75, 0.6] as const,
    normalizedBounds: centeredFloorBounds(1.15, 0.75, 0.6),
    fallbackKey: "classroom-desk",
  }),
  whiteboard: Object.freeze({
    objectId: "whiteboard",
    mount: "wall",
    facing: "+z",
    dimensions: [1.5, 0.95, 0.05] as const,
    normalizedBounds: centeredWallBounds(1.5, 0.95, 0.05),
    fallbackKey: "whiteboard",
  }),
  "lab-workstation": Object.freeze({
    objectId: "lab-workstation",
    mount: "floor",
    facing: "+z",
    dimensions: [1.3, 1.18, 0.68] as const,
    normalizedBounds: centeredFloorBounds(1.3, 1.18, 0.68),
    fallbackKey: "lab-workstation",
  }),
  "training-bench": Object.freeze({
    objectId: "training-bench",
    mount: "floor",
    facing: "+z",
    dimensions: [1.15, 0.46, 0.38] as const,
    normalizedBounds: centeredFloorBounds(1.15, 0.46, 0.38),
    fallbackKey: "training-bench",
  }),
  weights: Object.freeze({
    objectId: "weights",
    mount: "floor",
    facing: "+z",
    dimensions: [0.76, 0.16, 0.36] as const,
    normalizedBounds: centeredFloorBounds(0.76, 0.16, 0.36),
    fallbackKey: "weights",
  }),
});

/**
 * Verified local GLB model catalog keyed by canonical AssetId.
 * Empty until legally redistributed, normalized single-file GLB binaries
 * are placed in public/models/ and pass scripts/inspect-models.mjs.
 */
export const RENDERER_MODEL_CATALOG: Readonly<
  Record<string, LocalModelCatalogEntry>
> = Object.freeze({});
