import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isLibraryAmbientActive,
  LIBRARY_PICK_CYCLE_SEC,
  sampleBookPickState,
  sampleLibraryFanAngleRad,
} from "../../src/lib/experience/renderer/assets/library-ambient";
import { LIB_PICK_BOOK_A } from "../../src/lib/experience/renderer/assets/library-books";

describe("library-ambient (C05)", () => {
  it("gates ambient activity strictly to visible, non-reduced-motion library profile", () => {
    assert.equal(
      isLibraryAmbientActive({
        profile: "library",
        documentVisible: true,
        reducedMotion: false,
      }),
      true,
    );
    assert.equal(
      isLibraryAmbientActive({
        profile: "laboratory",
        documentVisible: true,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isLibraryAmbientActive({
        profile: "library",
        documentVisible: false,
        reducedMotion: false,
      }),
      false,
    );
    assert.equal(
      isLibraryAmbientActive({
        profile: "library",
        documentVisible: true,
        reducedMotion: true,
      }),
      false,
    );
  });

  it("extracts lib-pick-a strictly along +Z with zero rotation inside shelf, inspects, and returns exactly", () => {
    const rest = sampleBookPickState(0, false);
    const end = sampleBookPickState(LIBRARY_PICK_CYCLE_SEC, false);
    const reduced = sampleBookPickState(6.5, true);

    assert.equal(rest.phase, "shelf-idle");
    assert.equal(rest.slotVacant, false);
    assert.deepEqual(rest.bookCenter, end.bookCenter);
    assert.equal(rest.bookRotX, end.bookRotX);
    assert.deepEqual(reduced.bookCenter, rest.bookCenter);
    assert.equal(reduced.slotVacant, false);

    // During extraction (3.5..4.5s) and insertion (10.0..11.1s), rotation must stay strictly 0!
    for (let t = 3.55; t < 4.5; t += 0.15) {
      const s = sampleBookPickState(t, false);
      assert.equal(s.phase, "extraction");
      assert.equal(s.bookRotX, 0);
      assert.ok(s.bookCenter[2] >= LIB_PICK_BOOK_A.restCenterZ);
    }
    for (let t = 10.05; t < 11.1; t += 0.15) {
      const s = sampleBookPickState(t, false);
      assert.equal(s.phase, "insertion");
      assert.equal(s.bookRotX, 0);
    }

    // During inspection (5.3..9.1s), slot is visibly vacant and book is pulled clear
    const hold = sampleBookPickState(7.0, false);
    assert.equal(hold.phase, "inspection");
    assert.equal(hold.slotVacant, true);
    assert.ok(hold.bookCenter[2] > LIB_PICK_BOOK_A.restCenterZ + 0.3);

    // Fan stays bounded
    const fan = sampleLibraryFanAngleRad(3.2, false);
    assert.ok(Number.isFinite(fan) && fan >= 0 && fan < Math.PI * 2);
    assert.equal(sampleLibraryFanAngleRad(3.2, true), 0.4);
  });
});
