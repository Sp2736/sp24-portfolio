import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildClassroomPhysicalLayout,
  CLASSROOM_INTERIOR_ENVELOPE,
  CLASSROOM_NORMALIZED_HULL,
  CLASSROOM_PROFILE_SPEC,
  CLASSROOM_WINDOW_BAYS,
  findClassroomWallOverlaps,
  isClassroomChapterId,
  isClassroomRoomId,
} from "../../src/lib/experience/renderer/room/classroom-profile";
import { PERMANENT_ROOM_SPEC } from "../../src/lib/experience/renderer/room/room-spec";

describe("classroom-profile (C02)", () => {
  it("normalizes local 7.80x6.00x3.30m room uniformly inside shared 5.20x4.00x2.75m plinth", () => {
    assert.equal(CLASSROOM_PROFILE_SPEC.localLengthX, 7.8);
    assert.equal(CLASSROOM_PROFILE_SPEC.localDepthZ, 6.0);
    assert.equal(CLASSROOM_PROFILE_SPEC.localHeightY, 3.3);
    assert.equal(CLASSROOM_PROFILE_SPEC.uniformScale, 0.64);

    assert.ok(Math.abs(CLASSROOM_NORMALIZED_HULL.widthX - 4.992) < 1e-6);
    assert.ok(Math.abs(CLASSROOM_NORMALIZED_HULL.depthZ - 3.84) < 1e-6);
    assert.ok(Math.abs(CLASSROOM_NORMALIZED_HULL.heightY - 2.112) < 1e-6);

    assert.ok(CLASSROOM_NORMALIZED_HULL.widthX < PERMANENT_ROOM_SPEC.interiorWidth);
    assert.ok(CLASSROOM_NORMALIZED_HULL.depthZ < PERMANENT_ROOM_SPEC.interiorDepth);
    assert.ok(CLASSROOM_NORMALIZED_HULL.heightY < PERMANENT_ROOM_SPEC.wallHeight);
  });

  it("builds non-overlapping segmented walls with three real tall far-wall window bays", () => {
    const layout = buildClassroomPhysicalLayout(CLASSROOM_PROFILE_SPEC);
    assert.equal(layout.windowBays.length, 3);

    const wallSegments = [
      ...layout.floorBoxes,
      ...layout.farWallBoxes,
      ...layout.teachingWallBoxes,
      ...layout.ceilingBoxes,
    ];
    assert.deepEqual(findClassroomWallOverlaps(wallSegments), []);

    // Floor top rests strictly at Y = 0
    const floor = layout.floorBoxes[0];
    assert.ok(floor);
    assert.ok(Math.abs(floor.center[1] + floor.size[1] / 2) < 1e-6);

    // Every window bay lies strictly inside far-wall longitudinal bounds & sill..head
    for (const bay of CLASSROOM_WINDOW_BAYS) {
      assert.ok(bay.minX > -CLASSROOM_PROFILE_SPEC.localLengthX / 2);
      assert.ok(bay.maxX < CLASSROOM_PROFILE_SPEC.localLengthX / 2);
      assert.equal(bay.minY, CLASSROOM_PROFILE_SPEC.windowSillY);
      assert.equal(bay.maxY, CLASSROOM_PROFILE_SPEC.windowHeadY);
      assert.ok(bay.openFraction > 0 && bay.openFraction < 1);
    }
  });

  it("matches canonical college chapter and room identifiers without affecting others", () => {
    assert.equal(isClassroomChapterId("college"), true);
    assert.equal(isClassroomChapterId("commute"), false);
    assert.equal(isClassroomChapterId("morning"), false);
    assert.equal(isClassroomChapterId("laboratory"), false);

    assert.equal(isClassroomRoomId("classroom"), true);
    assert.equal(isClassroomRoomId("bedroom"), false);
    assert.equal(isClassroomRoomId("commute-bus"), false);

    assert.ok(CLASSROOM_INTERIOR_ENVELOPE.min[1] === 0);
    assert.ok(CLASSROOM_INTERIOR_ENVELOPE.min[0] < CLASSROOM_INTERIOR_ENVELOPE.max[0]);
    assert.ok(CLASSROOM_INTERIOR_ENVELOPE.min[2] < CLASSROOM_INTERIOR_ENVELOPE.max[2]);
  });
});
