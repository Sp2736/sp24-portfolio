import type { ObjectPlacement } from "../../../../domain";
import type { ObjectKey, SceneObjectTarget } from "./types";

/**
 * Logical object identity is derived from canonical ObjectId so shared
 * objects (e.g. whiteboard across classroom & laboratory) retain the same
 * wrapper identity and scene hierarchy during room transitions.
 */
export function getObjectKey(placement: ObjectPlacement): ObjectKey {
  return placement.objectId;
}

function sameVec3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): boolean {
  return (
    Math.abs(a[0] - b[0]) <= 1e-6 &&
    Math.abs(a[1] - b[1]) <= 1e-6 &&
    Math.abs(a[2] - b[2]) <= 1e-6
  );
}

/**
 * Checks whether two targets for the same ObjectKey share compatible visual
 * descriptor identity (allowing pose reuse without replacing geometry).
 */
export function isDescriptorCompatible(
  a: SceneObjectTarget,
  b: SceneObjectTarget,
): boolean {
  if (a.asset.kind !== b.asset.kind) return false;
  if (a.mount !== b.mount) return false;
  if (a.asset.descriptor.fallbackKey !== b.asset.descriptor.fallbackKey) {
    return false;
  }
  if (a.asset.kind === "local-model" && b.asset.kind === "local-model") {
    if (a.asset.localPath !== b.asset.localPath) return false;
    if (a.asset.assetId !== b.asset.assetId) return false;
  }
  return (
    sameVec3(a.asset.descriptor.dimensions, b.asset.descriptor.dimensions) &&
    sameVec3(
      a.asset.descriptor.normalizedBounds.min,
      b.asset.descriptor.normalizedBounds.min,
    ) &&
    sameVec3(
      a.asset.descriptor.normalizedBounds.max,
      b.asset.descriptor.normalizedBounds.max,
    )
  );
}
