import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COMMUTE_PASSENGERS,
  getPassengerBySlotId,
  validatePassengerManifest,
} from "../../src/lib/experience/renderer/assets";

describe("commute-passengers", () => {
  it("matches exact 13 occupied / 3 empty seat occupancy and activity counts", () => {
    const res = validatePassengerManifest();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.occupiedCount, 13);
    assert.equal(res.emptyCount, 3);
    assert.equal(res.counts.sleeping, 3);
    assert.equal(res.counts.music, 2);
    assert.equal(res.counts.reading, 2);
    assert.equal(res.counts.talking, 4);
    assert.equal(res.counts["kneeling-back"], 2);
  });

  it("links both backwards-kneeling actors to occupied adjacent rearward rows in same bank", () => {
    const r1ra = getPassengerBySlotId("R1-RA");
    const r2la = getPassengerBySlotId("R2-LA");
    assert.equal(r1ra?.activity, "kneeling-back");
    assert.equal(r1ra?.facingTargetSlotId, "R2-RA");
    assert.equal(getPassengerBySlotId("R2-RA")?.groupId, "group-a");
    assert.equal(getPassengerBySlotId("R2-RW")?.groupId, "group-a");

    assert.equal(r2la?.activity, "kneeling-back");
    assert.equal(r2la?.facingTargetSlotId, "R3-LA");
    assert.equal(getPassengerBySlotId("R3-LA")?.groupId, "group-b");
    assert.equal(getPassengerBySlotId("R3-LW")?.groupId, "group-b");

    // Empty seats contain zero passengers
    assert.equal(getPassengerBySlotId("R1-RW"), undefined);
    assert.equal(getPassengerBySlotId("R4-LW"), undefined);
    assert.equal(getPassengerBySlotId("R4-RW"), undefined);
  });

  it("remains strictly deterministic with unique actorIds across queries", () => {
    const ids = COMMUTE_PASSENGERS.map((p) => p.actorId);
    assert.equal(new Set(ids).size, ids.length);
  });
});
