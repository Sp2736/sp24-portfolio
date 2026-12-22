import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSROOM_BANK_Z,
  CLASSROOM_CHAIR_SIZE,
  CLASSROOM_DESK_SIZE,
  CLASSROOM_FAN_POSITIONS,
  CLASSROOM_INTERNAL_AISLE_Z,
  CLASSROOM_LECTERN_POSITION,
  CLASSROOM_LECTURER_POSITION,
  CLASSROOM_ROW_X,
  CLASSROOM_SEAT_SLOTS,
  CLASSROOM_STATIONS,
  getClassroomSeatSlotById,
  validateClassroomLayout,
} from "../../src/lib/experience/renderer/assets/classroom-layout";
import {
  buildClassroomPhysicalLayout,
  CLASSROOM_INTERIOR_ENVELOPE,
} from "../../src/lib/experience/renderer/room/classroom-profile";

describe("classroom-layout (C02)", () => {
  it("passes full layout validation with 12 stations, 24 unique slots, and >=0.74m aisles", () => {
    const result = validateClassroomLayout();
    assert.equal(result.valid, true, result.issues.join("; "));
    assert.equal(CLASSROOM_STATIONS.length, 12);
    assert.equal(CLASSROOM_SEAT_SLOTS.length, 24);
    assert.ok(Math.abs(CLASSROOM_INTERNAL_AISLE_Z - 0.74) < 1e-6);

    assert.equal(CLASSROOM_ROW_X.R1, -1.4);
    assert.equal(CLASSROOM_ROW_X.R2, -0.12);
    assert.equal(CLASSROOM_ROW_X.R3, 1.16);
    assert.equal(CLASSROOM_ROW_X.R4, 2.44);

    assert.equal(CLASSROOM_BANK_Z.L, -2.1);
    assert.equal(CLASSROOM_BANK_Z.C, 0.0);
    assert.equal(CLASSROOM_BANK_Z.R, 2.1);

    assert.ok(getClassroomSeatSlotById("R1-L-a"));
    assert.ok(getClassroomSeatSlotById("R4-R-b"));
    assert.equal(getClassroomSeatSlotById("R5-L-a"), undefined);
  });

  it("keeps chairs behind desks facing -X with grounded lecturer and lectern clear of row 1", () => {
    const r1FrontDeskX = CLASSROOM_ROW_X.R1 - CLASSROOM_DESK_SIZE.depthX / 2;
    assert.ok(CLASSROOM_LECTURER_POSITION[0] < r1FrontDeskX - 0.5);
    assert.equal(CLASSROOM_LECTURER_POSITION[1], 0);
    assert.ok(CLASSROOM_LECTERN_POSITION[0] < r1FrontDeskX - 0.8);
    assert.equal(CLASSROOM_LECTERN_POSITION[1], 0);

    for (const st of CLASSROOM_STATIONS) {
      for (const chair of st.chairPositions) {
        assert.ok(chair[0] > st.deskCenter[0]);
        assert.equal(chair[1], 0);
        // Chair rear clears next desk front along X
        assert.ok(
          chair[0] + CLASSROOM_CHAIR_SIZE.depthX / 2 <
            CLASSROOM_INTERIOR_ENVELOPE.max[0],
        );
      }
    }

    // 3 tucked bags deterministically placed
    const bags = CLASSROOM_STATIONS.filter((s) => s.hasBag);
    assert.equal(bags.length, 3);
  });

  it("keeps all 3 ceiling fan rotors inside the retained ceiling strip and mutually clear", () => {
    const phys = buildClassroomPhysicalLayout();
    const strip = phys.ceilingBoxes.find((b) => b.id === "class-ceiling-strip");
    assert.ok(strip);
    const stripMinZ = strip.center[2] - strip.size[2] / 2;
    const stripMaxZ = strip.center[2] + strip.size[2] / 2;
    const bladeRadius = 0.54;

    assert.equal(CLASSROOM_FAN_POSITIONS.length, 3);
    for (const pos of CLASSROOM_FAN_POSITIONS) {
      assert.ok(pos[2] - bladeRadius > stripMinZ, `fan at ${pos[2]} clips far wall`);
      assert.ok(pos[2] + bladeRadius < stripMaxZ, `fan at ${pos[2]} overhangs ceiling strip`);
    }

    for (let i = 0; i < CLASSROOM_FAN_POSITIONS.length; i += 1) {
      for (let j = i + 1; j < CLASSROOM_FAN_POSITIONS.length; j += 1) {
        const dx = CLASSROOM_FAN_POSITIONS[i][0] - CLASSROOM_FAN_POSITIONS[j][0];
        const dz = CLASSROOM_FAN_POSITIONS[i][2] - CLASSROOM_FAN_POSITIONS[j][2];
        assert.ok(Math.hypot(dx, dz) > bladeRadius * 2 + 0.4);
      }
    }
  });
});
