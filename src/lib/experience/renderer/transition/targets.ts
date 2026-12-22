import type { ChapterId, ExperienceRegistry } from "../../../../domain";
import { getChapterById, getRoomById } from "../../selectors";
import {
  computePlacedWorldBounds,
  validatePlacementInRoom,
} from "../assets/placement";
import { resolveObjectAsset } from "../assets/resolve-asset";
import type { LocalModelCatalogEntry } from "../assets/types";
import type { BoundingBox3, RoomWindowSpec } from "../room/types";
import { getObjectKey } from "./identity";
import { isValidTransform, transformToPose } from "./pose";
import type {
  ResolvedChapterTargets,
  SceneObjectTarget,
  TargetDiagnostic,
} from "./types";

export type ResolveTransitionTargetsOptions = Readonly<{
  catalog?: Readonly<Record<string, LocalModelCatalogEntry>>;
  windowSpec?: RoomWindowSpec;
  rearWallInteriorZ?: number;
  tolerance?: number;
}>;

/**
 * Resolves the deterministic, validated set of renderable pilot objects for
 * a canonical chapter using the existing registry selectors, asset resolver,
 * and room bounds validator. Pending/unavailable/invalid entries are omitted
 * and reported via diagnostics without throwing.
 */
export function resolveTransitionTargets(
  registry: ExperienceRegistry,
  chapterId: ChapterId,
  interiorEnvelope: BoundingBox3,
  options: ResolveTransitionTargetsOptions = {},
): ResolvedChapterTargets {
  const chapter = getChapterById(registry, chapterId);
  if (!chapter) {
    return Object.freeze({
      chapterId,
      targets: Object.freeze([]),
      diagnostics: Object.freeze([]),
    });
  }

  const room = getRoomById(registry, chapter.roomId);
  if (!room) {
    return Object.freeze({
      chapterId,
      targets: Object.freeze([]),
      diagnostics: Object.freeze([]),
    });
  }

  const targets: SceneObjectTarget[] = [];
  const diagnostics: TargetDiagnostic[] = [];
  const seenKeys = new Set<string>();

  for (const placement of room.placements) {
    const key = getObjectKey(placement);

    if (seenKeys.has(key)) {
      diagnostics.push(
        Object.freeze({
          chapterId,
          objectId: placement.objectId,
          code: "DUPLICATE_OBJECT_ID" as const,
          message: `Duplicate objectId "${placement.objectId}" in room "${room.id}"; skipped.`,
        }),
      );
      continue;
    }

    if (!isValidTransform(placement.transform)) {
      diagnostics.push(
        Object.freeze({
          chapterId,
          objectId: placement.objectId,
          code: "INVALID_TRANSFORM" as const,
          message: `Invalid transform (non-finite or non-positive scale) for "${placement.objectId}" in room "${room.id}".`,
        }),
      );
      continue;
    }

    const resolved = resolveObjectAsset(
      placement.objectId,
      registry,
      options.catalog,
    );
    if (resolved.kind === "unavailable") {
      diagnostics.push(
        Object.freeze({
          chapterId,
          objectId: placement.objectId,
          code: "UNAVAILABLE_ASSET" as const,
          message: resolved.reason,
        }),
      );
      continue;
    }

    const worldBounds = computePlacedWorldBounds(
      resolved.descriptor.normalizedBounds,
      placement.transform,
    );
    const validation = validatePlacementInRoom(
      worldBounds,
      interiorEnvelope,
      resolved.descriptor.mount,
      {
        tolerance: options.tolerance,
        windowSpec: options.windowSpec,
        rearWallInteriorZ: options.rearWallInteriorZ,
      },
    );

    if (!validation.valid) {
      diagnostics.push(
        Object.freeze({
          chapterId,
          objectId: placement.objectId,
          code: "PLACEMENT_INVALID" as const,
          message: validation.issues.map((i) => `${i.code}: ${i.message}`).join(" "),
        }),
      );
      continue;
    }

    seenKeys.add(key);
    targets.push(
      Object.freeze({
        key,
        placement,
        asset: resolved,
        canonicalPose: transformToPose(placement.transform, true),
        mount: resolved.descriptor.mount,
      }),
    );
  }

  return Object.freeze({
    chapterId,
    targets: Object.freeze(targets),
    diagnostics: Object.freeze(diagnostics),
  });
}
