import type { Transform, Vec3 } from "../../../../domain";
import type { BoundingBox3 } from "../room/types";

export type AssetMountKind = "floor" | "wall" | "surface";
export type AssetFacingAxis = "+z" | "-z" | "+x" | "-x";

export type AssetNormalizationSpec = Readonly<{
  preRotation: Vec3;
  uniformScale: number;
  translation: Vec3;
}>;

export type NormalizedAssetDescriptor = Readonly<{
  objectId: string;
  assetId?: string;
  mount: AssetMountKind;
  facing: AssetFacingAxis;
  dimensions: Vec3;
  normalizedBounds: BoundingBox3;
  fallbackKey: PilotFallbackKey;
  normalization?: AssetNormalizationSpec;
}>;

export type PilotFallbackKey =
  | "bed"
  | "nightstand"
  | "bedroom-wardrobe"
  | "bedroom-bench"
  | "bedroom-left-storage"
  | "classroom-desk"
  | "whiteboard"
  | "lab-workstation"
  | "training-bench"
  | "weights";

export type LocalModelCatalogEntry = Readonly<{
  assetId: string;
  localPath: string;
  sha256: string;
  bytes: number;
  triangles: number;
  rawBounds: BoundingBox3;
  normalization: AssetNormalizationSpec;
  normalizedBounds: BoundingBox3;
  mount: AssetMountKind;
  facing: AssetFacingAxis;
}>;

export type ResolvedObjectAsset =
  | Readonly<{
      kind: "local-model";
      objectId: string;
      assetId: string;
      localPath: string;
      descriptor: NormalizedAssetDescriptor;
      model: LocalModelCatalogEntry;
    }>
  | Readonly<{
      kind: "procedural";
      objectId: string;
      assetId?: string;
      descriptor: NormalizedAssetDescriptor;
      reason: string;
    }>
  | Readonly<{
      kind: "unavailable";
      objectId: string;
      assetId?: string;
      reason: string;
    }>;

export type PlacementValidationIssue = Readonly<{
  code:
    | "OUT_OF_BOUNDS_X"
    | "OUT_OF_BOUNDS_Z"
    | "FLOOR_PENETRATION"
    | "FLOOR_FLOATING"
    | "CEILING_EXCEEDED"
    | "WINDOW_INTRUSION";
  message: string;
}>;

export type PlacementValidationResult = Readonly<{
  valid: boolean;
  worldBounds: BoundingBox3;
  issues: readonly PlacementValidationIssue[];
}>;

export type AssetCacheStatus = "loading" | "ready" | "failed";

export type AssetCacheSnapshot<T> = Readonly<{
  key: string;
  status: AssetCacheStatus;
  value?: T;
  error?: string;
  activeInstances: number;
}>;

export type AssetTransformInput = Transform;
