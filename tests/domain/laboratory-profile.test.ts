import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildLaboratoryPhysicalLayout,
  findLaboratoryWallOverlaps,
  isLaboratoryChapterId,
  isLaboratoryRoomId,
  LABORATORY_AC_POSITION,
  LABORATORY_ENCLOSURE_POSITION,
  LABORATORY_INTERIOR_ENVELOPE,
  LABORATORY_NORMALIZED_HULL,
  LABORATORY_NOTICEBOARD_POSITION,
  LABORATORY_PROFILE_SPEC,
  LABORATORY_WHITEBOARD_POSITION,
  LABORATORY_WINDOW_BAYS,
} from "../../src/lib/experience/renderer/room/laboratory-profile";
import { PERMANENT_ROOM_SPEC } from "../../src/lib/experience/renderer/room/room-spec";

describe("laboratory-profile (C03 L1)", () => {
  it("normalizes local 8.80x7.50x3.25m room uniformly inside shared 5.20x4.00x2.75m plinth", () => {
    assert.equal(LABORATORY_PROFILE_SPEC.localLengthX, 8.8);
    assert.equal(LABORATORY_PROFILE_SPEC.localDepthZ, 7.5);
    assert.equal(LABORATORY_PROFILE_SPEC.localHeightY, 3.25);
    assert.equal(LABORATORY_PROFILE_SPEC.uniformScale, 0.51);

    assert.ok(Math.abs(LABORATORY_NORMALIZED_HULL.widthX - 4.488) < 1e-6);
    assert.ok(Math.abs(LABORATORY_NORMALIZED_HULL.depthZ - 3.825) < 1e-6);
    assert.ok(Math.abs(LABORATORY_NORMALIZED_HULL.heightY - 1.6575) < 1e-6);

    assert.ok(LABORATORY_NORMALIZED_HULL.widthX < PERMANENT_ROOM_SPEC.interiorWidth);
    assert.ok(LABORATORY_NORMALIZED_HULL.depthZ < PERMANENT_ROOM_SPEC.interiorDepth);
    assert.ok(LABORATORY_NORMALIZED_HULL.heightY < PERMANENT_ROOM_SPEC.wallHeight);
  });

  it("builds non-overlapping segmented walls with three roller-blind window bays and grounded floor", () => {
    const layout = buildLaboratoryPhysicalLayout(LABORATORY_PROFILE_SPEC);
    assert.equal(layout.windowBays.length, 3);

    const segments = [
      ...layout.floorBoxes,
      ...layout.farWallBoxes,
      ...layout.teachingWallBoxes,
      ...layout.ceilingBoxes,
    ];
    assert.deepEqual(findLaboratoryWallOverlaps(segments), []);

    const floor = layout.floorBoxes[0];
    assert.ok(floor);
    assert.ok(Math.abs(floor.center[1] + floor.size[1] / 2) < 1e-6);

    for (const bay of LABORATORY_WINDOW_BAYS) {
      assert.ok(bay.minX > -LABORATORY_PROFILE_SPEC.localLengthX / 2);
      assert.ok(bay.maxX < LABORATORY_PROFILE_SPEC.localLengthX / 2);
      assert.equal(bay.minY, LABORATORY_PROFILE_SPEC.windowSillY);
      assert.equal(bay.maxY, LABORATORY_PROFILE_SPEC.windowHeadY);
      assert.ok(bay.blindDropFraction > 0.7 && bay.blindDropFraction <= 1);
    }
  });

  it("separates whiteboard, navy noticeboard, dark enclosure, and AC on retained walls", () => {
    // Whiteboard, noticeboard, and enclosure occupy distinct Z spans along -X wall
    assert.ok(LABORATORY_WHITEBOARD_POSITION[2] - 0.83 > LABORATORY_NOTICEBOARD_POSITION[2] + 0.59);
    assert.ok(LABORATORY_NOTICEBOARD_POSITION[2] - 0.59 > LABORATORY_ENCLOSURE_POSITION[2] + 0.22);

    // Split AC sits right of far-wall window bay 3
    const bay3 = LABORATORY_WINDOW_BAYS[2];
    assert.ok(LABORATORY_AC_POSITION[0] - 0.46 > bay3.maxX + 0.4);

    assert.equal(isLaboratoryChapterId("laboratory"), true);
    assert.equal(isLaboratoryChapterId("college"), false);
    assert.equal(isLaboratoryRoomId("laboratory"), true);
    assert.equal(isLaboratoryRoomId("classroom"), false);

    assert.equal(LABORATORY_INTERIOR_ENVELOPE.min[1], 0);
  });
});
