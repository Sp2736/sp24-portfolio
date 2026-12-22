import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experienceRegistry } from "../../src/data";
import type { ChapterId } from "../../src/domain";
import {
  BEDROOM_INTERIOR_ENVELOPE,
  buildRoomPhysicalLayout,
  isBedroomChapterId,
  PERMANENT_ROOM_SPEC,
} from "../../src/lib/experience/renderer/room";
import {
  createTransitionLifecycle,
  resolveTransitionTargets,
} from "../../src/lib/experience/renderer/transition";

const LAYOUT = buildRoomPhysicalLayout(PERMANENT_ROOM_SPEC);
const OPTS = {
  windowSpec: PERMANENT_ROOM_SPEC.window,
  rearWallInteriorZ: -PERMANENT_ROOM_SPEC.interiorDepth / 2,
};

function targets(chapterId: ChapterId) {
  return resolveTransitionTargets(
    experienceRegistry,
    chapterId,
    isBedroomChapterId(chapterId)
      ? BEDROOM_INTERIOR_ENVELOPE
      : LAYOUT.interiorEnvelope,
    isBedroomChapterId(chapterId) ? {} : OPTS,
  ).targets;
}

describe("transition-lifecycle", () => {
  it("clamps backward timestamps and produces idempotent samples", () => {
    const lifecycle = createTransitionLifecycle(targets("morning"), "morning", 0, 100, {
      interiorEnvelope: LAYOUT.interiorEnvelope,
      ...OPTS,
    });
    lifecycle.applyIntent(
      { chapterId: "college", chapterRevision: 1, targets: targets("college") },
      100,
    );

    const a = lifecycle.sample(150);
    const b = lifecycle.sample(120); // backward clock clamped to 150
    const c = lifecycle.sample(150); // identical timestamp idempotent
    assert.deepEqual(b.entries, a.entries);
    assert.deepEqual(c.entries, a.entries);
    assert.equal(lifecycle.getState().lastSampledMs, 150);
  });

  it("snaps immediately on reducedMotion=true and does not replay when re-enabled", () => {
    const lifecycle = createTransitionLifecycle(targets("morning"), "morning", 0, 0, {
      interiorEnvelope: LAYOUT.interiorEnvelope,
      ...OPTS,
    });
    lifecycle.applyIntent(
      { chapterId: "college", chapterRevision: 1, targets: targets("college") },
      0,
    );
    assert.equal(lifecycle.isActive(), true);

    lifecycle.setReducedMotion(true, 60);
    assert.equal(lifecycle.isActive(), false);
    assert.deepEqual(
      lifecycle.getState().entries.map((e) => e.key).sort(),
      ["classroom-desk", "whiteboard"],
    );

    // Re-enabling motion must not replay the old morning->college transition
    lifecycle.setReducedMotion(false, 120);
    assert.equal(lifecycle.isActive(), false);
  });

  it("settles immediately when hidden and applies only latest chapter while hidden", () => {
    const lifecycle = createTransitionLifecycle(targets("morning"), "morning", 0, 0, {
      interiorEnvelope: LAYOUT.interiorEnvelope,
      ...OPTS,
    });
    lifecycle.applyIntent(
      { chapterId: "college", chapterRevision: 1, targets: targets("college") },
      0,
    );

    lifecycle.setHidden(true, 40);
    assert.equal(lifecycle.isActive(), false);

    // Multiple chapter changes while hidden jump straight to final settled state
    lifecycle.applyIntent(
      { chapterId: "laboratory", chapterRevision: 2, targets: targets("laboratory") },
      100,
    );
    lifecycle.applyIntent(
      { chapterId: "gym", chapterRevision: 3, targets: targets("gym") },
      150,
    );

    lifecycle.setHidden(false, 500);
    assert.equal(lifecycle.isActive(), false);
    assert.deepEqual(
      lifecycle.getState().entries.map((e) => e.key).sort(),
      ["training-bench", "weights"],
    );
  });
});
