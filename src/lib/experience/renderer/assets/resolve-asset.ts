import type { ExperienceRegistry } from "../../../../domain";
import { getAssetById, getObjectById } from "../../selectors";
import { PILOT_OBJECT_DESCRIPTORS, RENDERER_MODEL_CATALOG } from "./manifest";
import type {
  LocalModelCatalogEntry,
  PilotFallbackKey,
  ResolvedObjectAsset,
} from "./types";

function isSafeLocalModelPath(path: string | undefined): path is string {
  if (!path) return false;
  if (!path.startsWith("/models/")) return false;
  if (!path.endsWith(".glb")) return false;
  if (path.includes("..") || path.includes("\\") || path.includes("?")) {
    return false;
  }
  return true;
}

export function resolveObjectAsset(
  objectId: string,
  registry: ExperienceRegistry,
  catalog: Readonly<Record<string, LocalModelCatalogEntry>> = RENDERER_MODEL_CATALOG,
): ResolvedObjectAsset {
  const sceneObj = getObjectById(registry, objectId);
  if (!sceneObj) {
    return Object.freeze({
      kind: "unavailable",
      objectId,
      reason: "Unknown SceneObject ID",
    });
  }

  const descriptor =
    PILOT_OBJECT_DESCRIPTORS[objectId as PilotFallbackKey] ?? undefined;

  if (sceneObj.assetId) {
    const asset = getAssetById(registry, sceneObj.assetId);
    const catalogEntry = catalog[sceneObj.assetId];

    if (
      asset &&
      asset.kind === "model" &&
      asset.availability === "available" &&
      isSafeLocalModelPath(asset.localPath) &&
      catalogEntry &&
      catalogEntry.localPath === asset.localPath &&
      descriptor
    ) {
      return Object.freeze({
        kind: "local-model",
        objectId: sceneObj.id,
        assetId: asset.id,
        localPath: asset.localPath,
        descriptor: Object.freeze({
          ...descriptor,
          assetId: asset.id,
          normalizedBounds: catalogEntry.normalizedBounds,
          mount: catalogEntry.mount,
          facing: catalogEntry.facing,
          normalization: catalogEntry.normalization,
        }),
        model: catalogEntry,
      });
    }
  }

  if (descriptor) {
    return Object.freeze({
      kind: "procedural",
      objectId: sceneObj.id,
      assetId: sceneObj.assetId,
      descriptor,
      reason: sceneObj.assetId
        ? "External model unavailable or pending; using aligned procedural substitute"
        : "Original procedural architectural model",
    });
  }

  return Object.freeze({
    kind: "unavailable",
    objectId: sceneObj.id,
    assetId: sceneObj.assetId,
    reason: "Object outside Module 08 pilot scope",
  });
}
