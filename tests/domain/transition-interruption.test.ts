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
  createInitialTransitionState,
  DEFAULT_TRANSITION_POLICY,
  reconcileTransition,
  resolveTransitionTargets,
  sampleTransition,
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

describe("transition-interruption", () => {
  it("drops never-visible delayed entries from B when jumping A->B->C early", () => {
    const s0 = createInitialTransitionState(targets("morning"), "morning", 0, 0);
    const s1 = reconcileTransition(
      s0,
      { chapterId: "college", chapterRevision: 1, targets: targets("college") },
      0,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    // Interrupt at t=80ms: college desk/whiteboard have NOT become visible yet
    const s2 = reconcileTransition(
      s1,
      { chapterId: "gym", chapterRevision: 2, targets: targets("gym") },
      80,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    assert.equal(s2.entries.find((e) => e.key === "classroom-desk"), undefined);
    assert.equal(s2.entries.find((e) => e.key === "whiteboard"), undefined);
    assert.equal(s2.entries.find((e) => e.key === "bed")?.phase, "exiting");
    assert.equal(s2.entries.find((e) => e.key === "training-bench")?.phase, "entering");

    const end = sampleTransition(s2, 1000);
    assert.equal(end.active, false);
    assert.deepEqual(
      end.state.entries.map((e) => e.key).sort(),
      ["training-bench", "weights"],
    );
  });

  it("reverses bed exit smoothly from current sampled scale without duplication (A->B->A)", () => {
    const s0 = createInitialTransitionState(targets("morning"), "morning", 0, 0);
    const s1 = reconcileTransition(
      s0,
      { chapterId: "college", chapterRevision: 1, targets: targets("college") },
      0,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    const midExit = sampleTransition(s1, 90);
    const bedMidScale = midExit.entries.find((e) => e.key === "bed")?.pose.scale[0] ?? 0;
    assert.ok(bedMidScale > DEFAULT_TRANSITION_POLICY.minScaleFactor && bedMidScale < 1);

    const s2 = reconcileTransition(
      s1,
      { chapterId: "morning", chapterRevision: 2, targets: targets("morning") },
      90,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    const bedTracks = s2.entries.filter((e) => e.key === "bed");
    assert.equal(bedTracks.length, 1);
    assert.equal(bedTracks[0].phase, "entering");
    assert.equal(bedTracks[0].from.visible, true);
    assert.ok(Math.abs(bedTracks[0].from.scale[0] - bedMidScale) < 1e-9);

    const end = sampleTransition(s2, 1000);
    assert.equal(end.active, false);
    assert.deepEqual(
      end.state.entries.map((e) => e.key).sort(),
      ["bed", "bedroom-bench", "bedroom-left-storage", "bedroom-wardrobe", "nightstand"],
    );
    assert.deepEqual(end.entries.find((e) => e.key === "bed")?.pose.scale, [1, 1, 1]);
  });

  it("reverses shared whiteboard move mid-flight from exact sampled position", () => {
    const s0 = createInitialTransitionState(targets("college"), "college", 1, 0);
    const s1 = reconcileTransition(
      s0,
      { chapterId: "laboratory", chapterRevision: 2, targets: targets("laboratory") },
      0,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    const mid = sampleTransition(s1, 160);
    const midX = mid.entries.find((e) => e.key === "whiteboard")?.pose.position[0] ?? 0;
    assert.ok(Math.abs(midX - -1.2) < 1e-6);

    const rev = reconcileTransition(
      s1,
      { chapterId: "college", chapterRevision: 3, targets: targets("college") },
      160,
      { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
    );

    const wb = rev.entries.find((e) => e.key === "whiteboard");
    assert.ok(wb);
    assert.equal(wb.phase, "moving");
    assert.ok(Math.abs(wb.from.position[0] - midX) < 1e-9);

    const end = sampleTransition(rev, 1000);
    assert.deepEqual(end.entries.find((e) => e.key === "whiteboard")?.pose.position, [-1.3, 0, -1.28]);
  });

  it("ignores stale and duplicate chapterRevision intents", () => {
    const s0 = createInitialTransitionState(targets("college"), "college", 5, 100);
    const stale = reconcileTransition(
      s0,
      { chapterId: "morning", chapterRevision: 4, targets: targets("morning") },
      120,
    );
    assert.equal(stale, s0);

    const duplicate = reconcileTransition(
      s0,
      { chapterId: "college", chapterRevision: 5, targets: targets("college") },
      150,
    );
    assert.equal(duplicate, s0);
  });

  it("survives rapid mixed sequence deterministically with zero stale residue", () => {
    const sequence = [
      "morning",
      "college",
      "laboratory",
      "gym",
      "engineering",
      "college",
      "laboratory",
      "closing",
      "morning",
      "gym",
    ] as const;

    let state = createInitialTransitionState(targets("morning"), "morning", 0, 0);
    let rev = 0;
    let t = 0;
    for (const ch of sequence) {
      rev += 1;
      t += 47;
      state = reconcileTransition(
        state,
        { chapterId: ch, chapterRevision: rev, targets: targets(ch) },
        t,
        { policy: DEFAULT_TRANSITION_POLICY, interiorEnvelope: LAYOUT.interiorEnvelope, ...OPTS },
      );
      state = sampleTransition(state, t + 13).state;
    }

    const settled = sampleTransition(state, t + 2000);
    assert.equal(settled.active, false);
    assert.deepEqual(
      settled.state.entries.map((e) => e.key).sort(),
      ["training-bench", "weights"],
    );
    assert.equal(settled.state.desiredChapterId, "gym");
  });
});
