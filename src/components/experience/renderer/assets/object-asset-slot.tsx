"use client";

import { experienceRegistry } from "@/data";
import type { ObjectPlacement } from "@/domain";
import {
  PERMANENT_ROOM_SPEC,
  type BoundingBox3,
} from "@/lib/experience/renderer";
import {
  computePlacedWorldBounds,
  resolveObjectAsset,
  validatePlacementInRoom,
  type ResolvedObjectAsset,
} from "@/lib/experience/renderer/assets";
import { AssetFallback } from "./asset-fallback";
import { ModelInstance } from "./model-instance";

export type ObjectAssetVisualProps = {
  asset: Exclude<ResolvedObjectAsset, { kind: "unavailable" }>;
};

/**
 * Renders only the normalized visual subtree (local-model or procedural
 * fallback) without applying canonical placement transform. Used by
 * AnimatedObjectInstance so transform ownership stays strictly single-owner.
 */
export function ObjectAssetVisual({ asset }: ObjectAssetVisualProps) {
  if (asset.kind === "local-model") {
    return (
      <ModelInstance
        localPath={asset.localPath}
        normalization={asset.model.normalization}
        fallbackKey={asset.descriptor.fallbackKey}
      />
    );
  }
  return <AssetFallback fallbackKey={asset.descriptor.fallbackKey} />;
}

export type ObjectAssetSlotProps = {
  placement: ObjectPlacement;
  interiorEnvelope: BoundingBox3;
};

export function ObjectAssetSlot({
  placement,
  interiorEnvelope,
}: ObjectAssetSlotProps) {
  const resolved = resolveObjectAsset(placement.objectId, experienceRegistry);
  if (resolved.kind === "unavailable") {
    return null;
  }

  const worldBounds = computePlacedWorldBounds(
    resolved.descriptor.normalizedBounds,
    placement.transform,
  );
  const check = validatePlacementInRoom(
    worldBounds,
    interiorEnvelope,
    resolved.descriptor.mount,
    {
      windowSpec: PERMANENT_ROOM_SPEC.window,
      rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
    },
  );
  if (!check.valid) {
    return null;
  }

  return (
    <group
      name={`object-slot-${placement.objectId}`}
      position={[...placement.transform.position]}
      rotation={[...placement.transform.rotation]}
      scale={[...placement.transform.scale]}
    >
      <ObjectAssetVisual asset={resolved} />
    </group>
  );
}
