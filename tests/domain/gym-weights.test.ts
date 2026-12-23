import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  GYM_DUMBBELLS,
  GYM_HELD_BY_GP1,
  GYM_HELD_BY_GP2,
  GYM_RACKED_DUMBBELLS,
  validateGymWeights,
} from "../../src/lib/experience/renderer/assets/gym-weights";

describe("gym-weights (C06)", () => {
  it("maintains exact single-owner 24 dumbbell inventory: 20 racked + 4 held with zero duplicates", () => {
    const res = validateGymWeights();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.totalCount, 24);
    assert.equal(res.rackedCount, 20);
    assert.equal(res.heldCount, 4);

    assert.equal(GYM_DUMBBELLS.length, 24);
    assert.equal(GYM_RACKED_DUMBBELLS.length, 20);
    assert.equal(GYM_HELD_BY_GP1.length, 2);
    assert.equal(GYM_HELD_BY_GP2.length, 2);
  });
});
