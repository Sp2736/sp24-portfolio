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
  DEFAULT_TRANSITION_POLICY,
  reconcileTransition,
  resolveTransitionTargets,
  sampleTransition,
  createInitialTransitionState,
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

describe("transition-plan", () => {
  it("runs two-phase swap from morning to college and settles exactly within 440ms", () => {
    const start = createInitialTransitionState(targets("morning"), "morning", 0, 0);
    const plan = reconcileTransition(
      start,
      { chapterId: "college", chapterRevision: 1, targets: targets("college") },
      0,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    assert.equal(plan.active, true);
    const bed = plan.entries.find((e) => e.key === "bed");
    const desk = plan.entries.find((e) => e.key === "classroom-desk");
    assert.equal(bed?.phase, "exiting");
    assert.equal(desk?.phase, "entering");
    assert.equal(desk?.startMs, DEFAULT_TRANSITION_POLICY.exitDurationMs);

    // At t=100ms: bed exiting visibly, desk still hidden before startMs
    const midExit = sampleTransition(plan, 100);
    assert.equal(midExit.active, true);
    assert.equal(midExit.entries.find((e) => e.key === "bed")?.pose.visible, true);
    assert.equal(midExit.entries.find((e) => e.key === "classroom-desk")?.pose.visible, false);

    // At t=180ms: bed done & removed, desk starts entering visibly
    const swap = sampleTransition(midExit.state, 180);
    assert.deepEqual(
      [...swap.completedExitKeys].sort(),
      ["bed", "bedroom-bench", "bedroom-left-storage", "bedroom-wardrobe", "nightstand"],
    );
    assert.equal(swap.entries.find((e) => e.key === "classroom-desk")?.pose.visible, true);

    // At t=440ms: fully settled at exact canonical poses
    const settled = sampleTransition(swap.state, 440);
    assert.equal(settled.active, false);
    assert.deepEqual(
      settled.state.entries.map((e) => e.key),
      ["classroom-desk", "whiteboard"],
    );
    const wb = settled.entries.find((e) => e.key === "whiteboard");
    assert.deepEqual(wb?.pose.position, [-1.3, 0, -1.28]);
    assert.deepEqual(wb?.pose.scale, [1, 1, 1]);
  });

  it("moves shared whiteboard from college to laboratory without remounting or exiting it", () => {
    const start = createInitialTransitionState(targets("college"), "college", 1, 0);
    const plan = reconcileTransition(
      start,
      { chapterId: "laboratory", chapterRevision: 2, targets: targets("laboratory") },
      0,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    const wb = plan.entries.find((e) => e.key === "whiteboard");
    assert.equal(wb?.phase, "moving");
    assert.equal(wb?.strategy, "direct");

    const mid = sampleTransition(plan, 160);
    const wbMid = mid.entries.find((e) => e.key === "whiteboard");
    assert.ok(wbMid);
    assert.ok(Math.abs(wbMid.pose.position[0] - -1.2) < 1e-6);
    assert.equal(wbMid.pose.visible, true);

    const end = sampleTransition(mid.state, 500);
    assert.equal(end.active, false);
    assert.deepEqual(
      end.entries.find((e) => e.key === "whiteboard")?.pose.position,
      [-1.1, 0, -1.28],
    );
  });

  it("transitions cleanly to empty room for pending chapters and stays idle empty->empty", () => {
    const gym = createInitialTransitionState(targets("gym"), "gym", 1, 0);
    const toEng = reconcileTransition(
      gym,
      { chapterId: "engineering", chapterRevision: 2, targets: targets("engineering") },
      0,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );
    assert.equal(toEng.active, true);

    const settledEng = sampleTransition(toEng, 200);
    assert.equal(settledEng.active, false);
    assert.equal(settledEng.state.entries.length, 0);

    const toCreative = reconcileTransition(
      settledEng.state,
      { chapterId: "creative", chapterRevision: 3, targets: targets("creative") },
      250,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );
    assert.equal(toCreative.active, false);
    assert.equal(toCreative.entries.length, 0);
  });

  it("keeps bed/nightstand steady when jumping directly from morning to closing", () => {
    const morning = createInitialTransitionState(targets("morning"), "morning", 0, 0);
    const toClosing = reconcileTransition(
      morning,
      { chapterId: "closing", chapterRevision: 1, targets: targets("closing") },
      100,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );
    assert.equal(toClosing.active, false);
    for (const entry of toClosing.entries) {
      assert.equal(entry.phase, "steady");
    }
  });
});
