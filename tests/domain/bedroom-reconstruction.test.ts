import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import {
  BEDROOM_COMPOSITE_SPECS,
  BEDROOM_OBJECT_IDS,
  computePlacedWorldBounds,
  validatePlacementInRoom,
} from "../../src/lib/experience/renderer/assets";
import {
  BEDROOM_INTERIOR_ENVELOPE,
  BEDROOM_PROFILE_SPEC,
  BEDROOM_TEXTURES,
  bedroomLocalToStage,
  buildBedroomPhysicalLayout,
  computeAabbOverlap,
  findWallSegmentOverlaps,
  isBedroomChapterId,
  isBedroomRoomId,
} from "../../src/lib/experience/renderer/room";

describe("bedroom-reconstruction (Reference Room B01)", () => {
  it("builds segmented W1/W2/W3 walls with zero volumetric overlap around real apertures", () => {
    const layout = buildBedroomPhysicalLayout(BEDROOM_PROFILE_SPEC);
    assert.deepEqual(findWallSegmentOverlaps(layout.w1WallBoxes), []);
    assert.deepEqual(findWallSegmentOverlaps(layout.w2WallBoxes), []);
    assert.deepEqual(findWallSegmentOverlaps(layout.w3WallBoxes), []);
    assert.equal(layout.spec.openings.length, 3);
    assert.deepEqual(bedroomLocalToStage([1, 2, 3]), [1, 2, 3]);
  });

  it("assigns wall/ceiling mounts cleanly to cutaway groups with zero orphaned W3 items", () => {
    const layout = buildBedroomPhysicalLayout(BEDROOM_PROFILE_SPEC);
    const w3Mounts = layout.mounts.filter((m) => m.wall === "W3");
    assert.ok(w3Mounts.length >= 5);
    for (const m of w3Mounts) {
      assert.equal(m.cutawayGroup, "W3", `${m.id} must hide with W3 cutaway`);
    }

    const fan = layout.mounts.find((m) => m.id === "ceiling-fan");
    assert.ok(fan);
    assert.equal(fan.cutawayGroup, "ceiling");

    const ac = layout.mounts.find((m) => m.id === "w2-split-ac");
    assert.ok(ac);
    assert.equal(ac.cutawayGroup, "primary");
    assert.deepEqual(ac.normal, [1, 0, 0]);
  });

  it("validates double bed, wardrobe, chest, bench+backpack, and left storage fit inside B01 envelope with zero overlaps", () => {
    const bedroom = experienceRegistry.rooms.find((r) => r.id === "bedroom")!;
    assert.deepEqual(
      bedroom.placements.map((p) => p.objectId),
      ["bed", "bedroom-wardrobe", "nightstand", "bedroom-bench", "bedroom-left-storage"],
    );

    // Double-bed width preserved (not generic single bed!)
    assert.equal(BEDROOM_COMPOSITE_SPECS.bed.dimensions[0], 1.6);
    assert.equal(BEDROOM_COMPOSITE_SPECS.bed.dimensions[2], 2.1);
    assert.equal(BEDROOM_COMPOSITE_SPECS["bedroom-wardrobe"].dimensions[1], 2.1);

    const placedBoxes = bedroom.placements.map((p) => {
      const spec =
        BEDROOM_COMPOSITE_SPECS[p.objectId as keyof typeof BEDROOM_COMPOSITE_SPECS];
      assert.ok(spec, `Missing bedroom spec for ${p.objectId}`);
      const world = computePlacedWorldBounds(spec.normalizedBounds, p.transform);
      const check = validatePlacementInRoom(
        world,
        BEDROOM_INTERIOR_ENVELOPE,
        spec.mount,
      );
      assert.equal(
        check.valid,
        true,
        `${p.objectId} invalid: ${check.issues.map((i) => i.code).join(", ")}`,
      );
      assert.equal(world.min[1], 0, `${p.objectId} must sit flush on floor Y=0`);
      return { id: p.objectId, box: world };
    });

    for (let i = 0; i < placedBoxes.length; i += 1) {
      for (let j = i + 1; j < placedBoxes.length; j += 1) {
        const overlap = computeAabbOverlap(placedBoxes[i].box, placedBoxes[j].box);
        assert.equal(
          overlap,
          null,
          `Unexpected overlap between ${placedBoxes[i].id} and ${placedBoxes[j].id}: ${JSON.stringify(overlap)}`,
        );
      }
    }

    // Specific photo-reconciled clearance assertions
    const bed = placedBoxes.find((p) => p.id === "bed")!.box;
    const wardrobe = placedBoxes.find((p) => p.id === "bedroom-wardrobe")!.box;
    const bench = placedBoxes.find((p) => p.id === "bedroom-bench")!.box;
    const chest = placedBoxes.find((p) => p.id === "nightstand")!.box;
    const leftStorage = placedBoxes.find((p) => p.id === "bedroom-left-storage")!.box;

    assert.ok(wardrobe.min[0] > bed.max[0], "wardrobe sits to the right of bed");
    assert.ok(chest.min[2] > bench.max[2], "low chest sits toward opening beside bench");
    assert.ok(leftStorage.min[2] > bed.max[2], "left storage sits toward foot end of bed");
  });

  it("keeps morning and closing bedroom placements strictly identical and maps creative to Bedroom B01", () => {
    const morning = experienceRegistry.rooms.find((r) => r.id === "bedroom")!;
    const closing = experienceRegistry.rooms.find((r) => r.id === "bedroom-night")!;
    assert.deepEqual(closing.placements, morning.placements);
    assert.equal(morning.environment.lighting, "morning");
    assert.equal(closing.environment.lighting, "night");
    assert.equal(BEDROOM_OBJECT_IDS.length, 5);
    assert.equal(isBedroomChapterId("morning"), true);
    assert.equal(isBedroomChapterId("creative"), true);
    assert.equal(isBedroomChapterId("closing"), true);
    assert.equal(isBedroomRoomId("creative-studio"), true);
  });

  it("ships compact original derived textures (< 1 MiB) and zero raw reference images in public/", () => {
    let totalBytes = 0;
    for (const relUrl of Object.values(BEDROOM_TEXTURES)) {
      const full = path.join(process.cwd(), "public", relUrl.replace(/^\//, ""));
      assert.equal(fs.existsSync(full), true, `Missing texture ${full}`);
      const sz = fs.statSync(full).size;
      assert.ok(sz > 500, `Texture unexpectedly tiny: ${full}`);
      totalBytes += sz;
    }
    assert.ok(
      totalBytes < 1024 * 1024,
      `Derived bedroom textures (${totalBytes} bytes) exceed 1 MiB budget`,
    );

    const pubDir = path.join(process.cwd(), "public", "textures", "bedroom");
    const files = fs.readdirSync(pubDir);
    assert.ok(
      files.every((f) => f.endsWith(".png") && !f.toLowerCase().includes("image(")),
      `Unexpected files in public/textures/bedroom: ${files.join(", ")}`,
    );
  });
});
