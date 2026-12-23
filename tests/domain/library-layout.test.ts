import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LIBRARY_AISLE_AB_WIDTH_Z,
  LIBRARY_AISLE_BC_WIDTH_Z,
  LIBRARY_FAN_POSITIONS,
  LIBRARY_RACKS,
  LIBRARY_ROUND_TABLE,
  LIBRARY_STANDING_ANCHORS,
  LIBRARY_STUDY_SEATS,
  validateLibraryLayout,
} from "../../src/lib/experience/renderer/assets/library-layout";

describe("library-layout (C05)", () => {
  it("validates 3 teal steel racks, 1.34m aisles, 1 round table, 4 radial seats & 4 readers", () => {
    const res = validateLibraryLayout();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.rackCount, 3);
    assert.equal(res.studySeatCount, 4);
    assert.equal(res.standingReaderCount, 4);

    assert.ok(Math.abs(LIBRARY_AISLE_AB_WIDTH_Z - 1.34) < 1e-6);
    assert.ok(Math.abs(LIBRARY_AISLE_BC_WIDTH_Z - 1.34) < 1e-6);

    // A & B full 5-tier (2.06m), C shorter cutaway 4-tier (1.53m)
    assert.equal(LIBRARY_RACKS[0].shelfTopYs.length, 5);
    assert.equal(LIBRARY_RACKS[1].shelfTopYs.length, 5);
    assert.equal(LIBRARY_RACKS[2].shelfTopYs.length, 4);
    assert.ok(LIBRARY_RACKS[2].heightY < LIBRARY_RACKS[0].heightY);

    // All 4 chairs face strictly inward toward round table center
    for (const seat of LIBRARY_STUDY_SEATS) {
      const dist = Math.hypot(
        seat.chairPosition[0] - LIBRARY_ROUND_TABLE.centerX,
        seat.chairPosition[2] - LIBRARY_ROUND_TABLE.centerZ,
      );
      assert.ok(Math.abs(dist - LIBRARY_ROUND_TABLE.chairRadius) < 1e-6);

      // Local forward (0, 0, -1) rotated by yawRad -> (-sin(yaw), -cos(yaw))
      const fx = -Math.sin(seat.yawRad);
      const fz = -Math.cos(seat.yawRad);
      const tx = (LIBRARY_ROUND_TABLE.centerX - seat.chairPosition[0]) / dist;
      const tz = (LIBRARY_ROUND_TABLE.centerZ - seat.chairPosition[2]) / dist;
      assert.ok(fx * tx + fz * tz > 0.9999);
    }

    assert.equal(LIBRARY_STANDING_ANCHORS.length, 4);
    assert.equal(LIBRARY_FAN_POSITIONS.length, 2);
  });
});
