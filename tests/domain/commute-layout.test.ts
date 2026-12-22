import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  buildCommutePhysicalLayout,
  COMMUTE_PROFILE_SPEC,
  COMMUTE_TEXTURES,
  findCommuteWallOverlaps,
} from "../../src/lib/experience/renderer/room";
import {
  COACH_AISLE_CLEAR_WIDTH_Z,
  COACH_SEAT_SLOTS,
  validateCoachSeatLayout,
} from "../../src/lib/experience/renderer/assets";

describe("commute-layout (Reference Environment C01)", () => {
  it("builds 4 real far-side window apertures with zero wall segment overlap", () => {
    const layout = buildCommutePhysicalLayout(COMMUTE_PROFILE_SPEC);
    assert.equal(layout.spec.lengthX, 5.0);
    assert.equal(layout.spec.widthZ, 2.48);
    assert.equal(layout.windowBays.length, 4);
    assert.deepEqual(findCommuteWallOverlaps(layout.farWallBoxes), []);
    assert.deepEqual(findCommuteWallOverlaps(layout.rearBulkheadBoxes), []);
  });

  it("validates 16 unique seat slots inside coach walls with >= 0.48m central aisle", () => {
    const check = validateCoachSeatLayout();
    assert.equal(check.valid, true, check.issues.join("; "));
    assert.equal(COACH_SEAT_SLOTS.length, 16);
    assert.ok(
      COACH_AISLE_CLEAR_WIDTH_Z >= 0.48,
      `Expected aisle >= 0.48m, got ${COACH_AISLE_CLEAR_WIDTH_Z}`,
    );
  });

  it("ships compact original derived textures (< 1 MiB) and zero raw photo/map files", () => {
    let totalBytes = 0;
    for (const rel of Object.values(COMMUTE_TEXTURES)) {
      const full = path.join(process.cwd(), "public", rel.replace(/^\//, ""));
      assert.equal(fs.existsSync(full), true, `Missing commute texture ${full}`);
      const sz = fs.statSync(full).size;
      assert.ok(sz > 100, `Unexpectedly tiny texture: ${full}`);
      totalBytes += sz;
    }
    assert.ok(totalBytes < 1024 * 1024, `Commute textures exceed 1 MiB: ${totalBytes}`);

    const files = fs.readdirSync(path.join(process.cwd(), "public", "textures", "commute"));
    assert.ok(
      files.every((f) => f.endsWith(".png") && !f.toLowerCase().includes("image(")),
      `Unexpected files in public/textures/commute: ${files.join(", ")}`,
    );
  });
});
