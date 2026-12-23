import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  GYM_ACTORS,
  validateGymPeople,
} from "../../src/lib/experience/renderer/assets/gym-people";

describe("gym-people (C06)", () => {
  it("defines 5 unique anonymous gym users with plain unbranded clothing", () => {
    const res = validateGymPeople();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.count, 5);
    assert.equal(GYM_ACTORS.length, 5);
  });
});
