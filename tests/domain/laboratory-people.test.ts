import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getLabStudentBySlotId,
  LAB_MENTOR,
  LAB_STUDENTS,
  validateLaboratoryPeople,
} from "../../src/lib/experience/renderer/assets/laboratory-people";

describe("laboratory-people (C03 L1)", () => {
  it("matches exact deterministic occupancy plan: T=7, R=3, N=2, D=2, E=4", () => {
    const res = validateLaboratoryPeople();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.occupiedCount, 14);
    assert.equal(res.emptyCount, 4);
    assert.equal(res.mentorCount, 1);

    assert.deepEqual(res.counts, { T: 7, R: 3, N: 2, D: 2 });
  });

  it("assigns empty slots, symmetric debug pair I1b/I2b, and anonymous mentor", () => {
    assert.equal(LAB_STUDENTS.length, 14);
    assert.equal(LAB_MENTOR.actorId, "lab-mentor");

    for (const emptyId of ["F3", "N2", "I3a", "I4b"]) {
      assert.equal(getLabStudentBySlotId(emptyId), undefined);
    }

    const d1 = getLabStudentBySlotId("I1b");
    const d2 = getLabStudentBySlotId("I2b");
    assert.equal(d1?.activity, "D");
    assert.equal(d2?.activity, "D");
    assert.equal(d1?.discussTowardX, 1);
    assert.equal(d2?.discussTowardX, -1);
  });
});
