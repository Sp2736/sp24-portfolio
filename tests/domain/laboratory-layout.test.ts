import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getLabStationSlotById,
  LAB_AISLE_A_WIDTH_Z,
  LAB_AISLE_B_WIDTH_Z,
  LAB_BENCH_SPECS,
  LAB_FAN_POSITIONS,
  LAB_INSTRUCTOR_CHAIR_POS,
  LAB_INSTRUCTOR_DESK_POS,
  LAB_MENTOR_POSITION,
  LAB_PROJECTOR_POSITION,
  LAB_STATION_SLOTS,
  validateLaboratoryLayout,
} from "../../src/lib/experience/renderer/assets/laboratory-layout";
import { buildLaboratoryPhysicalLayout } from "../../src/lib/experience/renderer/room/laboratory-profile";

describe("laboratory-layout (C03 L1)", () => {
  it("validates 18 unique workstation slots (F5, N5, I-a4, I-b4) and 0.90m aisles", () => {
    const res = validateLaboratoryLayout();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(LAB_STATION_SLOTS.length, 18);

    assert.equal(LAB_STATION_SLOTS.filter((s) => s.bankId === "F").length, 5);
    assert.equal(LAB_STATION_SLOTS.filter((s) => s.bankId === "N").length, 5);
    assert.equal(LAB_STATION_SLOTS.filter((s) => s.bankId === "I-a").length, 4);
    assert.equal(LAB_STATION_SLOTS.filter((s) => s.bankId === "I-b").length, 4);

    assert.ok(Math.abs(LAB_AISLE_A_WIDTH_Z - 0.9) < 1e-6);
    assert.ok(Math.abs(LAB_AISLE_B_WIDTH_Z - 0.9) < 1e-6);

    assert.equal(getLabStationSlotById("F1")?.lookDirZ, -1);
    assert.equal(getLabStationSlotById("N1")?.lookDirZ, 1);
    assert.equal(getLabStationSlotById("I1a")?.lookDirZ, 1);
    assert.equal(getLabStationSlotById("I1b")?.lookDirZ, -1);
    assert.equal(getLabStationSlotById("F6"), undefined);
  });

  it("keeps instructor zone grounded and clear of central island and far bench", () => {
    assert.equal(LAB_INSTRUCTOR_DESK_POS[1], 0);
    assert.equal(LAB_INSTRUCTOR_CHAIR_POS[1], 0);
    assert.equal(LAB_MENTOR_POSITION[1], 0);

    // Instructor desk clears far bench and central island X
    assert.ok(LAB_INSTRUCTOR_DESK_POS[0] + 0.3 < LAB_BENCH_SPECS.island.minX - 0.5);
    assert.ok(LAB_INSTRUCTOR_DESK_POS[0] + 0.3 < LAB_BENCH_SPECS.far.minX - 0.1);
  });

  it("keeps ceiling fans inside far ceiling strip and projector socketed on mid beam", () => {
    const phys = buildLaboratoryPhysicalLayout();
    const strip = phys.ceilingBoxes.find((b) => b.id === "lab-ceiling-strip");
    const midBeam = phys.ceilingBoxes.find((b) => b.id === "lab-beam-mid");
    assert.ok(strip && midBeam);

    const stripMinZ = strip.center[2] - strip.size[2] / 2;
    const stripMaxZ = strip.center[2] + strip.size[2] / 2;
    const bladeRadius = 0.54;

    assert.equal(LAB_FAN_POSITIONS.length, 3);
    for (const pos of LAB_FAN_POSITIONS) {
      assert.ok(pos[2] - bladeRadius > stripMinZ);
      assert.ok(pos[2] + bladeRadius < stripMaxZ);
    }

    assert.ok(
      LAB_PROJECTOR_POSITION[0] >= midBeam.center[0] - midBeam.size[0] / 2 &&
        LAB_PROJECTOR_POSITION[0] <= midBeam.center[0] + midBeam.size[0] / 2,
    );
    assert.ok(
      LAB_PROJECTOR_POSITION[2] >= midBeam.center[2] - midBeam.size[2] / 2 &&
        LAB_PROJECTOR_POSITION[2] <= midBeam.center[2] + midBeam.size[2] / 2,
    );
  });
});
