import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import {
  createRegistryIndex,
  getChapterById,
  getContentForChapter,
  getInteractionsForObjectInChapter,
  getObjectsForContentInChapter,
  getPlacementsForChapter,
  getSoundtrackForChapter,
} from "../../src/lib/experience";

describe("selectors", () => {
  it("returns undefined for unknown IDs and empty arrays for unknown chapters", () => {
    assert.equal(getChapterById(experienceRegistry, "nonexistent"), undefined);
    assert.deepEqual(getContentForChapter(experienceRegistry, "nonexistent"), []);
    assert.deepEqual(getPlacementsForChapter(experienceRegistry, "nonexistent"), []);
    assert.equal(getSoundtrackForChapter(experienceRegistry, "nonexistent"), undefined);
  });

  it("supports bidirectional chapter-scoped object/content lookup", () => {
    const interactions = getInteractionsForObjectInChapter(
      experienceRegistry,
      "creative",
      "notebook",
    );
    assert.equal(interactions.length, 1);
    assert.deepEqual(interactions[0].contentIds, ["creative-writing-pending"]);

    const objects = getObjectsForContentInChapter(
      experienceRegistry,
      "creative",
      "creative-writing-pending",
    );
    assert.deepEqual(
      objects.map((o) => o.id),
      ["notebook"],
    );

    assert.deepEqual(
      getObjectsForContentInChapter(
        experienceRegistry,
        "morning",
        "creative-writing-pending",
      ),
      [],
    );
  });

  it("builds a readonly index without mutating frozen fixtures", () => {
    const index = createRegistryIndex(experienceRegistry);
    assert.equal(index.chaptersById.get("morning")?.title, "Morning");
    assert.equal(index.chaptersById.size, 11);
  });
});
