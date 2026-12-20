import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { experienceRegistry } from "../../src/data";
import { CHAPTER_IDS, type ExperienceRegistry } from "../../src/domain";
import {
  assertValidExperienceRegistry,
  validateExperienceRegistry,
} from "../../src/lib/experience";

describe("canonical registry", () => {
  it("validates with zero errors and includes all 11 canonical chapters", () => {
    const issues = validateExperienceRegistry(experienceRegistry);
    const errors = issues.filter((i) => i.severity === "error");
    assert.deepEqual(errors, []);
    assertValidExperienceRegistry(experienceRegistry);
    assert.deepEqual(
      experienceRegistry.chapters.map((c) => c.id),
      [...CHAPTER_IDS],
    );
  });

  it("survives JSON stringify/parse round-trip", () => {
    const roundTripped = JSON.parse(
      JSON.stringify(experienceRegistry),
    ) as ExperienceRegistry;
    assert.deepEqual(roundTripped, experienceRegistry);
    assertValidExperienceRegistry(roundTripped);
  });

  it("uses only chapter accent tokens defined in Module 02 tokens.css", () => {
    const tokensCss = readFileSync(
      resolve(process.cwd(), "src/styles/tokens.css"),
      "utf8",
    );
    for (const chapter of experienceRegistry.chapters) {
      assert.ok(
        tokensCss.includes(chapter.accentToken),
        `Missing CSS token ${chapter.accentToken}`,
      );
    }
  });
});
