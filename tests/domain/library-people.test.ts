import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LIBRARY_SEATED_STUDENTS,
  LIBRARY_STANDING_READERS,
  validateLibraryPeople,
} from "../../src/lib/experience/renderer/assets/library-people";

describe("library-people (C05)", () => {
  it("validates 4 seated students with mandatory laptops + worn headphones and 4 standing readers", () => {
    const res = validateLibraryPeople();
    assert.equal(res.valid, true, res.issues.join("; "));
    assert.equal(res.seatedCount, 4);
    assert.equal(res.standingCount, 4);
    assert.equal(res.headphonesCount, 4);
    assert.equal(res.laptopsCount, 4);

    assert.equal(LIBRARY_SEATED_STUDENTS.length, 4);
    assert.equal(LIBRARY_STANDING_READERS.length, 4);

    // Every seated student wears headphones and uses an open laptop with varied screen art
    const screens = new Set(LIBRARY_SEATED_STUDENTS.map((s) => s.screenVariant));
    assert.equal(screens.size, 4);
  });
});
