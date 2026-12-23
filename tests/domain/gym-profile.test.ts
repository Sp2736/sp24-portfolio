import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildGymPhysicalLayout,
  findGymWallOverlaps,
  GYM_FLOOR_ZONES,
  GYM_INTERIOR_ENVELOPE,
  GYM_NORMALIZED_HULL,
  GYM_PROFILE_SPEC,
  isGymChapterId,
  isGymRoomId,
} from "../../src/lib/experience/renderer/room/gym-profile";
import { PERMANENT_ROOM_SPEC } from "../../src/lib/experience/renderer/room/room-spec";

describe("gym-profile (C06)", () => {
  it("normalizes local 9.40x7.30x3.20m gym uniformly inside shared 5.20x4.00x2.75m plinth", () => {
    assert.equal(GYM_PROFILE_SPEC.localLengthX, 9.4);
    assert.equal(GYM_PROFILE_SPEC.localDepthZ, 7.3);
    assert.equal(GYM_PROFILE_SPEC.localHeightY, 3.2);
    assert.equal(GYM_PROFILE_SPEC.uniformScale, 0.53);

    assert.ok(Math.abs(GYM_NORMALIZED_HULL.widthX - 4.982) < 1e-6);
    assert.ok(Math.abs(GYM_NORMALIZED_HULL.depthZ - 3.869) < 1e-6);
    assert.ok(Math.abs(GYM_NORMALIZED_HULL.heightY - 1.696) < 1e-6);

    assert.ok(GYM_NORMALIZED_HULL.widthX < PERMANENT_ROOM_SPEC.interiorWidth);
    assert.ok(GYM_NORMALIZED_HULL.depthZ < PERMANENT_ROOM_SPEC.interiorDepth);
    assert.ok(GYM_NORMALIZED_HULL.heightY < PERMANENT_ROOM_SPEC.wallHeight);
  });

  it("builds non-overlapping walls, floor at Y=0, flush turf/wood zones, and 2 window bays", () => {
    const layout = buildGymPhysicalLayout(GYM_PROFILE_SPEC);
    assert.equal(layout.windowBays.length, 2);

    const segments = [
      ...layout.floorBoxes,
      ...layout.mirrorWallBoxes,
      ...layout.windowWallBoxes,
      ...layout.ceilingBoxes,
    ];
    assert.deepEqual(findGymWallOverlaps(segments), []);

    const floor = layout.floorBoxes[0];
    assert.ok(floor);
    assert.ok(Math.abs(floor.center[1] + floor.size[1] / 2) < 1e-6);

    // Flush boundary between turf and wood studio edge at Z = 2.35
    assert.equal(GYM_FLOOR_ZONES.turf.maxZ, GYM_FLOOR_ZONES.wood.minZ);
    assert.equal(isGymChapterId("gym"), true);
    assert.equal(isGymChapterId("library"), false);
    assert.equal(isGymRoomId("training-room"), true);
    assert.equal(isGymRoomId("reading-room"), false);
    assert.equal(GYM_INTERIOR_ENVELOPE.min[1], 0);
  });
});
