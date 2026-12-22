export { createAssetCacheController } from "./cache-policy";
export type { AssetCacheController } from "./cache-policy";
export {
  PILOT_OBJECT_DESCRIPTORS,
  PILOT_OBJECT_IDS,
  RENDERER_MODEL_CATALOG,
} from "./manifest";
export {
  computeFloorNormalization,
  rotatePointEulerXYZ,
  transformAabbBounds,
} from "./normalize";
export { computePlacedWorldBounds, validatePlacementInRoom } from "./placement";
export { resolveObjectAsset } from "./resolve-asset";
export type {
  AssetCacheSnapshot,
  AssetCacheStatus,
  AssetFacingAxis,
  AssetMountKind,
  AssetNormalizationSpec,
  AssetTransformInput,
  LocalModelCatalogEntry,
  NormalizedAssetDescriptor,
  PilotFallbackKey,
  PlacementValidationIssue,
  PlacementValidationResult,
  ResolvedObjectAsset,
} from "./types";
