import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LAB_STATION_SLOTS } from "../../src/lib/experience/renderer/assets/laboratory-layout";
import {
  getLabScreenVariant,
  isActiveLabScreenVariant,
  LAB_SCREEN_VARIANTS,
} from "../../src/lib/experience/renderer/assets/laboratory-screens";

describe("laboratory-screens (C03 L1)", () => {
  it("maps every station slot deterministically to an approved anonymous screen variant", () => {
    const used = new Set<string>();
    for (const slot of LAB_STATION_SLOTS) {
      const variant = getLabScreenVariant(slot.slotId);
      assert.ok(LAB_SCREEN_VARIANTS.includes(variant));
      used.add(variant);
    }

    // All 5 variants exercised across the 18 stations
    assert.equal(used.size, LAB_SCREEN_VARIANTS.length);
    assert.equal(getLabScreenVariant("F3"), "inactive");
    assert.equal(isActiveLabScreenVariant("inactive"), false);
    assert.equal(isActiveLabScreenVariant("dark-editor"), true);
    assert.equal(getLabScreenVariant("UNKNOWN"), "inactive");
  });
});
