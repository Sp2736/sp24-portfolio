import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import {
  clampExperienceMinute,
  formatClock,
  getAdjacentChapter,
  getChapterAtMinute,
  getChapterRange,
  minuteToProgress,
  progressToMinute,
  toMinuteOfDay,
} from "../../src/lib/experience";

describe("time-utils", () => {
  it("formats extended minutes across midnight", () => {
    assert.equal(formatClock(360), "06:00");
    assert.equal(formatClock(1380), "23:00");
    assert.equal(formatClock(1440), "00:00");
    assert.equal(formatClock(1560), "02:00");
    assert.equal(formatClock(1620), "03:00");
    assert.equal(toMinuteOfDay(1440), 0);
    assert.equal(toMinuteOfDay(1560), 120);
  });

  it("resolves every chapter boundary and midnight", () => {
    const chapters = experienceRegistry.chapters;
    for (let i = 0; i < chapters.length; i += 1) {
      const ch = chapters[i];
      assert.equal(getChapterAtMinute(experienceRegistry, ch.startMinute).id, ch.id);
      if (i > 0) {
        assert.equal(
          getChapterAtMinute(experienceRegistry, ch.startMinute - 1).id,
          chapters[i - 1].id,
        );
      }
    }
    assert.equal(getChapterAtMinute(experienceRegistry, 1440).id, "engineering");
    assert.equal(getChapterAtMinute(experienceRegistry, 1620).id, "closing");
    assert.equal(getChapterAtMinute(experienceRegistry, 0).id, "morning");
    assert.equal(getChapterAtMinute(experienceRegistry, 2000).id, "closing");
  });

  it("maps progress endpoints, round-trips, and rejects invalid bounds", () => {
    const { bounds } = experienceRegistry;
    assert.equal(minuteToProgress(360, bounds), 0);
    assert.equal(minuteToProgress(1620, bounds), 1);
    assert.equal(minuteToProgress(100, bounds), 0);
    assert.equal(minuteToProgress(9999, bounds), 1);

    const mid = progressToMinute(0.5, bounds);
    assert.ok(Math.abs(minuteToProgress(mid, bounds) - 0.5) < 1e-9);

    assert.throws(() => clampExperienceMinute(Number.NaN, bounds), RangeError);
    assert.throws(() => clampExperienceMinute(Number.POSITIVE_INFINITY, bounds), RangeError);
    assert.throws(
      () => minuteToProgress(500, { startMinute: 500, endMinute: 500 }),
      RangeError,
    );
  });

  it("computes chapter ranges and adjacent chapters without wraparound", () => {
    assert.equal(getAdjacentChapter(experienceRegistry, "morning", "previous"), undefined);
    assert.equal(getAdjacentChapter(experienceRegistry, "morning", "next")?.id, "commute");
    assert.equal(getAdjacentChapter(experienceRegistry, "closing", "next"), undefined);
    assert.equal(getAdjacentChapter(experienceRegistry, "closing", "previous")?.id, "creative");
    assert.equal(getAdjacentChapter(experienceRegistry, "unknown", "next"), undefined);

    const closingRange = getChapterRange(experienceRegistry, "closing");
    assert.deepEqual(closingRange, {
      chapterId: "closing",
      startMinute: 1620,
      endMinute: 1620,
      endInclusive: true,
    });
    assert.equal(getChapterRange(experienceRegistry, "unknown"), undefined);
  });
});
