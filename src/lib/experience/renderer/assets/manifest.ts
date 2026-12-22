import { getBedroomDescriptor } from "./bedroom-model-specs";
import {
  getProceduralModelMetrics,
  PILOT_PROCEDURAL_SPECS,
} from "./procedural-layout";
import type {
  LocalModelCatalogEntry,
  NormalizedAssetDescriptor,
  PilotFallbackKey,
} from "./types";

function descriptorFromProceduralSpec(
  objectId: Exclude<
    PilotFallbackKey,
    "bed" | "nightstand" | "bedroom-wardrobe" | "bedroom-bench" | "bedroom-left-storage"
  >,
): NormalizedAssetDescriptor {
  const spec = PILOT_PROCEDURAL_SPECS[objectId];
  const metrics = getProceduralModelMetrics(objectId);
  return Object.freeze({
    objectId,
    mount: spec.mount,
    facing: spec.facing,
    dimensions: metrics.dimensions,
    normalizedBounds: metrics.bounds,
    fallbackKey: objectId,
  });
}

export const PILOT_OBJECT_IDS: readonly PilotFallbackKey[] = Object.freeze([
  "bed",
  "nightstand",
  "bedroom-wardrobe",
  "bedroom-bench",
  "bedroom-left-storage",
  "classroom-desk",
  "whiteboard",
  "lab-workstation",
  "training-bench",
  "weights",
]);

export const PILOT_OBJECT_DESCRIPTORS: Readonly<
  Record<PilotFallbackKey, NormalizedAssetDescriptor>
> = Object.freeze({
  bed: getBedroomDescriptor("bed"),
  nightstand: getBedroomDescriptor("nightstand"),
  "bedroom-wardrobe": getBedroomDescriptor("bedroom-wardrobe"),
  "bedroom-bench": getBedroomDescriptor("bedroom-bench"),
  "bedroom-left-storage": getBedroomDescriptor("bedroom-left-storage"),
  "classroom-desk": descriptorFromProceduralSpec("classroom-desk"),
  whiteboard: descriptorFromProceduralSpec("whiteboard"),
  "lab-workstation": descriptorFromProceduralSpec("lab-workstation"),
  "training-bench": descriptorFromProceduralSpec("training-bench"),
  weights: descriptorFromProceduralSpec("weights"),
});

/**
 * Verified local GLB model catalog keyed by canonical AssetId.
 * Empty until legally redistributed, normalized single-file GLB binaries
 * are placed in public/models/ and pass scripts/inspect-models.mjs.
 */
export const RENDERER_MODEL_CATALOG: Readonly<
  Record<string, LocalModelCatalogEntry>
> = Object.freeze({});
