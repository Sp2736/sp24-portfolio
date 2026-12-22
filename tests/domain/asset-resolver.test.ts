import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import type { ExperienceRegistry } from "../../src/domain";
import {
  PILOT_OBJECT_DESCRIPTORS,
  resolveObjectAsset,
  type LocalModelCatalogEntry,
} from "../../src/lib/experience/renderer/assets";

describe("asset resolver", () => {
  it("resolves pilot objects to procedural substitutes and non-pilot/unknown objects cleanly", () => {
    const bed = resolveObjectAsset("bed", experienceRegistry);
    assert.equal(bed.kind, "procedural");
    assert.equal(bed.descriptor.fallbackKey, "bed");

    const nonPilot = resolveObjectAsset("camera", experienceRegistry);
    assert.equal(nonPilot.kind, "unavailable");

    const unknown = resolveObjectAsset("nonexistent-object", experienceRegistry);
    assert.equal(unknown.kind, "unavailable");
  });

  it("selects local-model only when asset is available, kind=model, safe /models/*.glb path, and cataloged", () => {
    const registryWithModel: ExperienceRegistry = {
      ...experienceRegistry,
      assets: [
        ...experienceRegistry.assets,
        {
          id: "asset-model-bed",
          kind: "model",
          availability: "available",
          localPath: "/models/bed.glb",
          license: {
            identifier: "CC0-1.0",
            author: "Test Author",
            source: "https://example.com",
          },
        },
      ],
      objects: experienceRegistry.objects.map((o) =>
        o.id === "bed" ? { ...o, assetId: "asset-model-bed" } : o,
      ),
    };

    const catalogEntry: LocalModelCatalogEntry = {
      assetId: "asset-model-bed",
      localPath: "/models/bed.glb",
      sha256: "0".repeat(64),
      bytes: 1024,
      triangles: 120,
      rawBounds: PILOT_OBJECT_DESCRIPTORS.bed.normalizedBounds,
      normalization: {
        preRotation: [0, 0, 0],
        uniformScale: 1,
        translation: [0, 0, 0],
      },
      normalizedBounds: PILOT_OBJECT_DESCRIPTORS.bed.normalizedBounds,
      mount: "floor",
      facing: "+z",
    };

    const resolved = resolveObjectAsset("bed", registryWithModel, {
      "asset-model-bed": catalogEntry,
    });
    assert.equal(resolved.kind, "local-model");
    if (resolved.kind === "local-model") {
      assert.equal(resolved.localPath, "/models/bed.glb");
    }

    // Traversal path falls back safely to procedural
    const unsafeRegistry: ExperienceRegistry = {
      ...registryWithModel,
      assets: registryWithModel.assets.map((a) =>
        a.id === "asset-model-bed"
          ? { ...a, localPath: "/models/../evil.glb" }
          : a,
      ),
    };
    const unsafeResolved = resolveObjectAsset("bed", unsafeRegistry, {
      "asset-model-bed": catalogEntry,
    });
    assert.equal(unsafeResolved.kind, "procedural");
  });
});
