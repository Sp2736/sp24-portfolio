import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildLibraryPhysicalLayout,
  findLibraryWallOverlaps,
  isLibraryChapterId,
  isLibraryRoomId,
  LIBRARY_INTERIOR_ENVELOPE,
  LIBRARY_NORMALIZED_HULL,
  LIBRARY_PROFILE_SPEC,
  LIBRARY_WINDOW_BAYS,
} from "../../src/lib/experience/renderer/room/library-profile";
import { PERMANENT_ROOM_SPEC } from "../../src/lib/experience/renderer/room/room-spec";

describe("library-profile (C05)", () => {
  it("normalizes local 8.80x6.80x3.20m library uniformly inside shared 5.20x4.00x2.75m plinth", () => {
    assert.equal(LIBRARY_PROFILE_SPEC.localLengthX, 8.8);
    assert.equal(LIBRARY_PROFILE_SPEC.localDepthZ, 6.8);
    assert.equal(LIBRARY_PROFILE_SPEC.localHeightY, 3.2);
    assert.equal(LIBRARY_PROFILE_SPEC.uniformScale, 0.56);

    assert.ok(Math.abs(LIBRARY_NORMALIZED_HULL.widthX - 4.928) < 1e-6);
    assert.ok(Math.abs(LIBRARY_NORMALIZED_HULL.depthZ - 3.808) < 1e-6);
    assert.ok(Math.abs(LIBRARY_NORMALIZED_HULL.heightY - 1.792) < 1e-6);

    assert.ok(LIBRARY_NORMALIZED_HULL.widthX < PERMANENT_ROOM_SPEC.interiorWidth);
    assert.ok(LIBRARY_NORMALIZED_HULL.depthZ < PERMANENT_ROOM_SPEC.interiorDepth);
    assert.ok(LIBRARY_NORMALIZED_HULL.heightY < PERMANENT_ROOM_SPEC.wallHeight);
  });

  it("builds non-overlapping segmented walls, floor at Y=0, and 3 tall far-wall apertures", () => {
    const layout = buildLibraryPhysicalLayout(LIBRARY_PROFILE_SPEC);
    assert.equal(layout.windowBays.length, 3);

    const segments = [
      ...layout.floorBoxes,
      ...layout.endWallBoxes,
      ...layout.windowWallBoxes,
      ...layout.ceilingBoxes,
    ];
    assert.deepEqual(findLibraryWallOverlaps(segments), []);

    const floor = layout.floorBoxes[0];
    assert.ok(floor);
    assert.ok(Math.abs(floor.center[1] + floor.size[1] / 2) < 1e-6);

    for (const bay of LIBRARY_WINDOW_BAYS) {
      assert.ok(bay.minX > -LIBRARY_PROFILE_SPEC.localLengthX / 2);
      assert.ok(bay.maxX < LIBRARY_PROFILE_SPEC.localLengthX / 2);
      assert.equal(bay.minY, LIBRARY_PROFILE_SPEC.windowSillY);
      assert.equal(bay.maxY, LIBRARY_PROFILE_SPEC.windowHeadY);
    }

    assert.equal(isLibraryChapterId("library"), true);
    assert.equal(isLibraryChapterId("laboratory"), false);
    assert.equal(isLibraryRoomId("reading-room"), true);
    assert.equal(isLibraryRoomId("laboratory"), false);
    assert.equal(LIBRARY_INTERIOR_ENVELOPE.min[1], 0);
  });
});
