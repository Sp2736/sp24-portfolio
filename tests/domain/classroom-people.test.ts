import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CLASSROOM_LECTURER,
  CLASSROOM_STUDENTS,
  getStudentBySlotId,
  validateClassroomPeople,
} from "../../src/lib/experience/renderer/assets/classroom-people";

describe("classroom-people (C02)", () => {
  it("matches exact deterministic occupancy plan: W=7, L=7, R=3, Q=1, D=2, E=4", () => {
    const result = validateClassroomPeople();
    assert.equal(result.valid, true, result.issues.join("; "));
    assert.equal(result.occupiedCount, 20);
    assert.equal(result.emptyCount, 4);
    assert.equal(result.lecturerCount, 1);

    assert.deepEqual(result.counts, {
      W: 7,
      L: 7,
      R: 3,
      Q: 1,
      D: 2,
    });
  });

  it("assigns deterministic anonymous IDs, empty slots, and quiet peer discussion pair", () => {
    assert.equal(CLASSROOM_STUDENTS.length, 20);
    assert.equal(CLASSROOM_LECTURER.actorId, "college-lecturer");

    // Empty slots from Section 7.1 table
    for (const emptyId of ["R1-R-b", "R3-R-b", "R4-L-b", "R4-R-b"]) {
      assert.equal(getStudentBySlotId(emptyId), undefined);
    }

    // Quiet peer discussion pair in R2-R facing one another
    const da = getStudentBySlotId("R2-R-a");
    const db = getStudentBySlotId("R2-R-b");
    assert.equal(da?.activity, "D");
    assert.equal(db?.activity, "D");
    assert.equal(da?.discussTowardZ, 1);
    assert.equal(db?.discussTowardZ, -1);

    // Hand-raised student in R1-C-a
    assert.equal(getStudentBySlotId("R1-C-a")?.activity, "Q");
  });
});
