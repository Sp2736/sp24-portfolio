# SP/24 Asset Pipeline

## Overview

The asset pipeline isolates source licensing, offline validation, spatial normalization, caching, and runtime fallback cleanly from the domain layer (`src/domain/`, `src/data/`) and the persistent room shell (`RoomShell`).

- **Units & Axes:** Metres, right-handed Y-up, Euler `XYZ` radians, positive scale.
- **Ground Plane:** Floor walking surface is `Y = 0`; floor-mounted objects normalize their local pivot to bottom-center (`minY = 0`).
- **Wall Mounts:** Wall-mounted objects (e.g., `whiteboard`) anchor at center-rear (`minZ = 0`) facing `+Z`.
- **Single Source of Truth:**
  - Canonical asset/object IDs live in `src/data/assets.ts` and `src/data/objects.ts`.
  - Renderer normalization metadata and the verified GLB catalog live in `src/lib/experience/renderer/assets/manifest.ts`.

## Adding a Verified External GLB Model

1. Obtain a CC0-1.0 or explicitly redistributable model from its official publisher.
2. Convert & normalize offline (e.g. in Blender with scripts disabled): remove cameras/lights/skins/animations, align facing `+Z`, apply uniform scale in metres, set pivot to bottom-center (`minY = 0`) for floor items, and export as embedded single-file glTF 2.0 `.glb` (no Draco/Meshopt/KTX2/external URIs).
3. Place the normalized `.glb` in `public/models/<canonical-asset-id>.glb`.
4. Run `node scripts/inspect-models.mjs` and confirm exit `0` (checks magic, version, chunk alignment, embedded buffers, forbidden features, triangle/byte ceilings, and SHA-256).
5. Record full provenance, license URL, SHA-256, bytes, and metrics in `assets/licenses/models.md`.
6. Add the asset entry to `src/data/assets.ts` (`availability: "available"`, `localPath: "/models/..."`, complete `license`), link `assetId` on the `SceneObject`, and add its measured entry to `RENDERER_MODEL_CATALOG` in `src/lib/experience/renderer/assets/manifest.ts`.

## Resource Ownership & Caching

- `AssetProvider` owns one attempt-local `AssetCacheController` per `<Canvas>` mount.
- In-flight requests are deduplicated by canonical path; failures are cached for the current attempt to prevent retry storms.
- Shared geometries and materials remain cached until attempt teardown (static toggle, context loss, or retry). Late completions after `dispose()` are immediately disposed without mounting.
- Every pilot object renders an aligned original architectural procedural model while loading, on error, or when no verified external GLB exists.
