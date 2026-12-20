import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import type { ExperienceRegistry } from "../../src/domain";
import { validateExperienceRegistry } from "../../src/lib/experience";

function hasCode(registry: ExperienceRegistry, code: string): boolean {
  return validateExperienceRegistry(registry).some((i) => i.code === code);
}

describe("validation engine", () => {
  it("detects duplicate IDs and unordered chapters", () => {
    const dupChapter: ExperienceRegistry = {
      ...experienceRegistry,
      chapters: [
        experienceRegistry.chapters[0],
        { ...experienceRegistry.chapters[1], id: "morning" },
        ...experienceRegistry.chapters.slice(2),
      ],
    };
    assert.ok(hasCode(dupChapter, "DUPLICATE_ID"));

    const unordered: ExperienceRegistry = {
      ...experienceRegistry,
      chapters: [
        experienceRegistry.chapters[0],
        { ...experienceRegistry.chapters[1], startMinute: 300 },
        ...experienceRegistry.chapters.slice(2),
      ],
    };
    assert.ok(hasCode(unordered, "CHAPTER_UNORDERED"));
  });

  it("detects invalid transforms, asset kinds, URLs, and missing licenses", () => {
    const badTransform: ExperienceRegistry = {
      ...experienceRegistry,
      rooms: [
        {
          ...experienceRegistry.rooms[0],
          placements: [
            {
              ...experienceRegistry.rooms[0].placements[0],
              transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 0, 1] },
            },
          ],
        },
        ...experienceRegistry.rooms.slice(1),
      ],
    };
    assert.ok(hasCode(badTransform, "INVALID_TRANSFORM"));

    const badAsset: ExperienceRegistry = {
      ...experienceRegistry,
      assets: [
        {
          id: "bad-available-asset",
          kind: "image",
          availability: "available",
          localPath: "../secret.png",
        },
        ...experienceRegistry.assets,
      ],
    };
    assert.ok(hasCode(badAsset, "ASSET_INVALID_PATH"));
    assert.ok(hasCode(badAsset, "ASSET_MISSING_LICENSE"));

    const badLink: ExperienceRegistry = {
      ...experienceRegistry,
      identity: {
        ...experienceRegistry.identity,
        links: [{ label: "Bad", href: "javascript:alert(1)", kind: "other" }],
      },
    };
    assert.ok(hasCode(badLink, "LINK_INVALID_HREF"));
  });

  it("distinguishes valid zero metric from missing metric value/date", () => {
    const zeroMetric: ExperienceRegistry = {
      ...experienceRegistry,
      content: [
        ...experienceRegistry.content,
        {
          id: "valid-zero-metric",
          kind: "metric",
          title: "Zero metric",
          availability: "available",
          value: 0,
          unit: "items",
          source: "manual-snapshot",
          observedAt: "2026-12-20",
        },
      ],
    };
    assert.equal(hasCode(zeroMetric, "METRIC_MISSING_VALUE"), false);

    const missingMetric: ExperienceRegistry = {
      ...experienceRegistry,
      content: [
        ...experienceRegistry.content,
        {
          id: "missing-metric",
          kind: "metric",
          title: "Missing metric",
          availability: "available",
        },
      ],
    };
    assert.ok(hasCode(missingMetric, "METRIC_MISSING_VALUE"));
    assert.ok(hasCode(missingMetric, "METRIC_INVALID_DATE"));
  });

  it("detects interaction object absent from room and content absent from chapter", () => {
    const badInteraction: ExperienceRegistry = {
      ...experienceRegistry,
      interactions: [
        ...experienceRegistry.interactions,
        {
          id: "bad-interaction",
          chapterId: "morning",
          objectId: "weights",
          contentIds: ["education-pending"],
          label: "Invalid",
        },
      ],
    };
    assert.ok(hasCode(badInteraction, "INTERACTION_OBJECT_NOT_IN_ROOM"));
    assert.ok(hasCode(badInteraction, "INTERACTION_CONTENT_NOT_IN_CHAPTER"));
  });
});
