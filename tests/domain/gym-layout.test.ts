import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  GYM_EQUIPMENT_ANCHORS,
  validateGymLayout,
} from "../../src/lib/experience/renderer/assets/gym-layout";

describe("gym-layout (C06)", () => {
  it("validates clear equipment separations, turf props, and empty warm wood studio edge", () => {
    const res = validateGymLayout();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(GYM_EQUIPMENT_ANCHORS.rack.lengthX, 3.9);
    assert.equal(GYM_EQUIPMENT_ANCHORS.cableStation.heightY, 2.24);
  });
});
